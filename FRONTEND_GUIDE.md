# 🎨 Guide du Frontend - Gestion des URLs

## 📋 Vue d'Ensemble

Le nouveau système remplace l'application témoin Java par une interface web interactive permettant de gérer jusqu'à **10 URLs** à surveiller en temps réel.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    NOUVELLE ARCHITECTURE                 │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Frontend (Nginx)  ──────► API Service (Node.js)       │
│  http://localhost:8080     http://localhost:5000        │
│         │                           │                    │
│         │                           │                    │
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

### 1. Dashboard Principal

- **10 cards** affichées en grille
- Chaque card représente un slot d'URL (utilisé ou vide)
- Statistiques en temps réel :
  - Total d'URLs configurées
  - URLs actives
  - Slots disponibles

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

### 3. Détails d'une URL

Cliquer sur une card pour voir :
- **Statut actuel** : UP ✅ / DOWN ❌ / N/A ❓
- **URL complète**
- **État de surveillance** : Active ou en pause
- **Date de création**
- **Date de dernière modification**

### 4. Indicateurs de Statut

Chaque card affiche un badge de statut :
- 🟢 **UP** (vert) : L'URL répond correctement
- 🔴 **DOWN** (rouge) : L'URL est inaccessible
- ⚪ **N/A** (gris) : Pas encore vérifié

## 🔄 Rafraîchissement Automatique

Le dashboard se met à jour automatiquement toutes les **10 secondes** :
- Statut des URLs
- Statistiques
- Métriques de surveillance

## 📊 API Backend

### Endpoints Disponibles

#### GET `/api/urls`
Récupère toutes les URLs configurées

```bash
curl http://localhost:5000/api/urls
```

#### POST `/api/urls`
Crée une nouvelle URL

```bash
curl -X POST http://localhost:5000/api/urls \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Google",
    "url": "https://www.google.com",
    "active": true
  }'
```

#### PUT `/api/urls/:id`
Met à jour une URL existante

```bash
curl -X PUT http://localhost:5000/api/urls/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Google FR",
    "active": false
  }'
```

#### DELETE `/api/urls/:id`
Supprime une URL

```bash
curl -X DELETE http://localhost:5000/api/urls/1
```

#### GET `/api/stats`
Récupère les statistiques

```bash
curl http://localhost:5000/api/stats
```

## 💾 Persistance des Données

Les URLs sont stockées dans un fichier JSON :
```
api-service/data/urls.json
```

Ce fichier est persisté via un volume Docker, donc les données survivent aux redémarrages.

## 🎨 Design

- **Interface moderne** avec dégradé violet
- **Cards interactives** avec effets hover
- **Responsive** : fonctionne sur mobile et desktop
- **Animations fluides** pour une meilleure UX
- **Modals élégantes** pour les formulaires

## 🔧 Configuration

### Modifier les URLs par défaut

Éditer `api-service/src/index.js` :

```javascript
const defaultData = {
  urls: [
    { id: 1, name: 'Mon Site', url: 'https://monsite.com', active: true, createdAt: new Date().toISOString() }
  ]
};
```

### Changer l'intervalle de rafraîchissement

Éditer `frontend/app.js` :

```javascript
// Rafraîchir toutes les 10 secondes (10000 ms)
setInterval(() => {
    loadUrls();
    loadStats();
    loadProbeStatus();
}, 10000); // Modifier cette valeur
```

### Modifier la limite d'URLs

Éditer `api-service/src/index.js` :

```javascript
// Vérifier la limite de 10 URLs
if (data.urls.length >= 10) { // Changer 10 par la nouvelle limite
  return res.status(400).json({ error: 'Limite de 10 URLs atteinte' });
}
```

## 🐛 Dépannage

### Le dashboard ne charge pas
```bash
# Vérifier que le frontend est démarré
docker compose ps frontend

# Voir les logs
docker compose logs frontend
```

### Les URLs ne s'affichent pas
```bash
# Vérifier l'API service
docker compose logs api-service

# Tester l'API manuellement
curl http://localhost:5000/api/urls
```

### Le statut reste "N/A"
```bash
# Vérifier le probe service
docker compose logs probe-service

# Vérifier qu'il récupère les URLs
curl http://localhost:3000/targets
```

## 🎯 Exemples d'Utilisation

### Surveiller des services internes
```json
{
  "name": "API Interne",
  "url": "http://mon-api:3000/health",
  "active": true
}
```

### Surveiller des sites publics
```json
{
  "name": "Site Production",
  "url": "https://www.monsite.com",
  "active": true
}
```

### Surveiller des APIs externes
```json
{
  "name": "API GitHub",
  "url": "https://api.github.com/status",
  "active": true
}
```

## 📱 Raccourcis Clavier

- **Échap** : Fermer les modals
- **Clic sur card vide** : Ajouter une URL
- **Clic sur card remplie** : Voir les détails

## 🔐 Sécurité

- Validation des URLs côté backend
- Limite de 10 URLs maximum
- Sanitization des entrées utilisateur
- CORS configuré pour l'API

## 📈 Prochaines Améliorations

- [ ] Historique des pannes par URL
- [ ] Graphiques de latence
- [ ] Export des données en CSV
- [ ] Notifications push
- [ ] Authentification utilisateur
- [ ] Groupes d'URLs
- [ ] Alertes personnalisées par URL

---

**Besoin d'aide ?** Consultez `README.md` ou `TROUBLESHOOTING.md`
