# 🔍 UpWatch - Système de Monitoring d'URLs

## 🎯 Présentation du Projet

**UpWatch** est une plateforme moderne de surveillance de disponibilité (Uptime Monitor) basée sur une architecture de microservices. Le système permet de superviser jusqu'à **10 URLs personnalisées** (internes ou externes), de collecter des métriques de performance en temps réel et de déclencher des alertes automatiques en cas de défaillance.

## 🎓 Objectifs Pédagogiques (Maîtrise Technologique)

L'enjeu de ce projet est de démontrer une expertise sur le cycle de vie DevOps et les environnements Cloud-Native. Le barème privilégie les compétences suivantes :

- **Conteneurisation Avancée** : Mise en œuvre de Dockerfiles Multi-stage pour minimiser la surface d'attaque et optimiser le poids des images.
- **Orchestration & Résilience** : Gestion de la communication inter-services, des réseaux isolés et de la persistance via Docker Compose et Kubernetes (K8s).
- **Observabilité (SRE)** : Déploiement d'une stack de monitoring industrielle (Prometheus, Grafana, cAdvisor) pour l'analyse en temps réel.
- **Logique de Microservices** : Découpage fonctionnel respectant le principe de responsabilité unique (Single Responsibility Principle).

## 🏗️ Architecture du Système

L'écosystème est composé de **7 microservices interdépendants** :

### 1. 🌐 Frontend (Nginx + Vanilla JS)
Interface web moderne permettant de gérer jusqu'à 10 URLs à surveiller. Design épuré avec gestion CRUD complète.

### 2. 🔌 API Service (Node.js/Express)
Service REST gérant la persistance des URLs configurées. Validation et limite de 10 URLs maximum.

### 3. 🔍 Probe Service (Node.js/Express)
Cœur du système, effectue des pings asynchrones vers les URLs configurées et expose des métriques Prometheus (statut, latence).

### 4. 🚨 Alert Service (Node.js)
Service réactif recevant les notifications du probe et orchestrant l'envoi d'emails d'alerte en cas de changement d'état.

### 5. 📈 Prometheus
Collecteur de métriques centralisant les données de performance de tous les services.

### 6. 📊 Grafana
Interface de visualisation pour le pilotage et l'analyse de l'Uptime avec dashboards pré-configurés.

### 7. 📧 Mailhog
Serveur SMTP de test interceptant les emails pour valider la chaîne d'alerte en environnement isolé.

## 🔄 Flux de Communication

```
┌─────────────────────────────────────────────────────────────┐
│                      UPWATCH ARCHITECTURE                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐  CRUD URLs   ┌──────────┐                    │
│  │ Frontend │ ◄──────────► │   API    │                    │
│  │  (Web)   │              │ Service  │                    │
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

## 🔧 Points Techniques Majeurs

### Communication Inter-services
Utilisation du DNS interne de Docker pour permettre aux services de dialoguer par nom (ex: `http://alert-service:4000/alert`).

### Observabilité "Blackbox"
Capacité du système à monitorer aussi bien des services locaux que des plateformes web mondiales (Google, GitHub), permettant une comparaison de latence entre réseau local et internet.

### Sécurité et Isolation
- Utilisation de réseaux bridge privés
- Comptes utilisateurs non-privilégiés à l'intérieur des conteneurs
- Images multi-stage pour réduire la surface d'attaque

### Infrastructure as Code
Toute la configuration (Monitoring, Alertes, Réseaux) est automatisée et reproductible via un seul fichier de déploiement.

## 🚀 Démarrage Rapide

### Prérequis
- Docker Engine 24.0+
- Docker Compose 2.20+
- 4GB RAM minimum

### Installation

```bash
# Cloner le projet
git clone <votre-repo>
cd B3_IN_Docker_02

# Lancer l'ensemble de l'écosystème
docker-compose up -d

# Vérifier l'état des services
docker-compose ps
```

### Accès aux Services

| Service | URL | Description |
|---------|-----|-------------|
| **Sonde** | http://localhost:3000 | API de monitoring |
| **Application Cible** | http://localhost:8080 | Service Java surveillé |
| **Prometheus** | http://localhost:9090 | Collecteur de métriques |
| **Grafana** | http://localhost:3001 | Dashboard (admin/admin) |
| **Mailhog** | http://localhost:8025 | Interface email |

## 📊 Métriques Exposées

La sonde expose les métriques suivantes au format Prometheus :

- `uptime_check_status` : Statut de disponibilité (1=UP, 0=DOWN)
- `uptime_check_duration_ms` : Latence de réponse en millisecondes
- `uptime_check_total` : Nombre total de vérifications effectuées

## 🧪 Tests et Validation

### Tester la Sonde
```bash
curl http://localhost:3000/health
curl http://localhost:3000/metrics
```

### Déclencher une Alerte
```bash
# Arrêter l'application cible pour simuler une panne
docker-compose stop target-app

# Vérifier l'email d'alerte dans Mailhog
open http://localhost:8025
```

### Visualiser les Métriques
1. Accéder à Grafana : http://localhost:3001
2. Login : `admin` / `admin`
3. Naviguer vers le dashboard "Uptime Monitoring"

## 📁 Structure du Projet

```
B3_IN_Docker_02/
├── probe-service/          # Sonde de monitoring (Node.js)
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       └── index.js
├── alert-service/          # Service d'alerte (Node.js)
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       └── index.js
├── target-app/             # Application cible (Java/Spring Boot)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
│       └── main/
│           └── java/
├── prometheus/             # Configuration Prometheus
│   └── prometheus.yml
├── grafana/                # Configuration Grafana
│   ├── provisioning/
│   └── dashboards/
├── docker-compose.yml      # Orchestration complète
└── README.md
```

## 🔍 Monitoring Avancé

### Requêtes Prometheus Utiles

```promql
# Taux de disponibilité sur 5 minutes
avg_over_time(uptime_check_status[5m])

# Latence moyenne par cible
avg(uptime_check_duration_ms) by (target)

# Alertes déclenchées
rate(uptime_check_status{status="down"}[1m])
```

## 🛡️ Sécurité

- **Isolation réseau** : Chaque service communique via un réseau Docker privé
- **Secrets management** : Variables d'environnement pour les configurations sensibles
- **Images minimales** : Utilisation d'Alpine Linux et multi-stage builds
- **Non-root users** : Tous les conteneurs s'exécutent avec des utilisateurs non-privilégiés

## 📈 Évolutions Possibles

- [ ] Intégration Kubernetes (Helm Charts)
- [ ] Alertes Slack/Discord
- [ ] Dashboard mobile-responsive
- [ ] Authentification OAuth pour Grafana
- [ ] Export des métriques vers InfluxDB
- [ ] Tests de charge avec K6

## 🎓 Conclusion

Ce projet illustre la transition d'une simple application "ping" vers une **plateforme d'ingénierie de fiabilité (Site Reliability Engineering)**. Il valide la capacité à orchestrer des technologies hétérogènes (Java, Node.js) au sein d'un environnement conteneurisé moderne et surveillé.

## 📝 Licence

MIT License - Projet Pédagogique B3 IN Docker

## 👥 Auteur

Projet réalisé dans le cadre du module DevOps & Conteneurisation
