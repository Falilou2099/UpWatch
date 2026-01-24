# 🔍 UpWatch - Système de Monitoring d'URLs Distribué

[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://kubernetes.io/)
[![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js_20-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Prometheus](https://img.shields.io/badge/Prometheus-E6522C?style=for-the-badge&logo=prometheus&logoColor=white)](https://prometheus.io/)
[![Grafana](https://img.shields.io/badge/Grafana-F46800?style=for-the-badge&logo=grafana&logoColor=white)](https://grafana.com/)

> **Plateforme moderne de surveillance de disponibilité (Uptime Monitor) basée sur une architecture de microservices**

## 📋 Table des Matières

- [Vue d'Ensemble](#-vue-densemble)
- [Fonctionnalités](#-fonctionnalités)
- [Architecture](#-architecture)
- [Technologies](#-technologies)
- [Installation](#-installation)
- [Utilisation](#-utilisation)
- [Services](#-services)
- [Documentation](#-documentation)
- [Captures d'Écran](#-captures-décran)
- [Contribution](#-contribution)
- [Licence](#-licence)

## 🎯 Vue d'Ensemble

**UpWatch** est une solution complète de monitoring permettant de superviser jusqu'à **10 URLs personnalisées** (internes ou externes), de collecter des métriques de performance en temps réel et de déclencher des alertes automatiques en cas de défaillance.

### Objectifs du Projet

Ce projet démontre une expertise sur le cycle de vie DevOps et les environnements Cloud-Native :

- ✅ **Conteneurisation Avancée** : Dockerfiles Multi-stage pour optimiser les images
- ✅ **Orchestration & Résilience** : Communication inter-services et réseaux isolés
- ✅ **Observabilité (SRE)** : Stack de monitoring industrielle complète
- ✅ **Logique de Microservices** : Principe de responsabilité unique

## ✨ Fonctionnalités

### 🎨 Dashboard Moderne (Next.js 15)

- **Interface intuitive** avec React 18 et TypeScript
- **Gestion CRUD complète** des monitors
- **Auto-refresh** toutes les 10 secondes
- **Graphiques interactifs** avec Recharts
- **Design responsive** avec Tailwind CSS et shadcn/ui

### 📊 Pages Principales

#### Dashboard (`/`)
- Vue d'ensemble de tous les monitors
- Statistiques en temps réel (total, online, offline, uptime moyen)
- Cards cliquables pour accéder aux détails

#### Vue Détaillée (`/monitors/[id]`)
- Métriques principales (Uptime, Response Time, Check Interval)
- Graphiques temps réel :
  - Response Time (24h) - Graphique en aire
  - Uptime History (30 jours)
- Événements récents et historique

#### Page Alerts (`/alerts`)
- **Détection automatique** des services down
- **Alertes de performance** pour les réponses lentes (>1000ms)
- Métriques d'alertes (Services Down, Slow Response, Acknowledged)
- Filtres et recherche avancée
- Actions : Acknowledge, Dismiss

### 🔔 Système d'Alertes

- **Notifications email** automatiques via SMTP
- **Détection de changement d'état** (UP ↔ DOWN)
- **Formatage HTML** des emails d'alerte
- **Serveur SMTP de test** (Mailhog) pour validation

### 📈 Observabilité Complète

- **Prometheus** : Collecte de métriques en temps réel
- **Grafana** : Dashboards pré-configurés
- **cAdvisor** : Métriques des conteneurs Docker
- **Métriques exposées** : Statut, latence, nombre de checks

## 🏗️ Architecture

### Schéma Global

```
┌─────────────────────────────────────────────────────────────┐
│                      UPWATCH ARCHITECTURE                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐  CRUD URLs   ┌──────────┐                    │
│  │ Frontend │ ◄──────────► │   API    │                    │
│  │(Next.js) │              │ Service  │                    │
│  └──────────┘              └────┬─────┘                    │
│                                  │                          │
│                                  │ Fetch URLs              │
│                                  ▼                          │
│                            ┌──────────┐                    │
│                            │  Probe   │──► URLs à          │
│                            │ Service  │    surveiller      │
│                            └────┬─────┘                    │
│                                 │                           │
│                   ┌─────────────┼─────────────┐            │
│                   │             │             │            │
│              Métriques      Alertes      HTTP Checks       │
│                   │             │             │            │
│                   ▼             ▼             ▼            │
│            ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│            │Prometheus│  │  Alert   │  │  URLs    │       │
│            │          │  │ Service  │  │(externes)│       │
│            └────┬─────┘  └────┬─────┘  └──────────┘       │
│                 │             │                            │
│            Scraping        Email                           │
│                 │             │                            │
│                 ▼             ▼                            │
│            ┌──────────┐  ┌──────────┐                     │
│            │ Grafana  │  │ Mailhog  │                     │
│            │(Dashboard)│  │  (SMTP)  │                     │
│            └──────────┘  └──────────┘                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 8 Microservices Orchestrés

1. **Frontend** (Next.js 15) - Port 8080
2. **API Service** (Node.js) - Port 5000
3. **Probe Service** (Node.js) - Port 3000
4. **Alert Service** (Node.js) - Port 4000
5. **Prometheus** - Port 9090
6. **Grafana** - Port 3001
7. **cAdvisor** - Port 8081
8. **Mailhog** - Port 8025

## 🛠️ Technologies

### Frontend
- **Next.js 15** - Framework React avec App Router
- **React 18** - Bibliothèque UI avec hooks modernes
- **TypeScript** - Typage statique pour la sécurité
- **Tailwind CSS** - Framework CSS utility-first
- **shadcn/ui** - Composants UI réutilisables
- **Recharts** - Graphiques interactifs
- **Lucide React** - Icônes modernes

### Backend
- **Node.js 20** - Runtime JavaScript côté serveur
- **Express** - Framework web minimaliste
- **Axios** - Client HTTP pour les requêtes
- **Nodemailer** - Envoi d'emails SMTP
- **prom-client** - Client Prometheus pour Node.js

### Infrastructure
- **Docker** - Conteneurisation des services
- **Docker Compose** - Orchestration multi-conteneurs
- **Prometheus** - Collecte et stockage de métriques
- **Grafana** - Visualisation de données
- **cAdvisor** - Monitoring des conteneurs
- **Mailhog** - Serveur SMTP de test

## 🚀 Installation

### Prérequis

- **Docker Engine** : Version 24.0 ou supérieure
- **Docker Compose** : Version 2.20 ou supérieure
- **4GB RAM** minimum (8 GB recommandé)
- **10GB** d'espace disque

### Vérification des Prérequis

```bash
# Vérifier Docker
docker --version

# Vérifier Docker Compose
docker compose version

# Vérifier que Docker est en cours d'exécution
docker ps
```

### Installation Rapide

```bash
# Cloner le projet
git clone https://github.com/votre-username/upwatch.git
cd upwatch

# Lancer l'ensemble de l'écosystème
docker compose up -d

# Vérifier l'état des services
docker compose ps
```

### Vérification du Déploiement

Tous les services doivent être en état `Up` et `healthy` :

```
NAME            STATUS          PORTS
frontend        Up (healthy)    0.0.0.0:8080->3000/tcp
api-service     Up (healthy)    0.0.0.0:5000->5000/tcp
probe-service   Up (healthy)    0.0.0.0:3000->3000/tcp
alert-service   Up (healthy)    0.0.0.0:4000->4000/tcp
prometheus      Up (healthy)    0.0.0.0:9090->9090/tcp
grafana         Up (healthy)    0.0.0.0:3001->3000/tcp
cadvisor        Up              0.0.0.0:8081->8080/tcp
mailhog         Up (healthy)    0.0.0.0:8025->8025/tcp
```

## 📖 Utilisation

### Accès aux Services

| Service | URL | Description | Credentials |
|---------|-----|-------------|-------------|
| **Frontend Dashboard** | http://localhost:8080 | Interface web principale | - |
| **API Service** | http://localhost:5000 | API REST de gestion | - |
| **Probe Service** | http://localhost:3000 | API de monitoring | - |
| **Alert Service** | http://localhost:4000 | Service d'alertes | - |
| **Prometheus** | http://localhost:9090 | Collecteur de métriques | - |
| **Grafana** | http://localhost:3001 | Dashboards | admin/admin |
| **cAdvisor** | http://localhost:8081 | Métriques conteneurs | - |
| **Mailhog** | http://localhost:8025 | Interface email | - |

### Guide de Démarrage Rapide

1. **Accéder au Dashboard** : http://localhost:8080

2. **Ajouter un Monitor** :
   - Cliquer sur "Add Monitor"
   - Remplir le formulaire (Nom, URL)
   - Activer la surveillance
   - Enregistrer

3. **Visualiser les Métriques** :
   - Cliquer sur un monitor pour voir les détails
   - Consulter les graphiques temps réel
   - Vérifier l'historique des événements

4. **Gérer les Alertes** :
   - Accéder à la page Alerts (`/alerts`)
   - Consulter les services down
   - Acknowledge ou Dismiss les alertes

5. **Dashboards Grafana** :
   - Accéder à http://localhost:3001
   - Login : `admin` / `admin`
   - Naviguer vers "Uptime Monitoring Dashboard"

6. **Vérifier les Emails** :
   - Accéder à http://localhost:8025
   - Consulter les emails d'alerte interceptés

## 🔧 Services

### Frontend (Next.js 15)

**Port** : 8080 (externe) / 3000 (interne)

**Fonctionnalités** :
- Dashboard principal avec vue d'ensemble
- Gestion CRUD des monitors
- Vue détaillée par monitor avec graphiques
- Page Alerts avec détection automatique
- Auto-refresh toutes les 10 secondes

**Stack** :
- Next.js 15 (App Router)
- React 18 + TypeScript
- Tailwind CSS + shadcn/ui
- Recharts pour les graphiques

### API Service (Node.js)

**Port** : 5000

**Endpoints** :
- `GET /api/monitors` - Liste tous les monitors
- `POST /api/monitors` - Crée un nouveau monitor
- `PUT /api/monitors/:id` - Met à jour un monitor
- `DELETE /api/monitors/:id` - Supprime un monitor

**Validation** :
- Maximum 10 URLs
- Format URL valide (HTTP/HTTPS)
- Sanitization des entrées

### Probe Service (Node.js)

**Port** : 3000

**Fonctionnalités** :
- Pings HTTP asynchrones (toutes les 30s)
- Mesure du temps de réponse
- Détection de changement d'état
- Exposition de métriques Prometheus

**Métriques Exposées** :
- `uptime_check_status` : Statut (1=UP, 0=DOWN)
- `uptime_check_duration_ms` : Latence en ms
- `uptime_check_total` : Nombre de checks

### Alert Service (Node.js)

**Port** : 4000

**Fonctionnalités** :
- Réception des alertes via API REST
- Formatage HTML des emails
- Envoi via SMTP (Nodemailer)
- Statistiques des alertes

### Prometheus

**Port** : 9090

**Configuration** :
- Scrape interval : 15 secondes
- Rétention : 30 jours
- Targets : probe-service, cadvisor

### Grafana

**Port** : 3001

**Configuration** :
- Credentials : admin/admin
- Datasource Prometheus : Provisionné automatiquement
- Dashboards : Pré-configurés

### cAdvisor

**Port** : 8081

**Métriques** :
- CPU, mémoire, réseau, I/O disque
- Par conteneur et agrégées

### Mailhog

**Ports** : 1025 (SMTP) / 8025 (Web UI)

**Fonctionnalités** :
- Interception des emails
- Interface web de consultation
- Pas d'envoi réel (environnement isolé)

## 📚 Documentation

### Structure du Projet

```
B3_IN_Docker_Projet/
├── frontend/               # Dashboard Next.js
│   ├── app/
│   │   ├── (dashboard)/   # Pages du dashboard
│   │   │   ├── page.tsx   # Dashboard principal
│   │   │   ├── monitors/  # Gestion des monitors
│   │   │   │   └── [id]/  # Vue détaillée
│   │   │   └── alerts/    # Page des alertes
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/        # Composants React
│   ├── lib/              # Utilitaires TypeScript
│   ├── Dockerfile
│   └── package.json
├── api-service/           # API REST
│   ├── src/index.js
│   ├── data/urls.json
│   ├── Dockerfile
│   └── package.json
├── probe-service/         # Monitoring
│   ├── src/index.js
│   ├── Dockerfile
│   └── package.json
├── alert-service/         # Alertes
│   ├── src/index.js
│   ├── Dockerfile
│   └── package.json
├── prometheus/
│   ├── prometheus.yml
│   └── alerts.yml
├── grafana/
│   └── provisioning/
├── docker-compose.yml     # Orchestration
└── DOCUMENTATION.tex      # Documentation LaTeX
```

### Commandes Utiles

```bash
# Démarrage
docker compose up -d

# Arrêt
docker compose down

# Logs
docker compose logs -f

# Logs d'un service spécifique
docker compose logs -f frontend

# Rebuild après modification
docker compose up -d --build

# Rebuild d'un service spécifique
docker compose build --no-cache frontend
docker compose up -d frontend

# Statistiques des conteneurs
docker stats

# Nettoyage complet
docker compose down -v --rmi all
```

### Tests

```bash
# Test du Probe Service
curl http://localhost:3000/health
curl http://localhost:3000/metrics

# Test de l'API Service
curl http://localhost:5000/api/monitors

# Test du Alert Service
curl http://localhost:4000/health
curl http://localhost:4000/stats
```

## 🖼️ Captures d'Écran

### Dashboard Principal
![Dashboard](docs/screenshots/dashboard.png)

### Vue Détaillée d'un Monitor
![Monitor Details](docs/screenshots/monitor-details.png)

### Page Alerts
![Alerts](docs/screenshots/alerts.png)

### Dashboard Grafana
![Grafana](docs/screenshots/grafana.png)

## 🔐 Sécurité

### Mesures Implémentées

- ✅ **Réseau isolé** : Tous les services sur un réseau bridge privé
- ✅ **Utilisateurs non-privilégiés** : Aucun conteneur en root
- ✅ **Multi-stage builds** : Réduction de la surface d'attaque
- ✅ **Images minimales** : Alpine Linux pour réduire les vulnérabilités
- ✅ **Health checks** : Surveillance de l'état de santé
- ✅ **Restart policies** : Redémarrage automatique en cas de crash
- ✅ **Validation des entrées** : Sanitization côté API
- ✅ **CORS configuré** : Sécurité des requêtes cross-origin

## 🚀 Évolutions Possibles

- [ ] Authentification utilisateur (OAuth)
- [ ] Mode clair/sombre switchable
- [ ] Export des données en CSV/JSON
- [ ] Notifications push navigateur
- [ ] Alertes Slack/Discord
- [ ] Groupes de monitors
- [ ] Historique détaillé des pannes
- [ ] Tests automatisés (E2E avec Playwright)
- [ ] CI/CD avec GitHub Actions
- [ ] Déploiement Kubernetes avec Helm Charts

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👥 Auteur

**Falilou** - Projet Pédagogique B3 IN Docker

## 🙏 Remerciements

- Spring Boot pour l'inspiration de l'architecture microservices
- La communauté Docker pour les bonnes pratiques
- Next.js et React pour le framework frontend moderne
- Prometheus et Grafana pour l'observabilité

---

<div align="center">

**⭐ Si ce projet vous a été utile, n'hésitez pas à lui donner une étoile ! ⭐**

Made with ❤️ by Falilou

</div>
