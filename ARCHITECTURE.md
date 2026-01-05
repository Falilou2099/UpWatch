# 🏗️ Architecture Technique Détaillée

## Vue d'Ensemble

Ce document décrit l'architecture technique de l'écosystème de monitoring distribué, mettant en avant les choix technologiques et les patterns d'implémentation.

## 📐 Diagramme d'Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    RÉSEAU DOCKER BRIDGE ISOLÉ                   │
│                      (172.20.0.0/16)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              COUCHE APPLICATION                           │  │
│  │                                                            │  │
│  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │  │
│  │  │   Sonde     │───▶│   Alerte    │───▶│  Mailhog    │  │  │
│  │  │  (Node.js)  │    │  (Node.js)  │    │   (SMTP)    │  │  │
│  │  │ :3000       │    │ :4000       │    │ :1025/8025  │  │  │
│  │  └──────┬──────┘    └─────────────┘    └─────────────┘  │  │
│  │         │                                                 │  │
│  │         │ Ping HTTP                                       │  │
│  │         ▼                                                 │  │
│  │  ┌─────────────┐                                         │  │
│  │  │ Target App  │                                         │  │
│  │  │   (Java)    │                                         │  │
│  │  │ :8080       │                                         │  │
│  │  └──────┬──────┘                                         │  │
│  └─────────┼────────────────────────────────────────────────┘  │
│            │                                                    │
│  ┌─────────┼────────────────────────────────────────────────┐  │
│  │         │      COUCHE OBSERVABILITÉ                      │  │
│  │         │                                                 │  │
│  │         │ Métriques Prometheus                           │  │
│  │         ▼                                                 │  │
│  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │  │
│  │  │ Prometheus  │───▶│   Grafana   │    │  cAdvisor   │  │  │
│  │  │ (Collecteur)│    │ (Dashboard) │    │ (Conteneur) │  │  │
│  │  │ :9090       │    │ :3001       │    │ :8081       │  │  │
│  │  └─────────────┘    └─────────────┘    └─────────────┘  │  │
│  │                                                            │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

## 🔧 Stack Technologique

### Microservices Applicatifs

#### 1. Probe Service (Sonde)
- **Technologie** : Node.js 20 + Express
- **Responsabilité** : Monitoring actif des cibles
- **Fonctionnalités** :
  - Pings HTTP asynchrones toutes les 30s
  - Exposition de métriques Prometheus (`/metrics`)
  - Détection de changement d'état (UP ↔ DOWN)
  - Envoi d'alertes au service d'alerte
- **Métriques exposées** :
  - `uptime_check_status` : Statut binaire (1=UP, 0=DOWN)
  - `uptime_check_duration_ms` : Latence en millisecondes
  - `uptime_check_total` : Compteur de vérifications
- **Dépendances** : axios, express, prom-client

#### 2. Alert Service (Service d'Alerte)
- **Technologie** : Node.js 20 + Express
- **Responsabilité** : Orchestration des notifications
- **Fonctionnalités** :
  - API REST pour recevoir les alertes (`POST /alert`)
  - Formatage HTML des emails
  - Envoi via SMTP (Nodemailer)
  - Statistiques des alertes (`GET /stats`)
- **Dépendances** : express, nodemailer

#### 3. Target App (Application Cible)
- **Technologie** : Java 21 + Spring Boot 3.2
- **Responsabilité** : Microservice témoin
- **Fonctionnalités** :
  - Endpoints REST métier
  - Spring Actuator pour health checks
  - Exposition de métriques Prometheus
  - Métriques JVM (mémoire, threads, GC)
- **Dépendances** : spring-boot-starter-web, spring-boot-starter-actuator, micrometer-registry-prometheus

### Infrastructure d'Observabilité

#### 4. Prometheus
- **Version** : 2.48.0
- **Responsabilité** : Collecte et stockage des métriques
- **Configuration** :
  - Scraping interval : 15s
  - Rétention : 30 jours
  - Targets : probe-service, target-app, cadvisor
- **Volumes** : Persistance des données TSDB

#### 5. Grafana
- **Version** : 10.2.2
- **Responsabilité** : Visualisation et dashboards
- **Configuration** :
  - Provisioning automatique de Prometheus
  - Dashboard pré-configuré (uptime-monitoring)
  - Authentification : admin/admin
- **Volumes** : Persistance des dashboards et configurations

#### 6. cAdvisor
- **Version** : 0.47.2
- **Responsabilité** : Métriques des conteneurs
- **Métriques collectées** :
  - CPU, mémoire, réseau, I/O disque
  - Par conteneur et agrégées
- **Mode** : Privilégié (accès au Docker daemon)

#### 7. Mailhog
- **Version** : 1.0.1
- **Responsabilité** : Serveur SMTP de test
- **Fonctionnalités** :
  - Interception des emails
  - Interface web de consultation
  - Pas d'envoi réel (environnement isolé)

## 🔐 Sécurité et Bonnes Pratiques

### Conteneurisation Multi-stage

Tous les services utilisent des **Dockerfiles multi-stage** pour :
- Réduire la taille des images finales
- Minimiser la surface d'attaque
- Séparer les dépendances de build et runtime

