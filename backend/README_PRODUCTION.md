# Backend API - Staff Djibah Seafood

## 📦 Contenu

Ce package contient le backend FastAPI de l'application Staff Djibah Seafood.

## 🔧 Installation sur PlanetHoster

1. **Uploadez tous les fichiers** dans `/staff/api/`

2. **Créez votre fichier `.env`** (copiez `.env.example`) :
   ```bash
   cp .env.example .env
   ```

3. **Éditez `.env`** avec vos vraies valeurs :
   - MONGO_URL (votre URI MongoDB Atlas)
   - JWT_SECRET_KEY (clé secrète forte)
   - CORS_ORIGINS (https://staff.djibahseafood.com)
   - FRONTEND_URL (https://staff.djibahseafood.com)

4. **Installez les dépendances** :
   ```bash
   pip install -r requirements.txt
   ```

5. **Configurez l'application Python** dans cPanel :
   - Application root: `/staff/api`
   - Startup file: `passenger_wsgi.py`
   - Entry point: `application`

## 📁 Structure des fichiers

```
api/
├── server.py              # Application FastAPI principale
├── passenger_wsgi.py      # Point d'entrée WSGI pour Passenger
├── requirements.txt       # Dépendances Python
├── .env                   # Variables d'environnement (à créer)
├── .env.example          # Exemple de configuration
├── README_PRODUCTION.md  # Ce fichier
└── uploads/              # Dossier pour photos et QR codes
    ├── photos/
    └── qrcodes/
```

## 🌐 URLs de l'API

Une fois déployé, votre API sera accessible à :
- **Base URL :** `https://staff.djibahseafood.com/api`
- **Documentation :** `https://staff.djibahseafood.com/api/docs`

## 🔑 Endpoints principaux

### Authentification
- `POST /api/auth/register` - Créer un admin
- `POST /api/auth/login` - Se connecter
- `GET /api/auth/me` - Info admin

### Employés (authentification requise)
- `GET /api/employees` - Liste
- `POST /api/employees` - Créer
- `PUT /api/employees/{id}` - Modifier
- `DELETE /api/employees/{id}` - Supprimer
- `POST /api/employees/{id}/photo` - Upload photo

### Public (sans auth)
- `GET /api/verify/{badge_id}` - Vérifier employé

## 🔒 Sécurité

**Important :**
1. Ne commitez JAMAIS le fichier `.env` 
2. Changez JWT_SECRET_KEY en production
3. Utilisez HTTPS uniquement
4. Limitez CORS_ORIGINS à votre domaine exact

## 📞 Support

Consultez `GUIDE_DEPLOIEMENT_PLANETHOSTER.md` pour le guide complet.
