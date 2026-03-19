"""
Script pour créer le compte administrateur initial
Usage: python create_admin.py
"""
import asyncio
import os
import bcrypt
import uuid
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@congeapp.com")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Admin@2026!")
ADMIN_FIRST_NAME = os.getenv("ADMIN_FIRST_NAME", "Administrateur")
ADMIN_LAST_NAME = os.getenv("ADMIN_LAST_NAME", "Principal")


async def create_admin():
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'conge_app')

    print(f"Connexion à MongoDB ({db_name})...")
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]

    try:
        hashed = bcrypt.hashpw(ADMIN_PASSWORD.encode(), bcrypt.gensalt()).decode()
        existing = await db.users.find_one({"email": ADMIN_EMAIL})

        if existing:
            await db.users.update_one({"email": ADMIN_EMAIL}, {"$set": {"password": hashed}})
            print(f"✅ Mot de passe mis à jour pour {ADMIN_EMAIL}")
        else:
            await db.users.insert_one({
                "id": str(uuid.uuid4()),
                "email": ADMIN_EMAIL,
                "password": hashed,
                "first_name": ADMIN_FIRST_NAME,
                "last_name": ADMIN_LAST_NAME,
                "role": "admin",
                "created_at": datetime.utcnow().isoformat(),
            })
            print(f"✅ Compte admin créé : {ADMIN_EMAIL}")

        print("\n" + "=" * 50)
        print("IDENTIFIANTS ADMINISTRATEUR")
        print("=" * 50)
        print(f"Email    : {ADMIN_EMAIL}")
        print(f"Password : {ADMIN_PASSWORD}")
        print("=" * 50)

    except Exception as e:
        print(f"❌ Erreur : {e}")
    finally:
        client.close()


if __name__ == "__main__":
    asyncio.run(create_admin())
