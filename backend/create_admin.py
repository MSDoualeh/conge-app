"""
Script pour créer/mettre à jour l'administrateur unique
Email: admin@djibahseafood.com
Password: DJiStaff2026@@++
"""
import asyncio
import os
import bcrypt
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path

# Charger les variables d'environnement
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def create_admin():
    # Configuration
    ADMIN_EMAIL = "admin@djibahseafood.com"
    ADMIN_PASSWORD = "DJiStaff2026@@++"
    
    # Connexion MongoDB
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'djibah_seafood_db')
    
    print(f"Connexion à MongoDB...")
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    try:
        # Hasher le mot de passe
        hashed_password = bcrypt.hashpw(ADMIN_PASSWORD.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Vérifier si l'admin existe
        existing_admin = await db.admins.find_one({"email": ADMIN_EMAIL})
        
        if existing_admin:
            # Mettre à jour le mot de passe
            await db.admins.update_one(
                {"email": ADMIN_EMAIL},
                {"$set": {"password": hashed_password}}
            )
            print(f"✅ Mot de passe mis à jour pour {ADMIN_EMAIL}")
        else:
            # Créer le nouvel admin
            import uuid
            from datetime import datetime, timezone
            
            admin_doc = {
                "id": str(uuid.uuid4()),
                "email": ADMIN_EMAIL,
                "password": hashed_password,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            await db.admins.insert_one(admin_doc)
            print(f"✅ Compte administrateur créé: {ADMIN_EMAIL}")
        
        # Supprimer les autres admins (pour avoir un seul compte)
        result = await db.admins.delete_many({"email": {"$ne": ADMIN_EMAIL}})
        if result.deleted_count > 0:
            print(f"✅ {result.deleted_count} autre(s) compte(s) admin supprimé(s)")
        
        print("\n" + "="*60)
        print("IDENTIFIANTS ADMINISTRATEUR UNIQUE:")
        print("="*60)
        print(f"Email    : {ADMIN_EMAIL}")
        print(f"Password : {ADMIN_PASSWORD}")
        print("="*60)
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
    finally:
        client.close()
        print("\n✅ Configuration terminée")

if __name__ == "__main__":
    asyncio.run(create_admin())
