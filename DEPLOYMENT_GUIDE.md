# 🚀 Guide de déploiement - Staff Djibah Seafood

## 📦 Structure du projet

```
/app/
├── backend/              # API FastAPI
│   ├── server.py        # Application principale
│   ├── requirements.txt # Dépendances Python
│   ├── .env            # Variables d'environnement
│   └── uploads/        # Fichiers uploadés
│       ├── photos/     # Photos des employés
│       └── qrcodes/    # QR Codes générés
│
├── frontend/            # Application React
│   ├── src/
│   │   ├── pages/      # Pages de l'application
│   │   └── components/ # Composants UI
│   ├── public/
│   │   └── assets/     # Logo Djibah
│   ├── package.json    # Dépendances Node.js
│   └── .env           # Variables d'environnement
│
└── test_reports/       # Rapports de tests
```

---

## 🔧 Configuration requise

### Backend :
- **Python 3.11+**
- **MongoDB 4.0+**
- **Bibliothèques Python :**
  - fastapi==0.110.1
  - uvicorn==0.25.0
  - motor==3.3.1 (MongoDB async driver)
  - bcrypt==4.1.3
  - pyjwt>=2.10.1
  - qrcode==8.2
  - pillow==12.0.0
  - python-multipart>=0.0.9

### Frontend :
- **Node.js 16+**
- **Yarn 1.22+**
- **React 19.0.0**
- **Bibliothèques principales :**
  - react-router-dom
  - axios
  - shadcn/ui components
  - tailwindcss
  - sonner (toasts)

---

## 🌐 Variables d'environnement

### Backend (.env)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=djibah_seafood_db
CORS_ORIGINS=*
JWT_SECRET_KEY=djibah-seafood-secret-key-2025
FRONTEND_URL=https://djibah-hr-system.preview.emergentagent.com
```

### Frontend (.env)
```env
REACT_APP_BACKEND_URL=https://djibah-hr-system.preview.emergentagent.com
WDS_SOCKET_PORT=443
REACT_APP_ENABLE_VISUAL_EDITS=false
ENABLE_HEALTH_CHECK=false
```

---

## 📥 Installation locale

### 1. Cloner le projet
```bash
git clone <repository-url>
cd app
```

### 2. Installer les dépendances Backend
```bash
cd backend
pip install -r requirements.txt
```

### 3. Installer les dépendances Frontend
```bash
cd frontend
yarn install
```

### 4. Démarrer MongoDB
```bash
# Linux/Mac
mongod --dbpath /data/db

# Windows
mongod.exe --dbpath C:\data\db
```

### 5. Créer le premier compte administrateur
```bash
curl -X POST "http://localhost:8001/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@djibahseafood.com","password":"admin123"}'
```

### 6. Démarrer l'application

**Backend :**
```bash
cd backend
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

**Frontend :**
```bash
cd frontend
yarn start
```

L'application sera accessible sur :
- **Frontend :** http://localhost:3000
- **Backend API :** http://localhost:8001
- **API Docs :** http://localhost:8001/docs

---

## 🐳 Déploiement avec Docker

### Dockerfile Backend
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8001

CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]
```

### Dockerfile Frontend
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install

COPY . .

EXPOSE 3000

CMD ["yarn", "start"]
```

### docker-compose.yml
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  backend:
    build: ./backend
    ports:
      - "8001:8001"
    environment:
      - MONGO_URL=mongodb://mongodb:27017
      - DB_NAME=djibah_seafood_db
    depends_on:
      - mongodb
    volumes:
      - ./backend/uploads:/app/uploads

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_BACKEND_URL=http://localhost:8001
    depends_on:
      - backend

volumes:
  mongo_data:
```

**Démarrer avec Docker :**
```bash
docker-compose up -d
```

---

## ☁️ Déploiement sur serveur de production

### Option 1 : Serveur Linux (Ubuntu/Debian)

#### 1. Installer les dépendances
```bash
# Mettre à jour le système
sudo apt update && sudo apt upgrade -y

# Installer Python 3.11
sudo apt install python3.11 python3.11-venv python3-pip -y

# Installer Node.js et Yarn
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y
npm install -g yarn

# Installer MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

#### 2. Déployer le Backend
```bash
# Créer un utilisateur dédié
sudo useradd -m -s /bin/bash djibah
sudo su - djibah

# Copier les fichiers backend
mkdir -p /home/djibah/app/backend
cd /home/djibah/app/backend

# Installer les dépendances
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Configurer le service systemd
sudo nano /etc/systemd/system/djibah-backend.service
```

