# 📘 Guide d'utilisation - Staff Djibah Seafood

## 🌊 Application de gestion des employés

Application web moderne pour la gestion du personnel de Djibah Seafood Company SARL.

---

## 🔗 Accès à l'application

**URL de l'application :** https://djibah-hr-system.preview.emergentagent.com

---

## 🔐 Connexion administrateur

### Identifiants par défaut :
- **Email :** admin@djibahseafood.com
- **Mot de passe :** admin123

⚠️ **Important :** Changez ces identifiants après la première connexion pour des raisons de sécurité.

---

## 📋 Fonctionnalités principales

### 1. **Dashboard (Tableau de bord)**
- Vue d'ensemble du nombre total d'employés
- Liste complète des employés avec :
  - Photo
  - Numéro de badge (DJIBAH001, DJIBAH002, etc.)
  - Nom complet
  - Poste
  - Bateau assigné
  - QR Code téléchargeable
  - Actions (Modifier/Supprimer)

### 2. **Ajouter un employé**
1. Cliquez sur le bouton "Ajouter un employé" dans le dashboard
2. Remplissez le formulaire :
   - **Photo** : Upload d'une photo (JPG, PNG, max 5MB) - Optionnel
   - **Prénom** : Prénom de l'employé - Requis
   - **Nom** : Nom de famille - Requis
   - **Poste** : Fonction (Ex: Capitaine, Marin, Technicien) - Requis
   - **Bateau** : Nom du bateau assigné - Optionnel
3. Cliquez sur "Ajouter l'employé"

**Automatique :**
- Le numéro de badge est généré automatiquement (DJIBAH001, DJIBAH002, etc.)
- Un QR Code unique est créé pour chaque employé

### 3. **Modifier un employé**
1. Cliquez sur l'icône "Modifier" (crayon) dans la ligne de l'employé
2. Modifiez les informations souhaitées
3. Uploadez une nouvelle photo si nécessaire
4. Cliquez sur "Enregistrer les modifications"

### 4. **Supprimer un employé**
1. Cliquez sur l'icône "Supprimer" (poubelle) dans la ligne de l'employé
2. Confirmez la suppression dans la boîte de dialogue
3. L'employé, sa photo et son QR Code sont supprimés définitivement

### 5. **Télécharger le QR Code**
1. Dans le dashboard, cliquez sur l'icône QR Code dans la colonne "QR Code"
2. Le QR Code est téléchargé automatiquement au format PNG
3. Utilisez ce QR Code pour l'identification de l'employé

### 6. **Vérification employé (via QR Code)**
- **URL publique** (sans authentification) : `/verify/DJIBAH001`
- Scannez le QR Code avec un smartphone ou une tablette
- La page affiche automatiquement :
  - Logo Djibah Seafood
  - Badge de vérification
  - Photo de l'employé
  - Numéro de badge
  - Nom complet
  - Fonction
  - Bateau assigné
  - Date d'embauche

### 7. **Déconnexion**
- Cliquez sur le bouton "Déconnexion" en haut à droite du dashboard

---

## 🎨 Design

L'application utilise un **thème maritime** moderne avec :
- Couleurs bleu océan (#0077be, #00a8e8)
- Couleurs turquoise (#40e0d0)
- Logo Djibah Seafood (crabe bleu/turquoise)
- Interface responsive (mobile, tablette, desktop)
- Animations fluides et modernes

---

## 🔧 Technologies utilisées

- **Frontend :** React + Tailwind CSS + Shadcn UI
- **Backend :** FastAPI (Python)
- **Base de données :** MongoDB
- **Authentification :** JWT (JSON Web Tokens)
- **QR Codes :** Bibliothèque Python QRCode

---

## 📱 Utilisation des QR Codes

### Comment scanner un QR Code :
1. Ouvrez l'application appareil photo de votre smartphone
2. Pointez vers le QR Code
3. Cliquez sur la notification qui apparaît
4. La page de vérification s'ouvre automatiquement dans votre navigateur

### Cas d'usage :
- Vérification d'identité à l'embarquement
- Contrôle d'accès aux zones sécurisées
- Identification rapide du personnel
- Audit et suivi des employés

---

## ⚙️ Administration

### Créer un nouveau compte administrateur :
```bash
# Via API (POST /api/auth/register)
{
  "email": "nouvel.admin@djibahseafood.com",
  "password": "mot_de_passe_securise"
}
```

### Numérotation automatique des badges :
- Premier employé : **DJIBAH001**
- Deuxième employé : **DJIBAH002**
- etc.

Les numéros sont auto-incrémentés et ne se répètent jamais.

---

## 🐛 Support

En cas de problème :
1. Vérifiez votre connexion Internet
2. Videz le cache de votre navigateur
3. Essayez de vous reconnecter
4. Contactez votre administrateur système

---

## 🔒 Sécurité

- ✅ Authentification JWT sécurisée
- ✅ Mots de passe hashés avec bcrypt
- ✅ Tokens d'accès avec expiration (24 heures)
- ✅ Routes protégées (sauf page de vérification publique)
- ✅ Validation des données côté serveur

---

## 📊 Statistiques

- Affichage du nombre total d'employés
- Tri et organisation des employés
- Horodatage automatique des créations

---

**Développé pour Djibah Seafood Company SARL**

*Version 1.0 - 2025*
