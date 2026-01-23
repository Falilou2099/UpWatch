# 🎨 Guide du Frontend - Dashboard Next.js

> **Version** : Next.js 15 + React 18 + TypeScript  
> **Port** : 8080 (externe) / 3000 (interne)  
> **Build** : Docker multi-stage avec Node.js 20

## 📋 Vue d'Ensemble

Dashboard moderne développé avec **Next.js 15**, **React 18**, **TypeScript** et **Tailwind CSS**. Interface complète de monitoring permettant de gérer jusqu'à **10 URLs** à surveiller en temps réel avec visualisation avancée des métriques.

## 🏗️ Architecture Technique

### Stack Technologique
- **Framework** : Next.js 15 (App Router)
- **UI** : React 18 + TypeScript
- **Styling** : Tailwind CSS + shadcn/ui
- **Charts** : Recharts
- **Icons** : Lucide React
- **Build** : Docker multi-stage avec Node.js 20

### Structure des Pages
```
frontend/app/(dashboard)/
├── page.tsx              # Dashboard principal (liste des monitors)
├── monitors/
│   ├── page.tsx         # Page de gestion des monitors
│   └── [id]/
│       └── page.tsx     # Vue détaillée d'un monitor
└── alerts/
    └── page.tsx         # Page des alertes en temps réel
```

### Flux de Données
```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND ARCHITECTURE                 │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Frontend (Next.js)  ──────► API Service (Node.js)     │
│  http://localhost:8080      http://localhost:5000       │
│         │                           │                    │
│         │ Fetch monitors            │                    │
│         │ Fetch status              │                    │
│         └──────► Probe Service ◄────┘                   │
│                  http://localhost:3000                   │
│                           │                              │
│                           ▼                              │
│                    URLs surveillées                      │
│                    (définies par l'user)                 │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

## 🚀 Accès au Dashboard

Une fois le système démarré :

**URL principale** : http://localhost:8080

## ✨ Fonctionnalités

### 1. Dashboard Principal (`/`)

- **Vue d'ensemble** des monitors configurés
- **Cards cliquables** pour accéder aux détails
- **Statistiques en temps réel** :
  - Total de monitors
  - Services online/offline
  - Uptime moyen
- **Actions rapides** : Ajouter, éditer, supprimer des monitors
- **Auto-refresh** toutes les 10 secondes

### 2. Gestion des URLs

#### ➕ Ajouter une URL
1. Cliquer sur "➕ Ajouter une URL" ou sur une card vide
2. Remplir le formulaire :
   - **Nom** : Nom descriptif (ex: "Mon Site Web")
   - **URL** : URL complète (ex: https://example.com)
   - **Activer** : Cocher pour démarrer la surveillance
3. Cliquer sur "Enregistrer"

#### ✏️ Modifier une URL
1. Cliquer sur le bouton "✏️ Éditer" d'une card
2. Modifier les informations
3. Enregistrer les changements

#### ⏸️ Activer/Désactiver
- Cliquer sur le bouton "⏸️" ou "▶️" pour mettre en pause/reprendre la surveillance

#### 🗑️ Supprimer une URL
- Cliquer sur le bouton "🗑️" et confirmer la suppression

### 3. Vue Détaillée d'un Monitor (`/monitors/[id]`)

Page dédiée pour chaque monitor avec :
- **Métriques principales** :
  - Uptime (pourcentage)
  - Response Time (millisecondes)
  - Check Interval
  - Date de création
- **Graphiques temps réel** :
  - Response Time (24h) - Graphique en aire
  - Uptime History (30 jours) - Visualisation de disponibilité
- **Événements récents** : Historique des checks et alertes
- **Actions** : Visiter le site, retour à la liste
- **Auto-refresh** toutes les 10 secondes

### 4. Page Alerts (`/alerts`)

Système d'alertes intelligent :
- **Détection automatique** des services down
- **Alertes de performance** pour les réponses lentes (>1000ms)
- **Métriques d'alertes** :
  - Services Down
  - Slow Response
  - Unacknowledged
  - Acknowledged
- **Détails complets** :
  - Nom du monitor (cliquable)
  - Type d'alerte (Down / Slow Response)
  - Message descriptif
  - URL complète (cliquable)
  - Temps écoulé
- **Actions** : Acknowledge, Dismiss
- **Filtres** : Par type d'alerte
- **Recherche** : Par nom, message ou URL
- **Auto-refresh** toutes les 10 secondes

### 5. Indicateurs de Statut

Chaque monitor affiche un badge de statut :
- 🟢 **ONLINE** (vert) : L'URL répond correctement
- 🔴 **OFFLINE** (rouge) : L'URL est inaccessible
- 🟡 **PAUSED** (jaune) : Surveillance en pause

## 🔄 Rafraîchissement Automatique

Toutes les pages se mettent à jour automatiquement toutes les **10 secondes** :
- Statut des monitors
- Métriques de performance
- Alertes actives
- Graphiques temps réel

## 🎨 Design System

### Composants UI (shadcn/ui)
- **Cards** : Conteneurs pour les monitors
- **Badges** : Indicateurs de statut
- **Buttons** : Actions utilisateur
- **Dialogs** : Modals pour formulaires
- **Select** : Dropdowns de filtrage
- **Input** : Champs de saisie
- **Switch** : Toggle pour préférences

### Thème
- **Mode sombre** par défaut
- **Palette de couleurs** :
  - Success : #22c55e (vert)
  - Destructive : #ef4444 (rouge)
  - Warning : #eab308 (jaune)
  - Info : #3b82f6 (bleu)
  - Primary : #8b5cf6 (violet)
- **Typographie** : Inter (système de polices moderne)

## 📊 Intégration API

### API Service (Port 5000)

#### GET `/api/monitors`
Récupère tous les monitors avec leur statut

```typescript
interface Monitor {
  id: string
  name: string
  url: string
  status: 'online' | 'offline' | 'paused'
  responseTime: number
  uptime: number
  lastCheck: Date
  checkInterval: number
  createdAt: Date
}
```

#### POST `/api/monitors`
Crée un nouveau monitor

#### PUT `/api/monitors/:id`
Met à jour un monitor existant

#### DELETE `/api/monitors/:id`
Supprime un monitor

### Probe Service (Port 3000)

#### GET `/targets`
Récupère l'état des cibles surveillées

#### GET `/metrics`
Expose les métriques Prometheus

## 💾 Persistance des Données

Les monitors sont stockés dans :
```
api-service/data/urls.json
```

Persisté via volume Docker pour survivre aux redémarrages.

## 🚀 Build et Déploiement

### Dockerfile Multi-stage

```dockerfile
# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: Runner
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

