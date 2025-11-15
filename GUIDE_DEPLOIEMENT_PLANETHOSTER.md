# 🚀 Guide de déploiement - PlanetHoster

## 📦 Fichiers livrés

Vous avez reçu deux archives ZIP :

1. **frontend_build.zip** - Build React prêt pour production
2. **backend_api.zip** - API FastAPI configurée pour Passenger

---

## 🌐 Configuration

**URLs de production :**
- Frontend : `https://staff.djibahseafood.com`
- API Backend : `https://staff.djibahseafood.com/api`

---

## 📋 Prérequis

### 1. MongoDB Atlas

Créez un cluster gratuit sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas):

1. Créez un compte sur MongoDB Atlas
2. Créez un nouveau cluster (FREE tier M0 disponible)
3. Créez un utilisateur de base de données :
   - Database Access → Add New Database User
   - Notez le **username** et **password**
4. Autorisez votre IP :
   - Network Access → Add IP Address
   - Ajoutez `0.0.0.0/0` (permet toutes les IPs) ou l'IP de PlanetHoster
5. Obtenez votre **Connection String** :
   - Clusters → Connect → Connect your application
   - Copiez l'URI (format: `mongodb+srv://...`)

### 2. Génération de la clé JWT

Sur votre ordinateur, exécutez :
```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```
Copiez le résultat (sera utilisé pour JWT_SECRET_KEY).

---

## 🔧 Déploiement sur PlanetHoster

### Étape 1 : Déployer le Frontend

1. **Connectez-vous à cPanel PlanetHoster**

2. **Accédez au File Manager**
   - Naviguez vers le répertoire : `/staff/public_html/`
   - Si le dossier n'existe pas, créez-le

3. **Uploadez le frontend**
   - Décompressez `frontend_build.zip` sur votre ordinateur
   - Uploadez **tout le contenu** du dossier `build/` dans `/staff/public_html/`
   - Vérifiez que `index.html` est bien dans `/staff/public_html/index.html`

### Étape 2 : Déployer le Backend

1. **Créez le répertoire backend**
   - Dans File Manager, créez le dossier : `/staff/api/`

2. **Uploadez le backend**
   - Décompressez `backend_api.zip` sur votre ordinateur
   - Uploadez **tous les fichiers** dans `/staff/api/`
   - Structure finale :
     ```
     /staff/api/
     ├── server.py
     ├── passenger_wsgi.py
     ├── requirements.txt
     ├── .env
     └── uploads/
     ```

3. **Configurez les variables d'environnement**
   - Éditez le fichier `/staff/api/.env` :
     ```env
     MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/djibah_seafood_db?retryWrites=true&w=majority
     DB_NAME=djibah_seafood_db
     CORS_ORIGINS=https://staff.djibahseafood.com
     JWT_SECRET_KEY=votre-cle-secrete-generee
     FRONTEND_URL=https://staff.djibahseafood.com
     ```
   - Remplacez :
     - `username` et `password` par vos identifiants MongoDB Atlas
     - `cluster` par le nom de votre cluster
     - `votre-cle-secrete-generee` par la clé JWT générée

### Étape 3 : Configurer l'application Python

1. **Dans cPanel, allez dans "Setup Python App"**

2. **Créez une nouvelle application :**
   - **Python version** : 3.11 (ou la plus récente disponible)
   - **Application root** : `/staff/api`
   - **Application URL** : `staff.djibahseafood.com/api`
   - **Application startup file** : `passenger_wsgi.py`
   - **Application Entry point** : `application`

3. **Cliquez sur "Create"**

4. **Installez les dépendances :**
   - Dans la page de l'application Python, cliquez sur "Enter to the virtual environment"
   - Ou utilisez le Terminal et exécutez :
     ```bash
     source /home/username/virtualenv/staff/api/3.11/bin/activate
     cd /home/username/staff/api
     pip install -r requirements.txt
     ```

### Étape 4 : Configurer le sous-domaine

1. **Dans cPanel, allez dans "Subdomains"**

2. **Créez le sous-domaine :**
   - **Subdomain** : `staff`
   - **Domain** : `djibahseafood.com`
   - **Document Root** : `/staff/public_html`

3. **Cliquez sur "Create"**

### Étape 5 : Configurer .htaccess

1. **Dans `/staff/public_html/`, créez un fichier `.htaccess` :**

