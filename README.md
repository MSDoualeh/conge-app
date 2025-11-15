# 🦀 Staff Djibah Seafood

<div align="center">
  
  ### Système de gestion des employés
  
  [![React](https://img.shields.io/badge/React-19.0.0-blue.svg)](https://reactjs.org/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.110.1-green.svg)](https://fastapi.tiangolo.com/)
  [![MongoDB](https://img.shields.io/badge/MongoDB-6.0-brightgreen.svg)](https://www.mongodb.com/)
  [![Tests](https://img.shields.io/badge/Tests-100%25-success.svg)]()
</div>

---

## 📖 À propos

Application web moderne pour la gestion du personnel de **Djibah Seafood Company SARL**. 

Fonctionnalités principales :
- ✅ **Gestion complète des employés** (CRUD)
- ✅ **Authentification sécurisée** (JWT)
- ✅ **Génération automatique de QR Codes**
- ✅ **Vérification d'identité via QR Code**
- ✅ **Upload de photos**
- ✅ **Design maritime moderne**
- ✅ **Interface responsive** (mobile, tablette, desktop)

---

## 🌐 Application en ligne

**URL :** https://djibah-hr-system.preview.emergentagent.com

**Identifiants de test :**
- Email : `admin@djibahseafood.com`
- Mot de passe : `admin123`

⚠️ **À changer en production !**

---

## 🚀 Démarrage rapide

### Installation

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# Frontend (nouveau terminal)
cd frontend
yarn install
yarn start
```

**MongoDB doit être démarré :** `mongod --dbpath /data/db`

---

## 📚 Documentation complète

- 📘 **[Guide d'utilisation](GUIDE_UTILISATEUR.md)** - Comment utiliser l'application
- 🚀 **[Guide de déploiement](DEPLOYMENT_GUIDE.md)** - Instructions de déploiement détaillées
- 🔑 **[Informations importantes](INFOS_IMPORTANTES.md)** - Identifiants, API, configuration
- 📖 **[API Docs](https://djibah-hr-system.preview.emergentagent.com/docs)** - Documentation Swagger interactive

---

## 🏗️ Architecture

### Stack technique
- **Frontend :** React 19 + Tailwind CSS + Shadcn UI
- **Backend :** FastAPI (Python 3.11)
- **Base de données :** MongoDB
- **Authentification :** JWT
- **QR Codes :** Python QRCode + Pillow

### Structure du projet
```
/app/
├── backend/              # API FastAPI
│   ├── server.py        # Application principale
│   ├── requirements.txt
│   └── uploads/         # Photos et QR codes
├── frontend/            # Application React
│   ├── src/
│   │   ├── pages/      # Pages de l'app
│   │   └── components/ # Composants UI
│   └── public/
│       └── assets/     # Logo Djibah
├── test_reports/        # Rapports de tests
└── docs/               # Documentation
```

---

## ⚙️ Fonctionnalités principales

### 🔐 Authentification
- Connexion sécurisée avec JWT
- Tokens avec expiration (24h)
- Routes protégées

### 👥 Gestion des employés
- CRUD complet (Créer, Lire, Modifier, Supprimer)
- Upload de photos (JPG, PNG, max 5MB)
- Numérotation automatique des badges (DJIBAH001, DJIBAH002...)
- Génération automatique de QR Codes

### 🎫 QR Codes
- Génération automatique pour chaque employé
- Page de vérification publique (sans authentification)
- Téléchargement au format PNG
- Contient : nom, photo, poste, bateau, badge

---

## 🧪 Tests

### Résultats

| Composant | Tests | Résultat |
|-----------|-------|----------|
| Backend | 20/20 | ✅ 100% |
| Frontend | 15/15 | ✅ 100% |
| Intégration | 100% | ✅ 100% |

**Rapport complet :** `/app/test_reports/iteration_1.json`

---

## 🎨 Design

Thème maritime moderne avec :
- Palette bleu océan et turquoise
- Logo Djibah Seafood (crabe)
- Animations fluides
- Interface responsive

```css
Couleurs principales :
--ocean-blue: #0077be, #00a8e8
--turquoise: #40e0d0, #48d1cc
--background: #e0f7fa, #b2ebf2, #80deea
```

---

## 📊 API Endpoints

### Authentification
```
POST /api/auth/register   - Créer admin
POST /api/auth/login      - Se connecter
GET  /api/auth/me         - Info admin
```

### Employés (auth requise)
```
GET    /api/employees          - Liste employés
GET    /api/employees/{id}     - Détails employé
POST   /api/employees          - Créer employé
PUT    /api/employees/{id}     - Modifier employé
DELETE /api/employees/{id}     - Supprimer employé
POST   /api/employees/{id}/photo - Upload photo
```

### Public (sans auth)
```
GET /api/verify/{badge_id}  - Vérifier employé
```

---

## 🔒 Sécurité

- ✅ Authentification JWT sécurisée
- ✅ Mots de passe hashés (bcrypt)
- ✅ Protection CORS
- ✅ Validation des données serveur
- ✅ Tokens avec expiration

---

## 🚀 Déploiement

### Docker
```bash
docker-compose up -d
```

### Serveur Linux
Consultez **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** pour :
- Installation sur Ubuntu/Debian
- Configuration Nginx + SSL
- Services systemd
- Backups automatiques
- Monitoring

---

## 🌍 Variables d'environnement

### Backend
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=djibah_seafood_db
JWT_SECRET_KEY=votre-cle-secrete
```

### Frontend
```env
REACT_APP_BACKEND_URL=https://djibah-hr-system.preview.emergentagent.com
```

---

## 📝 Changelog

### Version 1.0.0 (15 Novembre 2025)
- ✨ Version initiale complète
- ✅ Authentification JWT
- ✅ CRUD employés
- ✅ Génération QR Codes
- ✅ Upload photos
- ✅ Design maritime
- ✅ Tests 100%

---

## 📞 Support

**Documentation :**
- Guide utilisateur : `GUIDE_UTILISATEUR.md`
- Guide déploiement : `DEPLOYMENT_GUIDE.md`
- Infos techniques : `INFOS_IMPORTANTES.md`
- API interactive : https://djibah-hr-system.preview.emergentagent.com/docs

**Logs :**
```bash
# Backend
tail -f /var/log/supervisor/backend.*.log

# MongoDB
journalctl -u mongod -f
```

---

## 📄 Licence

Propriétaire - © 2025 Djibah Seafood Company SARL

---

<div align="center">
  
  **Développé avec ❤️ pour Djibah Seafood**
  
  🦀 🌊 🚢
  
  ![Djibah Logo](frontend/public/assets/djibah-logo.png)
  
</div>
