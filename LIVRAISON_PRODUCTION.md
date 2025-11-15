# 📦 LIVRAISON PRODUCTION - Staff Djibah Seafood

## 🎉 Votre application est prête pour la production !

---

## 📁 Fichiers livrés

### 1. **frontend_build.zip** (797 KB)
✅ Build React optimisé pour production
✅ Configuré pour `https://staff.djibahseafood.com`
✅ Fichier `.htaccess` inclus
✅ Logo Djibah Seafood inclus
✅ Toutes les pages (Login, Dashboard, CRUD, Vérification)

**À déployer dans :** `/staff/public_html/`

### 2. **backend_api.zip** (14 KB)
✅ API FastAPI complète
✅ `passenger_wsgi.py` pour Passenger/cPanel
✅ `requirements.txt` avec toutes les dépendances
✅ `.env.example` avec la configuration
✅ Dossiers uploads/ (photos et qrcodes)
✅ Documentation README_PRODUCTION.md

**À déployer dans :** `/staff/api/`

### 3. **GUIDE_DEPLOIEMENT_PLANETHOSTER.md**
✅ Guide complet pas à pas
✅ Configuration MongoDB Atlas
✅ Configuration cPanel
✅ Création du sous-domaine
✅ Tests et dépannage

---

## 🌐 Configuration Production

### URLs configurées

| Service | URL |
|---------|-----|
| **Frontend** | `https://staff.djibahseafood.com` |
| **API Backend** | `https://staff.djibahseafood.com/api` |
| **Documentation API** | `https://staff.djibahseafood.com/api/docs` |

### Variables d'environnement (Backend)

Fichier `.env` à créer dans `/staff/api/` :

```env
# MongoDB Atlas
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/djibah_seafood_db
DB_NAME=djibah_seafood_db

# CORS
CORS_ORIGINS=https://staff.djibahseafood.com

# JWT Secret (générer avec: python -c "import secrets; print(secrets.token_hex(32))")
JWT_SECRET_KEY=votre-cle-secrete-forte-ici

# Frontend URL
FRONTEND_URL=https://staff.djibahseafood.com
```

---

## 🚀 Déploiement rapide (5 étapes)

### Étape 1 : Préparer MongoDB Atlas
1. Créez un compte sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Créez un cluster gratuit
3. Créez un utilisateur de base de données
4. Autorisez l'IP de PlanetHoster (ou 0.0.0.0/0)
5. Copiez votre Connection String

### Étape 2 : Uploader le Frontend
1. Décompressez `frontend_build.zip`
2. Uploadez tout le contenu dans `/staff/public_html/`
3. Vérifiez que `index.html` est bien présent

### Étape 3 : Uploader le Backend
1. Décompressez `backend_api.zip`
2. Uploadez tout dans `/staff/api/`
3. Créez le fichier `.env` avec vos vraies valeurs

### Étape 4 : Configurer l'Application Python
1. Dans cPanel → "Setup Python App"
2. Créez une nouvelle app :
   - **Python version :** 3.11
   - **App root :** `/staff/api`
   - **App URL :** `staff.djibahseafood.com/api`
   - **Startup file :** `passenger_wsgi.py`
3. Installez les dépendances : `pip install -r requirements.txt`

### Étape 5 : Créer le sous-domaine
1. cPanel → "Subdomains"
2. Créez `staff.djibahseafood.com` → `/staff/public_html`
3. Attendez la propagation DNS (quelques minutes)

---

## ✅ Vérifications post-déploiement

### 1. Tester le Frontend
```bash
https://staff.djibahseafood.com
```
➡️ Vous devriez voir la page de connexion avec le logo Djibah

### 2. Tester l'API
```bash
curl https://staff.djibahseafood.com/api/
```
➡️ Réponse attendue : `{"message":"Hello World"}`

### 3. Créer le premier admin
```bash
curl -X POST "https://staff.djibahseafood.com/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@djibahseafood.com","password":"VotreMotDePasseFort123!"}'
```