**Exemple (Probe Service)** :
```dockerfile
# Stage 1: Builder (npm ci)
FROM node:20-alpine AS builder
# ... installation des dépendances

# Stage 2: Runtime (image minimale)
FROM node:20-alpine
# ... copie uniquement des artefacts nécessaires
```

### Utilisateurs Non-Privilégiés

Chaque conteneur s'exécute avec un utilisateur dédié (UID 1001) :
- **Node.js** : utilisateur `nodejs`
- **Java** : utilisateur `spring`
- **Principe** : Pas d'exécution en tant que root

### Isolation Réseau

- **Réseau bridge privé** : `172.20.0.0/16`
- **Adresses IP statiques** pour chaque service
- **DNS interne Docker** : résolution par nom de service
- **Pas d'exposition directe** : seuls les ports nécessaires sont mappés

### Health Checks

Tous les services implémentent des health checks :
- **Interval** : 30s
- **Timeout** : 10s
- **Retries** : 3
- **Start period** : Variable selon le temps de démarrage

## 📊 Flux de Données

### 1. Cycle de Monitoring

```
1. Sonde → Ping HTTP → Cible (toutes les 30s)
2. Sonde → Calcul latence + statut
3. Sonde → Mise à jour métriques Prometheus
4. Sonde → Détection changement d'état
5. Sonde → POST /alert → Service d'Alerte (si changement)
6. Service d'Alerte → Formatage email
7. Service d'Alerte → SMTP → Mailhog
```

### 2. Collecte de Métriques

```
1. Prometheus → Scraping /metrics → Sonde (toutes les 10s)
2. Prometheus → Scraping /actuator/prometheus → Target App (toutes les 15s)
3. Prometheus → Scraping / → cAdvisor (toutes les 10s)
4. Grafana → PromQL queries → Prometheus
5. Grafana → Rendu dashboard → Utilisateur
```

## 🎯 Patterns d'Architecture

### Single Responsibility Principle (SRP)

Chaque service a une responsabilité unique :
- **Sonde** : Monitoring uniquement
- **Alerte** : Notifications uniquement
- **Target** : Application métier uniquement

### Observer Pattern

- **Prometheus** observe les services via scraping
- **Sonde** observe les cibles via polling
- **Grafana** observe Prometheus via queries

### Circuit Breaker (Implicite)

- Timeouts configurés sur toutes les requêtes HTTP
- Retry logic avec backoff exponentiel (Prometheus)
- Health checks pour détecter les défaillances

## 📈 Scalabilité et Résilience

### Restart Policies

Tous les services utilisent `restart: unless-stopped` pour :
- Redémarrage automatique en cas de crash
- Survie aux redémarrages du host
- Haute disponibilité

### Volumes Persistants

- **Prometheus** : Données TSDB persistées
- **Grafana** : Dashboards et configurations persistés
- **Avantage** : Pas de perte de données lors des redémarrages

### Dépendances Explicites

Le `docker-compose.yml` définit les dépendances via `depends_on` :
- Garantit l'ordre de démarrage
- Évite les erreurs de connexion au boot

## 🔍 Observabilité Complète

### Trois Piliers

1. **Métriques** : Prometheus + Grafana
2. **Logs** : Stdout/stderr (consultables via `docker logs`)
3. **Traces** : Implicite via les métriques de latence

### Métriques Clés

| Métrique | Type | Description |
|----------|------|-------------|
| `uptime_check_status` | Gauge | Disponibilité binaire |
| `uptime_check_duration_ms` | Gauge | Latence de réponse |
| `uptime_check_total` | Counter | Nombre de checks |
| `up` | Gauge | Disponibilité des services |
| `container_*` | Gauge | Métriques cAdvisor |

## 🚀 Déploiement et CI/CD

### Prérequis

- Docker Engine 24.0+
- Docker Compose 2.20+
- 4GB RAM minimum
- 10GB d'espace disque

### Commandes de Gestion

```bash
# Démarrage complet
docker-compose up -d

# Logs en temps réel
docker-compose logs -f

# Arrêt propre
docker-compose down

# Rebuild après modification
docker-compose up -d --build

# Nettoyage complet (avec volumes)
docker-compose down -v
```

### Migration vers Kubernetes

Le projet est conçu pour une migration facile vers K8s :
- Services stateless (sauf Prometheus/Grafana)
- Configuration externalisée
- Health checks natifs
- Réseau overlay compatible

**Prochaines étapes** :
- Création de Helm Charts
- ConfigMaps et Secrets
- Horizontal Pod Autoscaling
- Ingress Controller

## 📝 Conclusion

Cette architecture illustre les principes modernes du **Cloud-Native** et du **Site Reliability Engineering (SRE)** :

✅ **Microservices** découplés et autonomes  
✅ **Observabilité** complète (métriques, logs, traces)  
✅ **Sécurité** par défaut (multi-stage, non-root, isolation)  
✅ **Résilience** via health checks et restart policies  
✅ **Infrastructure as Code** reproductible  
✅ **Scalabilité** horizontale possible  

Le projet démontre une maîtrise technique avancée des technologies Docker, de l'orchestration de microservices hétérogènes (Node.js, Java), et des pratiques DevOps modernes.