**Contenu du service :**
```ini
[Unit]
Description=Djibah Seafood Backend API
After=network.target mongod.service

[Service]
Type=simple
User=djibah
WorkingDirectory=/home/djibah/app/backend
Environment="PATH=/home/djibah/app/backend/venv/bin"
ExecStart=/home/djibah/app/backend/venv/bin/uvicorn server:app --host 0.0.0.0 --port 8001
Restart=always

[Install]
WantedBy=multi-user.target
```

**Démarrer le service :**
```bash
sudo systemctl daemon-reload
sudo systemctl start djibah-backend
sudo systemctl enable djibah-backend
```

#### 3. Déployer le Frontend avec Nginx
```bash
# Builder le frontend
cd /home/djibah/app/frontend
yarn install
yarn build

# Installer Nginx
sudo apt install nginx -y

# Configurer Nginx
sudo nano /etc/nginx/sites-available/djibah
```

**Configuration Nginx :**
```nginx
server {
    listen 80;
    server_name staff.djibahseafood.com;

    # Frontend
    location / {
        root /home/djibah/app/frontend/build;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Uploads
    location /uploads {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
    }
}
```

**Activer le site :**
```bash
sudo ln -s /etc/nginx/sites-available/djibah /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 4. Configurer SSL avec Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d staff.djibahseafood.com
```

---

## 🔒 Sécurité en production

### 1. Changer les identifiants par défaut
```bash
# Créer un nouveau compte admin avec un mot de passe fort
curl -X POST "https://staff.djibahseafood.com/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@djibahseafood.com","password":"MotDePasseTresSecurise123!"}'
```

### 2. Configurer un pare-feu
```bash
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### 3. Modifier JWT_SECRET_KEY
Générez une clé secrète forte dans `/backend/.env` :
```bash
JWT_SECRET_KEY=$(openssl rand -hex 32)
```

### 4. Configurer les CORS
Dans `/backend/.env`, limitez les origines autorisées :
```env
CORS_ORIGINS=https://staff.djibahseafood.com
```

### 5. Sauvegardes automatiques MongoDB
```bash
# Créer un script de backup
sudo nano /usr/local/bin/backup-djibah-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backups/mongodb"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR
mongodump --db djibah_seafood_db --out $BACKUP_DIR/backup_$DATE

# Garder seulement les 7 derniers backups
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

**Planifier avec cron :**
```bash
sudo chmod +x /usr/local/bin/backup-djibah-db.sh
sudo crontab -e
# Ajouter : 0 2 * * * /usr/local/bin/backup-djibah-db.sh
```

---

## 📊 Monitoring

### Logs Backend
```bash
sudo journalctl -u djibah-backend -f
```

### Logs Nginx
```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### État des services
```bash
sudo systemctl status djibah-backend
sudo systemctl status nginx
sudo systemctl status mongod
```

---

## 🔄 Mise à jour de l'application

```bash
# 1. Sauvegarder la base de données
mongodump --db djibah_seafood_db --out /backups/before_update

# 2. Mettre à jour le code
cd /home/djibah/app
git pull origin main

# 3. Mettre à jour les dépendances Backend
cd backend
source venv/bin/activate
pip install -r requirements.txt

# 4. Mettre à jour le Frontend
cd ../frontend
yarn install
yarn build

# 5. Redémarrer les services
sudo systemctl restart djibah-backend
sudo systemctl reload nginx
```

---

## ❓ Dépannage

### Backend ne démarre pas
```bash
# Vérifier les logs
sudo journalctl -u djibah-backend -n 50

# Vérifier MongoDB
sudo systemctl status mongod

# Tester manuellement
cd /home/djibah/app/backend
source venv/bin/activate
uvicorn server:app --host 0.0.0.0 --port 8001
```

### Frontend ne se charge pas
```bash
# Vérifier Nginx
sudo nginx -t
sudo systemctl status nginx

# Vérifier les fichiers build
ls -la /home/djibah/app/frontend/build
```

### Problèmes de QR Code
```bash
# Vérifier les permissions
sudo chown -R djibah:djibah /home/djibah/app/backend/uploads
sudo chmod -R 755 /home/djibah/app/backend/uploads
```

---

## 📞 Support

Pour toute assistance technique, contactez l'équipe de développement ou consultez la documentation API à :
`https://staff.djibahseafood.com/docs`

---

**Dernière mise à jour : 15 Novembre 2025**