### 4. Se connecter
- Allez sur `https://staff.djibahseafood.com`
- Email : `admin@djibahseafood.com`
- Mot de passe : celui que vous avez défini

---

## 📊 Fonctionnalités incluses

### Authentification
✅ Connexion sécurisée (JWT)
✅ Gestion des sessions
✅ Protection des routes

### Gestion des employés
✅ Ajouter un employé
✅ Modifier les informations
✅ Supprimer un employé
✅ Upload de photos
✅ Type de profil (Employé/Consultant/Partenaire)
✅ Date de validité du badge
✅ Bateau assigné (optionnel)

### QR Codes
✅ Génération automatique pour chaque employé
✅ Téléchargement depuis le dashboard
✅ Page de vérification publique (sans login)
✅ Badge cliquable dans le tableau

### Design
✅ Thème maritime (bleu océan/turquoise)
✅ Logo Djibah Seafood intégré
✅ Interface responsive (mobile, tablette, desktop)
✅ Badge "Staff vérifié"
✅ Affichage compact optimisé

---

## 🔒 Sécurité - Checklist avant production

- [ ] Changez le mot de passe admin par défaut
- [ ] Générez une clé JWT_SECRET_KEY forte unique
- [ ] Vérifiez CORS_ORIGINS = `https://staff.djibahseafood.com`
- [ ] Configurez Network Access sur MongoDB Atlas
- [ ] Activez SSL/HTTPS (Let's Encrypt via cPanel)
- [ ] Testez tous les flux utilisateur
- [ ] Configurez les backups MongoDB Atlas

---

## 📱 Dépendances Python (requirements.txt)

```
fastapi==0.110.1
uvicorn==0.25.0
motor==3.3.1
bcrypt==4.1.3
pyjwt>=2.10.1
python-jose>=3.3.0
python-multipart>=0.0.9
python-dotenv>=1.0.1
qrcode==8.2
pillow==12.0.0
requests>=2.31.0
```

---

## 🐛 Support et Dépannage

### Documentation complète
Consultez **GUIDE_DEPLOIEMENT_PLANETHOSTER.md** pour :
- Guide détaillé pas à pas
- Configuration MongoDB Atlas
- Résolution des problèmes courants
- Structure des fichiers
- Commandes utiles

### Logs d'erreur
- **Frontend :** cPanel → Metrics → Errors
- **Backend :** `/home/username/logs/passenger.log`
- **Application Python :** cPanel → Setup Python App → View logs

### Problèmes courants

**API ne répond pas (502/503)**
➡️ Vérifiez que l'app Python est démarrée
➡️ Vérifiez le fichier `.env`
➡️ Redémarrez l'application

**Erreur MongoDB**
➡️ Vérifiez votre Connection String
➡️ Vérifiez Network Access (IP autorisée)
➡️ Testez la connexion

**CORS errors**
➡️ Vérifiez `CORS_ORIGINS` dans `.env`
➡️ Nettoyez le cache navigateur

---

## 📞 Contact

Pour toute assistance technique :
- Consultez le guide : `GUIDE_DEPLOIEMENT_PLANETHOSTER.md`
- Logs backend : `/staff/api/` (dans cPanel)
- Support PlanetHoster : https://planethoster.com/support

---

## 🎯 Prochaines étapes

1. ✅ Déployez l'application sur PlanetHoster
2. ✅ Créez votre compte admin
3. ✅ Ajoutez vos premiers employés
4. ✅ Testez les QR codes
5. ✅ Configurez les backups MongoDB
6. ✅ Profitez de votre application !

---

**Version :** 1.0 Production Ready
**Date :** 15 Novembre 2025
**Application :** Staff Djibah Seafood
**URLs :** 
- Frontend: https://staff.djibahseafood.com
- API: https://staff.djibahseafood.com/api

**Prêt pour la production sur PlanetHoster ! 🚀**
