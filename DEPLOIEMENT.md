# 🧫 ParasitoQuiz — Guide de Déploiement Complet

## ✅ Résumé des services GRATUITS utilisés

| Service | Usage | Coût |
|---------|-------|------|
| **Vercel** | Hébergement Next.js | Gratuit (Hobby) |
| **Supabase** | Base de données + Auth | Gratuit (500 MB) |
| **Anthropic Claude Haiku** | Génération de questions IA | Gratuit ($5 crédits offerts) |
| **PubMed NCBI** | Articles scientifiques | Totalement gratuit |
| **WHO API** | Données épidémiologiques | Totalement gratuit |
| **Google OAuth** | Connexion utilisateur | Gratuit |

---

## ÉTAPE 1 — Installation locale

### Prérequis
- Node.js 18+ : https://nodejs.org/
- Git : https://git-scm.com/

```bash
# Cloner / décompresser le projet
cd parasito-quiz

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.local.example .env.local
```

---

## ÉTAPE 2 — Anthropic API (Claude) — $5 crédits GRATUITS

1. Allez sur https://console.anthropic.com/
2. Créez un compte (email requis)
3. Allez dans **Settings > API Keys**
4. Cliquez **Create Key** → copiez la clé
5. Collez dans `.env.local` :
   ```
   ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxx
   ```

> ℹ️ Anthropic offre $5 de crédits gratuits à l'inscription.
> Claude Haiku coûte ~$0.00025 par question = **20 000 questions** avec $5

---

## ÉTAPE 3 — Supabase (Base de données gratuite)

1. Allez sur https://supabase.com/dashboard
2. Cliquez **New Project** (gratuit)
3. Choisissez un nom, mot de passe DB, région : **West EU** (Europe proche)
4. Attendez ~2 minutes que le projet se crée

### Récupérer les clés :
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role** → `SUPABASE_SERVICE_ROLE_KEY`

Dans Settings > API > Project API keys

### Créer les tables :
1. Allez dans **SQL Editor** dans Supabase
2. Copiez tout le contenu du fichier `supabase-schema.sql`
3. Collez et cliquez **Run**

---

## ÉTAPE 4 — Google OAuth (Gratuit)

1. Allez sur https://console.cloud.google.com/
2. Créez un projet (ou utilisez un existant)
3. Cherchez **"OAuth 2.0"** dans la barre de recherche
4. Allez dans **APIs & Services > Credentials**
5. Cliquez **Create Credentials > OAuth 2.0 Client IDs**
6. Type : **Web application**
7. Authorized redirect URIs :
   - `http://localhost:3000/api/auth/callback/google` (dev)
   - `https://votre-app.vercel.app/api/auth/callback/google` (prod)
8. Copiez Client ID et Client Secret dans `.env.local`

---

## ÉTAPE 5 — Variables d'environnement complètes

Éditez `.env.local` :

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxx

NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxxxx

NEXTAUTH_SECRET=parasitoquiz-secret-tres-long-2024
NEXTAUTH_URL=http://localhost:3000

GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxx
```

---

## ÉTAPE 6 — Test en local

```bash
npm run dev
```

Ouvrez http://localhost:3000

---

## ÉTAPE 7 — Déploiement Vercel (Gratuit)

### Option A — Via interface web (recommandé)

1. Allez sur https://vercel.com/new
2. Connectez-vous avec GitHub
3. Importez votre repository (ou uploadez le dossier)
4. Dans **Environment Variables**, ajoutez TOUTES les variables de `.env.local`
   - Changez `NEXTAUTH_URL` → `https://votre-app.vercel.app`
5. Cliquez **Deploy**

### Option B — Via CLI

```bash
npm install -g vercel
vercel login
vercel
# Suivez les instructions
vercel env pull  # récupère les vars d'env
```

### Après déploiement :
- Mettez à jour Google OAuth avec l'URL Vercel
- Mettez à jour `NEXTAUTH_URL` dans les variables Vercel

---

## ÉTAPE 8 — Sans compte (mode hors ligne)

Si vous n'avez pas accès aux APIs, l'application fonctionne en mode fallback :
- **100+ questions** pré-enregistrées en base locale
- Les 3 niveaux sont disponibles
- Pas de sauvegarde de scores (sans Supabase)
- Démarrez simplement avec : `npm run dev`

---

## 🆘 Problèmes fréquents

### "Module not found"
```bash
rm -rf node_modules
npm install
```

### "API key invalid"
Vérifiez que `.env.local` (pas `.env`) existe et contient les bonnes clés.

### "Database error"
Vérifiez que vous avez bien exécuté le fichier `supabase-schema.sql` dans Supabase.

### Questions en anglais
L'API Claude génère parfois en anglais. Le système bascule automatiquement sur la base locale française.

---

## 📊 Architecture des données

```
Questions générées
   ↓
Claude Haiku API → Parser JSON → Validation → Affichage Quiz
   ↑
PubMed API (contexte) + Base locale (fallback)
```

---

## 📞 Contact / Support

Ce projet a été développé pour la préparation au concours
**IAS / Analyses Biomédicales - DDS Collines, Bénin (2026)**

Bonne chance pour l'examen ! 🧪