```apache
# Redirections HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Redirection API vers le backend Python
RewriteRule ^api/(.*)$ /staff-api/$1 [P,L]
ProxyPassReverse /api/ /staff-api/

# React Router - Redirection vers index.html
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(?!api/).*$ /index.html [L]

# Headers CORS
Header always set Access-Control-Allow-Origin "https://staff.djibahseafood.com"
Header always set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
Header always set Access-Control-Allow-Headers "Content-Type, Authorization"
```

### Étape 6 : Créer le premier compte admin

1. **Via Terminal ou SSH :**
   ```bash
   cd /home/username/staff/api
   source /home/username/virtualenv/staff/api/3.11/bin/activate
   python3 -c "
   import requests
   response = requests.post('https://staff.djibahseafood.com/api/auth/register',
       json={'email': 'admin@djibahseafood.com', 'password': 'votre-mot-de-passe-fort'})
   print(response.json())
   "
   ```

2. **Ou via API directement :**
   ```bash
   curl -X POST "https://staff.djibahseafood.com/api/auth/register" \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@djibahseafood.com","password":"admin123"}'
   ```

---

## 🧪 Tests

### 1. Tester le Frontend
- Ouvrez : `https://staff.djibahseafood.com`
- Vous devriez voir la page de connexion

### 2. Tester l'API
```bash
curl https://staff.djibahseafood.com/api/
```
Réponse attendue : `{"message":"Hello World"}`

### 3. Se connecter
- Email : `admin@djibahseafood.com`
- Mot de passe : celui que vous avez défini

---

## 📁 Structure finale sur PlanetHoster

```
/home/username/
├── staff/
│   ├── public_html/          # Frontend React build
│   │   ├── index.html
│   │   ├── static/
│   │   │   ├── css/
│   │   │   └── js/
│   │   ├── assets/
│   │   │   └── djibah-logo.png
│   │   └── .htaccess
│   │
│   └── api/                  # Backend FastAPI
│       ├── server.py
│       ├── passenger_wsgi.py
│       ├── requirements.txt
│       ├── .env
│       └── uploads/
│           ├── photos/
│           └── qrcodes/
│
└── virtualenv/
    └── staff/
        └── api/
            └── 3.11/         # Environnement virtuel Python
```

---

## 🔒 Sécurité - Checklist

Avant de mettre en production :

- [ ] Changez le mot de passe admin par défaut
- [ ] Générez une nouvelle clé JWT_SECRET_KEY forte
- [ ] Vérifiez que CORS_ORIGINS contient uniquement votre domaine
- [ ] Configurez les règles de pare-feu MongoDB Atlas
- [ ] Activez SSL/HTTPS (Let's Encrypt via cPanel)
- [ ] Testez tous les flux (login, CRUD, QR codes)
- [ ] Configurez les backups automatiques MongoDB Atlas

---

## 🐛 Dépannage

### Le frontend ne se charge pas
- Vérifiez que `index.html` est bien dans `/staff/public_html/`
- Vérifiez le fichier `.htaccess`
- Consultez les logs : cPanel → Errors

### L'API ne répond pas (502/503)
- Vérifiez que l'application Python est démarrée : Setup Python App
- Vérifiez le fichier `.env` (MongoDB URI, etc.)
- Consultez les logs : `/home/username/logs/`
- Redémarrez l'application Python

### Erreur MongoDB
- Vérifiez votre connection string MongoDB Atlas
- Vérifiez que votre IP est autorisée (Network Access)
- Testez la connexion : `python3 -c "from pymongo import MongoClient; print(MongoClient('votre-uri').server_info())"`

### CORS errors
- Vérifiez `CORS_ORIGINS` dans `.env`
- Vérifiez les headers dans `.htaccess`
- Nettoyez le cache de votre navigateur

---

## 📞 Support

En cas de problème :

1. Consultez les logs d'erreur :
   - Frontend : cPanel → Metrics → Errors
   - Backend : `/home/username/logs/passenger.log`

2. Vérifiez la configuration :
   - `.env` correctement rempli
   - Permissions des dossiers (755 pour dossiers, 644 pour fichiers)

3. Contactez le support PlanetHoster si nécessaire

---

**Date de création :** 15 Novembre 2025

**Application :** Staff Djibah Seafood v1.0
