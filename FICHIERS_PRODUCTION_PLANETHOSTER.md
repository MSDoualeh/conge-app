# 📦 FICHIERS DE PRODUCTION - Staff Djibah Seafood

## 🎯 Fichiers pour déploiement PlanetHoster

### 1️⃣ Frontend React (798 KB)
**Fichier:** `djibah_frontend_production.zip`

**Contenu:**
- index.html
- .htaccess (HTTPS + React Router)
- static/ (CSS + JavaScript minifiés)
- assets/ (Logo Djibah)
- asset-manifest.json

**Déploiement:**
1. Téléchargez `djibah_frontend_production.zip` depuis GitHub
2. Décompressez sur votre PC
3. Uploadez TOUT le contenu dans `/staff/public_html/` via cPanel

---

### 2️⃣ Backend FastAPI (7.2 KB)
**Fichier:** `djibah_backend_production.zip`

**Contenu:**
- server.py
- passenger_wsgi.py
- requirements.txt
- .env.example
- uploads/ (dossiers vides)

**Déploiement:**
1. Téléchargez `djibah_backend_production.zip` depuis GitHub
2. Décompressez sur votre PC
3. Uploadez TOUT dans `/staff/api/` via cPanel
4. Créez le fichier `.env` (voir ci-dessous)

---

## 🌐 Configuration

**URLs:**
- Frontend: https://staff.djibahseafood.com
- API: https://staff.djibahseafood.com/api

**CORS:** Autorisé pour staff.djibahseafood.com uniquement

---

## 📝 Fichier .env à créer

Dans `/staff/api/.env` :

```env
MONGO_URL=mongodb+srv://VOTRE_USERNAME:VOTRE_PASSWORD@VOTRE_CLUSTER.mongodb.net/djibah_seafood_db?retryWrites=true&w=majority
DB_NAME=djibah_seafood_db
CORS_ORIGINS=https://staff.djibahseafood.com
JWT_SECRET_KEY=VOTRE_CLE_JWT_FORTE
FRONTEND_URL=https://staff.djibahseafood.com
```

**Remplacez:**
- `VOTRE_USERNAME` par votre user MongoDB Atlas
- `VOTRE_PASSWORD` par votre password MongoDB
- `VOTRE_CLUSTER` par le nom de votre cluster
- `VOTRE_CLE_JWT_FORTE` par une clé générée (voir ci-dessous)

**Générer la clé JWT:**
```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

---

## 🚀 Structure finale sur PlanetHoster

```
/home/username/
├── staff/
│   ├── public_html/              ← Frontend
│   │   ├── index.html
│   │   ├── .htaccess
│   │   ├── static/
│   │   └── assets/
│   │
│   └── api/                      ← Backend
│       ├── server.py
│       ├── passenger_wsgi.py
│       ├── requirements.txt
│       ├── .env                  ← À CRÉER
│       └── uploads/
```

---

## ⚙️ Configuration cPanel

### Setup Python App:
```
Python version: 3.11
Application root: /staff/api
Application URL: staff.djibahseafood.com/api
Startup file: passenger_wsgi.py
Entry point: application
```

### Installer les dépendances:
```bash
source /home/username/virtualenv/staff/api/3.11/bin/activate
cd /home/username/staff/api
pip install -r requirements.txt
```

### Subdomains:
```
Subdomain: staff
Domain: djibahseafood.com
Document Root: /staff/public_html
```

---

## 🔑 Identifiants Administrateur Unique

**Email:** admin@djibahseafood.com  
**Mot de passe:** DJiStaff2026@@++

⚠️ **Compte unique - Ne créez pas d'autres comptes admin**

---

## ✅ Tests

1. Frontend: https://staff.djibahseafood.com
2. API: https://staff.djibahseafood.com/api/
3. Login avec les identifiants ci-dessus

---

**Date:** 20 Novembre 2025  
**Version:** 1.0 Production Ready
