# 🦀 Staff Djibah Seafood - Production PlanetHoster

Application de gestion du personnel pour Djibah Seafood Company SARL.

## 📦 Fichiers de Production

### Frontend (React)
**Fichier:** `frontend_build.zip` (798 KB)
- Build React compilé et optimisé
- Configuré pour: `https://staff.djibahseafood.com`
- API: `https://staff.djibahseafood.com/api`
- .htaccess inclus
- **À déployer dans:** `/staff/public_html/` sur PlanetHoster

### Backend (FastAPI)
**Fichier:** `backend_api.zip` (7.2 KB)
- API FastAPI complète
- passenger_wsgi.py pour Passenger/cPanel
- requirements.txt
- .env.example
- **À déployer dans:** `/staff/api/` sur PlanetHoster

## 🌐 Configuration Production

| Service | URL |
|---------|-----|
| Frontend | https://staff.djibahseafood.com |
| API | https://staff.djibahseafood.com/api |
| Documentation API | https://staff.djibahseafood.com/api/docs |

## 🚀 Installation

### Prérequis
- Compte PlanetHoster avec cPanel
- MongoDB Atlas (gratuit)
- Python 3.11+

### Étapes

1. **Téléchargez les fichiers ZIP depuis GitHub**
   ```bash
   git clone <votre-repo>
   cd <votre-repo>
   ```

2. **Frontend**
   - Décompressez `frontend_build.zip`
   - Uploadez tout le contenu dans `/staff/public_html/`

3. **Backend**
   - Décompressez `backend_api.zip`
   - Uploadez tout dans `/staff/api/`
   - Créez le fichier `.env` (voir .env.example)

4. **Configuration MongoDB**
   - Créez un cluster sur MongoDB Atlas
   - Copiez votre Connection String dans `.env`

5. **Application Python (cPanel)**
   ```
   Python version: 3.11
   Application root: /staff/api
   Application URL: staff.djibahseafood.com/api
   Startup file: passenger_wsgi.py
   ```

6. **Sous-domaine (cPanel)**
   ```
   Subdomain: staff
   Domain: djibahseafood.com
   Document Root: /staff/public_html
   ```

## 📋 Variables d'environnement

Créez `/staff/api/.env`:

```env
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/djibah_seafood_db
DB_NAME=djibah_seafood_db
CORS_ORIGINS=https://staff.djibahseafood.com
JWT_SECRET_KEY=votre-cle-secrete-forte
FRONTEND_URL=https://staff.djibahseafood.com
```

## ✅ Fonctionnalités

- ✅ Authentification sécurisée (JWT)
- ✅ CRUD employés complet
- ✅ Upload de photos
- ✅ Génération automatique de QR Codes
- ✅ Page de vérification publique
- ✅ Type de profil (Employé/Consultant/Partenaire)
- ✅ Date de validité du badge
- ✅ Design maritime responsive

## 🔒 Sécurité

- Mots de passe hashés (bcrypt)
- JWT avec expiration 24h
- CORS configuré
- HTTPS forcé
- Headers de sécurité

## 📁 Structure du Projet

```
/app/
├── frontend/              # Source React
│   └── build/            # Build production
├── backend/              # API FastAPI
├── frontend_build.zip    # Frontend prêt pour PlanetHoster
├── backend_api.zip       # Backend prêt pour PlanetHoster
└── README_GITHUB.md      # Ce fichier
```

## 🐛 Dépannage

Consultez le fichier README_DEPLOIEMENT.txt dans chaque ZIP pour plus de détails.

## 📞 Support

- MongoDB Atlas: https://mongodb.com/docs
- PlanetHoster: https://planethoster.com/support

---

**Version:** 1.0 Production Ready  
**Date:** 15 Novembre 2025  
**Stack:** React + FastAPI + MongoDB  
**Hébergement:** PlanetHoster