### Configuration Next.js

```javascript
// next.config.mjs
export default {
  output: 'standalone',
  reactStrictMode: true,
  experimental: {
    optimizeCss: true,
  },
}
```

## 🔧 Configuration et Personnalisation

### Modifier l'intervalle de rafraîchissement

Dans les composants pages, modifier le `useEffect` :

```typescript
useEffect(() => {
  loadData()
  const interval = setInterval(loadData, 10000) // 10 secondes
  return () => clearInterval(interval)
}, [])
```

### Personnaliser les couleurs

Éditer `frontend/app/globals.css` :

```css
:root {
  --success: 142 71% 45%;      /* Vert */
  --destructive: 0 84% 60%;    /* Rouge */
  --warning: 48 96% 53%;       /* Jaune */
  --primary: 262 83% 58%;      /* Violet */
}
```

### Ajouter de nouveaux composants

```bash
# Utiliser shadcn/ui CLI
npx shadcn-ui@latest add [component-name]
```

## 🐛 Dépannage

### Le dashboard ne charge pas
```bash
# Vérifier le conteneur
docker compose ps frontend

# Voir les logs de build
docker compose logs frontend

# Rebuild si nécessaire
docker compose build --no-cache frontend
```

### Erreurs TypeScript
```bash
# Les erreurs TypeScript dans l'IDE sont normales
# si les dépendances ne sont pas installées localement

# Installer les dépendances (optionnel)
cd frontend
npm install
```

### Les données ne se chargent pas
```bash
# Vérifier l'API service
docker compose logs api-service

# Tester l'API
curl http://localhost:5000/api/monitors

# Vérifier le probe service
curl http://localhost:3000/targets
```

### Page blanche ou erreur 500
```bash
# Vérifier les logs Next.js
docker compose logs -f frontend

# Vérifier la configuration
cat frontend/next.config.mjs
```

## 🎯 Navigation

### Routes Disponibles

- `/` - Dashboard principal (liste des monitors)
- `/monitors` - Page de gestion des monitors
- `/monitors/[id]` - Vue détaillée d'un monitor
- `/alerts` - Page des alertes en temps réel

### Interactions

- **Clic sur card** → Vue détaillée du monitor
- **Bouton "Add Monitor"** → Modal d'ajout
- **Bouton "Edit"** → Modal d'édition
- **Bouton "Delete"** → Confirmation de suppression
- **Lien dans alerte** → Navigation vers le monitor concerné

## 🔐 Sécurité

- **Validation TypeScript** : Types stricts pour toutes les données
- **Sanitization** : Entrées utilisateur nettoyées
- **CORS** : Configuré pour l'API backend
- **CSP** : Content Security Policy activée
- **No inline scripts** : Pas de scripts inline dangereux

## 📈 Fonctionnalités Implémentées

- ✅ Dashboard moderne avec Next.js 15
- ✅ Gestion CRUD complète des monitors
- ✅ Vue détaillée par monitor avec graphiques
- ✅ Page Alerts avec détection automatique
- ✅ Auto-refresh temps réel (10s)
- ✅ Design responsive et moderne
- ✅ TypeScript pour la sécurité des types
- ✅ Composants réutilisables (shadcn/ui)
- ✅ Graphiques interactifs (Recharts)
- ✅ Navigation fluide entre les pages

## 🚀 Évolutions Possibles

- [ ] Authentification utilisateur (OAuth)
- [ ] Mode clair/sombre switchable
- [ ] Export des données en CSV/JSON
- [ ] Notifications push navigateur
- [ ] Groupes de monitors
- [ ] Alertes personnalisées par monitor
- [ ] Historique détaillé des pannes
- [ ] Comparaison de performance entre monitors

---

**Documentation complète** : `README.md` | `ARCHITECTURE.md` | `TROUBLESHOOTING.md`
