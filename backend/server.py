from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import qrcode
from io import BytesIO
import base64
from PIL import Image
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'djibah-seafood-secret-key-2025')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create uploads directory
UPLOADS_DIR = ROOT_DIR / 'uploads'
PHOTOS_DIR = UPLOADS_DIR / 'photos'
QRCODES_DIR = UPLOADS_DIR / 'qrcodes'
PHOTOS_DIR.mkdir(parents=True, exist_ok=True)
QRCODES_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Mount uploads directory
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

# Models
class Admin(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    password: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdminCreate(BaseModel):
    email: EmailStr
    password: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class Employee(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    employee_id: str
    first_name: str
    last_name: str
    position: str
    profile_type: str = "Employé"  # Employé, Consultant, Partenaire
    boat: Optional[str] = None
    validity_date: Optional[str] = None  # Date de validité du badge (format: YYYY-MM-DD)
    photo_url: Optional[str] = None
    qrcode_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EmployeeCreate(BaseModel):
    first_name: str
    last_name: str
    position: str
    profile_type: str = "Employé"
    boat: Optional[str] = None
    validity_date: Optional[str] = None

class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    position: Optional[str] = None
    profile_type: Optional[str] = None
    boat: Optional[str] = None
    validity_date: Optional[str] = None

# JWT Functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

# Helper Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

async def get_next_employee_number() -> str:
    """Generate next employee number (DJIBAH001, DJIBAH002, etc.)"""
    employees = await db.employees.find({}, {"employee_id": 1}).to_list(None)
    if not employees:
        return "DJIBAH001"
    
    # Extract numbers from employee IDs
    numbers = []
    for emp in employees:
        emp_id = emp.get('employee_id', '')
        if emp_id.startswith('DJIBAH'):
            try:
                num = int(emp_id.replace('DJIBAH', ''))
                numbers.append(num)
            except ValueError:
                continue
    
    next_num = max(numbers) + 1 if numbers else 1
    return f"DJIBAH{next_num:03d}"

def generate_qrcode(employee_id: str, base_url: str) -> str:
    """Generate QR code for employee and return the file path"""
    verify_url = f"{base_url}/verify/{employee_id}"
    
    # Create QR code
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(verify_url)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="#0077be", back_color="white")
    
    # Save QR code
    filename = f"{employee_id}.png"
    filepath = QRCODES_DIR / filename
    img.save(str(filepath))
    
    return f"/uploads/qrcodes/{filename}"

# Auth Routes
@api_router.post("/auth/register", response_model=Admin)
async def register_admin(admin: AdminCreate):
    """Register a new admin (for initial setup)"""
    existing = await db.admins.find_one({"email": admin.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    admin_obj = Admin(
        email=admin.email,
        password=hash_password(admin.password)
    )
    
    doc = admin_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.admins.insert_one(doc)
    return admin_obj

@api_router.post("/auth/login", response_model=Token)
async def login_admin(credentials: AdminLogin):
    """Admin login"""
    admin = await db.admins.find_one({"email": credentials.email})
    if not admin or not verify_password(credentials.password, admin['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": admin['email'], "id": admin['id']})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/auth/me")
async def get_current_admin(payload: dict = Depends(verify_token)):
    """Get current admin info"""
    admin = await db.admins.find_one({"email": payload['sub']}, {"_id": 0, "password": 0})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    return admin

# Employee Routes
@api_router.get("/employees", response_model=List[Employee])
async def get_employees(payload: dict = Depends(verify_token)):
    """Get all employees"""
    employees = await db.employees.find({}, {"_id": 0}).to_list(1000)
    
    for emp in employees:
        if isinstance(emp.get('created_at'), str):
            emp['created_at'] = datetime.fromisoformat(emp['created_at'])
    
    return employees

@api_router.get("/employees/{employee_id}", response_model=Employee)
async def get_employee(employee_id: str, payload: dict = Depends(verify_token)):
    """Get employee by ID"""
    employee = await db.employees.find_one({"id": employee_id}, {"_id": 0})
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    if isinstance(employee.get('created_at'), str):
        employee['created_at'] = datetime.fromisoformat(employee['created_at'])
    
    return employee

@api_router.post("/employees", response_model=Employee)
async def create_employee(employee_data: EmployeeCreate, payload: dict = Depends(verify_token)):
    """Create new employee"""
    # Generate employee number
    employee_id = await get_next_employee_number()
    
    # Get base URL from environment or use default
    base_url = os.environ.get('FRONTEND_URL', 'https://djibah-hr-system.preview.emergentagent.com')
    
    # Generate QR code
    qrcode_url = generate_qrcode(employee_id, base_url)
    
    employee_obj = Employee(
        employee_id=employee_id,
        first_name=employee_data.first_name,
        last_name=employee_data.last_name,
        position=employee_data.position,
        profile_type=employee_data.profile_type,
        boat=employee_data.boat,
        validity_date=employee_data.validity_date,
        qrcode_url=qrcode_url
    )
    
    doc = employee_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.employees.insert_one(doc)
    return employee_obj

@api_router.put("/employees/{employee_id}", response_model=Employee)
async def update_employee(employee_id: str, employee_data: EmployeeUpdate, payload: dict = Depends(verify_token)):
    """Update employee"""
    employee = await db.employees.find_one({"id": employee_id})
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    update_data = {k: v for k, v in employee_data.model_dump().items() if v is not None}
    
    if update_data:
        await db.employees.update_one({"id": employee_id}, {"$set": update_data})
    
    updated_employee = await db.employees.find_one({"id": employee_id}, {"_id": 0})
    if isinstance(updated_employee.get('created_at'), str):
        updated_employee['created_at'] = datetime.fromisoformat(updated_employee['created_at'])
    
    return updated_employee

@api_router.delete("/employees/{employee_id}")
async def delete_employee(employee_id: str, payload: dict = Depends(verify_token)):
    """Delete employee"""
    employee = await db.employees.find_one({"id": employee_id})
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Delete photo if exists
    if employee.get('photo_url'):
        photo_path = ROOT_DIR / employee['photo_url'].lstrip('/')
        if photo_path.exists():
            photo_path.unlink()
    
    # Delete QR code if exists
    if employee.get('qrcode_url'):
        qr_path = ROOT_DIR / employee['qrcode_url'].lstrip('/')
        if qr_path.exists():
            qr_path.unlink()
    
    await db.employees.delete_one({"id": employee_id})
    return {"message": "Employee deleted successfully"}

@api_router.post("/employees/{employee_id}/photo")
async def upload_employee_photo(employee_id: str, file: UploadFile = File(...), payload: dict = Depends(verify_token)):
    """Upload employee photo"""
    employee = await db.employees.find_one({"id": employee_id})
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Validate file type
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Delete old photo if exists
    if employee.get('photo_url'):
        old_photo_path = ROOT_DIR / employee['photo_url'].lstrip('/')
        if old_photo_path.exists():
            old_photo_path.unlink()
    
    # Save new photo
    file_extension = file.filename.split('.')[-1]
    filename = f"{employee_id}.{file_extension}"
    filepath = PHOTOS_DIR / filename
    
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    photo_url = f"/uploads/photos/{filename}"
    
    # Update employee
    await db.employees.update_one({"id": employee_id}, {"$set": {"photo_url": photo_url}})
    
    return {"photo_url": photo_url}

# Public Verification Route (no auth required)
@api_router.get("/verify/{employee_badge_id}")
async def verify_employee(employee_badge_id: str):
    """Verify employee by badge ID (public route for QR code)"""
    employee = await db.employees.find_one({"employee_id": employee_badge_id}, {"_id": 0})
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    if isinstance(employee.get('created_at'), str):
        employee['created_at'] = datetime.fromisoformat(employee['created_at'])
    
    return employee

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()