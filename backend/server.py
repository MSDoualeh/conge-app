from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta, date
import jwt
import bcrypt
import os
from dotenv import load_dotenv
import uuid
from enum import Enum

load_dotenv()

app = FastAPI(title="Gestion des Congés API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "conge_app")
SECRET_KEY = os.getenv("SECRET_KEY", "conge-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]
security = HTTPBearer()


# ── Enums ──────────────────────────────────────────────────────────────────────

class UserRole(str, Enum):
    ADMIN = "admin"
    EMPLOYEE = "employee"


class LeaveStatus(str, Enum):
    PENDING = "en_attente"
    APPROVED = "approuve"
    REJECTED = "rejete"
    CANCELLED = "annule"


# ── Pydantic models ────────────────────────────────────────────────────────────

class UserLogin(BaseModel):
    email: EmailStr
    password: str


class AdminRegister(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str


class EmployeeCreate(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    department: str
    position: str
    hire_date: str
    password: str


class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    department: Optional[str] = None
    position: Optional[str] = None
    hire_date: Optional[str] = None
    password: Optional[str] = None


class LeaveTypeCreate(BaseModel):
    name: str
    annual_days: int
    color: str = "#4F46E5"
    description: Optional[str] = None


class LeaveTypeUpdate(BaseModel):
    name: Optional[str] = None
    annual_days: Optional[int] = None
    color: Optional[str] = None
    description: Optional[str] = None


class LeaveRequestCreate(BaseModel):
    employee_id: str
    leave_type_id: str
    start_date: str
    end_date: str
    reason: str


class LeaveDecision(BaseModel):
    comment: Optional[str] = None


# ── Helpers ────────────────────────────────────────────────────────────────────

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())


def create_access_token(data: dict) -> str:
    payload = {**data, "exp": datetime.utcnow() + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Token invalide")
        user = await db.users.find_one({"id": user_id})
        if not user:
            raise HTTPException(status_code=401, detail="Utilisateur introuvable")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")


async def require_admin(current_user=Depends(get_current_user)):
    if current_user["role"] != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    return current_user


def calculate_working_days(start_date: str, end_date: str) -> int:
    start = datetime.strptime(start_date, "%Y-%m-%d").date()
    end = datetime.strptime(end_date, "%Y-%m-%d").date()
    days = 0
    current = start
    while current <= end:
        if current.weekday() < 5:
            days += 1
        current += timedelta(days=1)
    return days


def strip_id(doc: dict) -> dict:
    doc.pop("_id", None)
    doc.pop("password", None)
    return doc


# ── Auth routes ────────────────────────────────────────────────────────────────

@app.post("/api/auth/register")
async def register_admin(data: AdminRegister):
    if await db.users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    user = {
        "id": str(uuid.uuid4()),
        "email": data.email,
        "password": hash_password(data.password),
        "first_name": data.first_name,
        "last_name": data.last_name,
        "role": UserRole.ADMIN,
        "created_at": datetime.utcnow().isoformat(),
    }
    await db.users.insert_one(user)
    return {"message": "Administrateur créé avec succès"}


@app.post("/api/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    token = create_access_token({"sub": user["id"], "role": user["role"]})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "first_name": user["first_name"],
            "last_name": user["last_name"],
            "role": user["role"],
        },
    }


@app.get("/api/auth/me")
async def me(current_user=Depends(get_current_user)):
    return strip_id(dict(current_user))


# ── Employee routes ────────────────────────────────────────────────────────────

@app.get("/api/employees")
async def list_employees(current_user=Depends(get_current_user)):
    employees = []
    async for emp in db.users.find({"role": UserRole.EMPLOYEE}):
        employees.append(strip_id(dict(emp)))
    return employees


@app.get("/api/employees/{employee_id}")
async def get_employee(employee_id: str, current_user=Depends(get_current_user)):
    emp = await db.users.find_one({"id": employee_id, "role": UserRole.EMPLOYEE})
    if not emp:
        raise HTTPException(status_code=404, detail="Employé introuvable")
    return strip_id(dict(emp))


@app.post("/api/employees", status_code=201)
async def create_employee(data: EmployeeCreate, _=Depends(require_admin)):
    if await db.users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    emp = {
        "id": str(uuid.uuid4()),
        "email": data.email,
        "password": hash_password(data.password),
        "first_name": data.first_name,
        "last_name": data.last_name,
        "role": UserRole.EMPLOYEE,
        "department": data.department,
        "position": data.position,
        "hire_date": data.hire_date,
        "created_at": datetime.utcnow().isoformat(),
    }
    await db.users.insert_one(emp)
    return strip_id(dict(emp))


@app.put("/api/employees/{employee_id}")
async def update_employee(employee_id: str, data: EmployeeUpdate, _=Depends(require_admin)):
    emp = await db.users.find_one({"id": employee_id, "role": UserRole.EMPLOYEE})
    if not emp:
        raise HTTPException(status_code=404, detail="Employé introuvable")
    update = {k: v for k, v in data.dict().items() if v is not None}
    if "password" in update:
        update["password"] = hash_password(update["password"])
    if "email" in update and update["email"] != emp["email"]:
        if await db.users.find_one({"email": update["email"]}):
            raise HTTPException(status_code=400, detail="Email déjà utilisé")
    await db.users.update_one({"id": employee_id}, {"$set": update})
    updated = await db.users.find_one({"id": employee_id})
    return strip_id(dict(updated))


@app.delete("/api/employees/{employee_id}", status_code=204)
async def delete_employee(employee_id: str, _=Depends(require_admin)):
    emp = await db.users.find_one({"id": employee_id, "role": UserRole.EMPLOYEE})
    if not emp:
        raise HTTPException(status_code=404, detail="Employé introuvable")
    await db.users.delete_one({"id": employee_id})
    await db.leave_requests.delete_many({"employee_id": employee_id})


# ── Leave type routes ──────────────────────────────────────────────────────────

@app.get("/api/leave-types")
async def list_leave_types(current_user=Depends(get_current_user)):
    types = []
    async for lt in db.leave_types.find({}):
        types.append(strip_id(dict(lt)))
    return types


@app.post("/api/leave-types", status_code=201)
async def create_leave_type(data: LeaveTypeCreate, _=Depends(require_admin)):
    lt = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "annual_days": data.annual_days,
        "color": data.color,
        "description": data.description,
        "created_at": datetime.utcnow().isoformat(),
    }
    await db.leave_types.insert_one(lt)
    return strip_id(dict(lt))


@app.put("/api/leave-types/{type_id}")
async def update_leave_type(type_id: str, data: LeaveTypeUpdate, _=Depends(require_admin)):
    lt = await db.leave_types.find_one({"id": type_id})
    if not lt:
        raise HTTPException(status_code=404, detail="Type de congé introuvable")
    update = {k: v for k, v in data.dict().items() if v is not None}
    await db.leave_types.update_one({"id": type_id}, {"$set": update})
    updated = await db.leave_types.find_one({"id": type_id})
    return strip_id(dict(updated))


@app.delete("/api/leave-types/{type_id}", status_code=204)
async def delete_leave_type(type_id: str, _=Depends(require_admin)):
    lt = await db.leave_types.find_one({"id": type_id})
    if not lt:
        raise HTTPException(status_code=404, detail="Type de congé introuvable")
    await db.leave_types.delete_one({"id": type_id})


# ── Leave request routes ───────────────────────────────────────────────────────

@app.get("/api/leave-requests")
async def list_leave_requests(current_user=Depends(get_current_user)):
    query = {}
    if current_user["role"] == UserRole.EMPLOYEE:
        query["employee_id"] = current_user["id"]

    requests = []
    async for req in db.leave_requests.find(query).sort("created_at", -1):
        r = strip_id(dict(req))
        emp = await db.users.find_one({"id": r["employee_id"]})
        if emp:
            r["employee_name"] = f"{emp['first_name']} {emp['last_name']}"
            r["employee_department"] = emp.get("department", "")
        lt = await db.leave_types.find_one({"id": r["leave_type_id"]})
        if lt:
            r["leave_type_name"] = lt["name"]
            r["leave_type_color"] = lt.get("color", "#4F46E5")
        requests.append(r)
    return requests


@app.post("/api/leave-requests", status_code=201)
async def create_leave_request(data: LeaveRequestCreate, current_user=Depends(get_current_user)):
    if current_user["role"] == UserRole.EMPLOYEE:
        data.employee_id = current_user["id"]

    emp = await db.users.find_one({"id": data.employee_id, "role": UserRole.EMPLOYEE})
    if not emp:
        raise HTTPException(status_code=404, detail="Employé introuvable")

    lt = await db.leave_types.find_one({"id": data.leave_type_id})
    if not lt:
        raise HTTPException(status_code=404, detail="Type de congé introuvable")

    try:
        start = datetime.strptime(data.start_date, "%Y-%m-%d").date()
        end = datetime.strptime(data.end_date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Format de date invalide (YYYY-MM-DD)")

    if end < start:
        raise HTTPException(status_code=400, detail="La date de fin doit être après la date de début")

    working_days = calculate_working_days(data.start_date, data.end_date)
    if working_days == 0:
        raise HTTPException(status_code=400, detail="Aucun jour ouvrable dans la période sélectionnée")

    year = start.year
    used_days = 0
    async for approved in db.leave_requests.find({
        "employee_id": data.employee_id,
        "leave_type_id": data.leave_type_id,
        "status": LeaveStatus.APPROVED,
        "year": year,
    }):
        used_days += approved.get("working_days", 0)

    balance = lt["annual_days"] - used_days
    if working_days > balance:
        raise HTTPException(
            status_code=400,
            detail=f"Solde insuffisant. Disponible: {balance} jour(s), Demandé: {working_days} jour(s)"
        )

    req = {
        "id": str(uuid.uuid4()),
        "employee_id": data.employee_id,
        "leave_type_id": data.leave_type_id,
        "start_date": data.start_date,
        "end_date": data.end_date,
        "working_days": working_days,
        "reason": data.reason,
        "status": LeaveStatus.PENDING,
        "year": year,
        "admin_comment": None,
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat(),
    }
    await db.leave_requests.insert_one(req)
    return strip_id(dict(req))


@app.put("/api/leave-requests/{request_id}/approve")
async def approve_leave_request(request_id: str, data: LeaveDecision, _=Depends(require_admin)):
    req = await db.leave_requests.find_one({"id": request_id})
    if not req:
        raise HTTPException(status_code=404, detail="Demande introuvable")
    if req["status"] != LeaveStatus.PENDING:
        raise HTTPException(status_code=400, detail="Seules les demandes en attente peuvent être approuvées")
    await db.leave_requests.update_one(
        {"id": request_id},
        {"$set": {
            "status": LeaveStatus.APPROVED,
            "admin_comment": data.comment,
            "updated_at": datetime.utcnow().isoformat(),
        }}
    )
    return {"message": "Demande approuvée"}


@app.put("/api/leave-requests/{request_id}/reject")
async def reject_leave_request(request_id: str, data: LeaveDecision, _=Depends(require_admin)):
    req = await db.leave_requests.find_one({"id": request_id})
    if not req:
        raise HTTPException(status_code=404, detail="Demande introuvable")
    if req["status"] != LeaveStatus.PENDING:
        raise HTTPException(status_code=400, detail="Seules les demandes en attente peuvent être rejetées")
    await db.leave_requests.update_one(
        {"id": request_id},
        {"$set": {
            "status": LeaveStatus.REJECTED,
            "admin_comment": data.comment,
            "updated_at": datetime.utcnow().isoformat(),
        }}
    )
    return {"message": "Demande rejetée"}


@app.put("/api/leave-requests/{request_id}/cancel")
async def cancel_leave_request(request_id: str, current_user=Depends(get_current_user)):
    req = await db.leave_requests.find_one({"id": request_id})
    if not req:
        raise HTTPException(status_code=404, detail="Demande introuvable")
    if current_user["role"] == UserRole.EMPLOYEE and req["employee_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Accès refusé")
    if req["status"] not in [LeaveStatus.PENDING, LeaveStatus.APPROVED]:
        raise HTTPException(status_code=400, detail="Cette demande ne peut pas être annulée")
    await db.leave_requests.update_one(
        {"id": request_id},
        {"$set": {
            "status": LeaveStatus.CANCELLED,
            "updated_at": datetime.utcnow().isoformat(),
        }}
    )
    return {"message": "Demande annulée"}


# ── Leave balance ──────────────────────────────────────────────────────────────

@app.get("/api/leave-balance/{employee_id}")
async def get_leave_balance(employee_id: str, current_user=Depends(get_current_user)):
    if current_user["role"] == UserRole.EMPLOYEE and current_user["id"] != employee_id:
        raise HTTPException(status_code=403, detail="Accès refusé")

    emp = await db.users.find_one({"id": employee_id, "role": UserRole.EMPLOYEE})
    if not emp:
        raise HTTPException(status_code=404, detail="Employé introuvable")

    year = datetime.utcnow().year
    balances = []
    async for lt in db.leave_types.find({}):
        used_days = 0
        async for req in db.leave_requests.find({
            "employee_id": employee_id,
            "leave_type_id": lt["id"],
            "status": LeaveStatus.APPROVED,
            "year": year,
        }):
            used_days += req.get("working_days", 0)
        balances.append({
            "leave_type_id": lt["id"],
            "leave_type_name": lt["name"],
            "leave_type_color": lt.get("color", "#4F46E5"),
            "annual_days": lt["annual_days"],
            "used_days": used_days,
            "remaining_days": lt["annual_days"] - used_days,
        })
    return balances


# ── Dashboard stats ────────────────────────────────────────────────────────────

@app.get("/api/dashboard/stats")
async def dashboard_stats(current_user=Depends(get_current_user)):
    year = datetime.utcnow().year

    if current_user["role"] == UserRole.ADMIN:
        total_employees = await db.users.count_documents({"role": UserRole.EMPLOYEE})
        pending = await db.leave_requests.count_documents({"status": LeaveStatus.PENDING})
        approved = await db.leave_requests.count_documents({"status": LeaveStatus.APPROVED, "year": year})
        rejected = await db.leave_requests.count_documents({"status": LeaveStatus.REJECTED, "year": year})

        today = date.today().isoformat()
        on_leave_today = 0
        async for req in db.leave_requests.find({"status": LeaveStatus.APPROVED}):
            if req.get("start_date", "") <= today <= req.get("end_date", ""):
                on_leave_today += 1

        dept_counts = {}
        async for req in db.leave_requests.find({"status": LeaveStatus.APPROVED, "year": year}):
            emp = await db.users.find_one({"id": req["employee_id"]})
            if emp:
                dept = emp.get("department", "Autre")
                dept_counts[dept] = dept_counts.get(dept, 0) + req.get("working_days", 0)

        return {
            "total_employees": total_employees,
            "pending_requests": pending,
            "approved_this_year": approved,
            "rejected_this_year": rejected,
            "on_leave_today": on_leave_today,
            "by_department": dept_counts,
        }
    else:
        emp_id = current_user["id"]
        my_pending = await db.leave_requests.count_documents({"employee_id": emp_id, "status": LeaveStatus.PENDING})
        my_approved = await db.leave_requests.count_documents({"employee_id": emp_id, "status": LeaveStatus.APPROVED, "year": year})

        total_allocated = 0
        total_used = 0
        async for lt in db.leave_types.find({}):
            total_allocated += lt["annual_days"]
            async for req in db.leave_requests.find({
                "employee_id": emp_id,
                "leave_type_id": lt["id"],
                "status": LeaveStatus.APPROVED,
                "year": year,
            }):
                total_used += req.get("working_days", 0)

        return {
            "my_pending": my_pending,
            "my_approved_this_year": my_approved,
            "total_allocated": total_allocated,
            "total_used": total_used,
            "total_remaining": total_allocated - total_used,
        }


@app.get("/api/health")
async def health():
    return {"status": "ok", "app": "Gestion des Congés"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8001, reload=True)
