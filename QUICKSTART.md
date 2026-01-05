# ⚡ Guide de Démarrage Rapide

## 🚀 Démarrage en 3 Étapes

### 1️⃣ Vérifier les Prérequis

```bash
# Vérifier Docker
docker --version

# Vérifier Docker Compose
docker-compose --version
```

### 2️⃣ Lancer l'Écosystème

```bash
# Option A : Avec Make (recommandé)
make install

# Option B : Avec Docker Compose
docker-compose up -d
```

### 3️⃣ Vérifier le Déploiement

```bash
# Vérifier l'état des services
make ps
# ou
docker-compose ps

# Tester les endpoints
make health
```

## 🌐 Accès aux Services

Une fois démarré, accédez aux interfaces web :

| Service | URL | Description |
|---------|-----|-------------|
| **Grafana** | http://localhost:3001 | Dashboard principal (admin/admin) |
| **Prometheus** | http://localhost:9090 | Métriques et requêtes |
| **Mailhog** | http://localhost:8025 | Interface email |
| **Probe API** | http://localhost:3000/targets | État des cibles |
| **Target App** | http://localhost:8080 | Application surveillée |

## 📊 Visualiser les Métriques

1. Ouvrir Grafana : http://localhost:3001
2. Login : `admin` / `admin`
3. Aller dans **Dashboards → Uptime Monitoring Dashboard**
4. Observer les graphiques en temps réel

## 🧪 Tester le Système d'Alerte

```bash
# Simuler une panne
make simulate-down

# Attendre 1-2 minutes

# Vérifier l'email d'alerte
open http://localhost:8025

# Restaurer le service
make simulate-up
```

## 📝 Commandes Utiles

```bash
# Voir les logs en temps réel
make logs

# Voir les logs d'un service spécifique
make logs-probe

# Redémarrer tous les services
make restart

# Arrêter l'écosystème
make down

# Nettoyage complet
make clean
```

## 🔍 Vérification Rapide

### Vérifier que tout fonctionne

```bash
# 1. État des conteneurs
docker-compose ps
# Tous doivent être "Up" et "healthy"

# 2. Tester les APIs
curl http://localhost:3000/health
curl http://localhost:4000/health
curl http://localhost:8080/actuator/health

# 3. Vérifier les métriques
curl http://localhost:3000/metrics | grep uptime_check
```

### Prometheus Targets

1. Accéder à http://localhost:9090
2. Aller dans **Status → Targets**
3. Vérifier que toutes les cibles sont **UP** (vertes)

## ⚠️ Problèmes Courants

### Port déjà utilisé

```bash
# Identifier le processus
sudo lsof -i :3000

# Modifier le port dans docker-compose.yml
ports:
  - "3100:3000"  # Utiliser 3100 au lieu de 3000
```

### Conteneur ne démarre pas

```bash
# Voir les logs d'erreur
docker-compose logs <service-name>

# Redémarrer le service
docker-compose restart <service-name>
```

### Conflit Podman/Docker

Si vous utilisez Podman au lieu de Docker :

```bash
# Utiliser podman-compose
podman-compose up -d

# Ou créer un alias
alias docker-compose='podman-compose'
```

## 📚 Documentation Complète

- **README.md** : Vue d'ensemble du projet
- **ARCHITECTURE.md** : Architecture technique détaillée
- **DEPLOYMENT.md** : Guide de déploiement complet
- **Makefile** : Commandes automatisées

## 🎯 Prochaines Étapes

1. ✅ Explorer le dashboard Grafana
2. ✅ Tester le système d'alerte
3. ✅ Ajouter vos propres cibles de monitoring
4. ✅ Personnaliser les dashboards
5. ✅ Configurer des alertes Slack/Discord

## 💡 Astuces

### Ajouter une Nouvelle Cible

Éditer `probe-service/src/index.js` :

```javascript
const targets = [
  { name: 'mon-api', url: 'https://api.example.com/health', type: 'external' },
  // ... autres cibles
];
```

Puis redémarrer :

```bash
make rebuild
```

### Personnaliser les Intervalles

Dans `probe-service/src/index.js`, modifier :

```javascript
// Intervalle de monitoring (en ms)
setInterval(async () => {
  // ...
}, 30000); // 30 secondes par défaut
```

### Exporter les Métriques

```bash
# Exporter les métriques Prometheus
curl http://localhost:9090/api/v1/query?query=uptime_check_status > metrics.json

# Exporter un dashboard Grafana
# Via l'interface : Dashboard → Share → Export → Save to file
```

## 🎓 Ressources

- [Documentation Docker](https://docs.docker.com/)
- [Documentation Prometheus](https://prometheus.io/docs/)
- [Documentation Grafana](https://grafana.com/docs/)
- [Documentation Spring Boot Actuator](https://docs.spring.io/spring-boot/docs/current/reference/html/actuator.html)

---

**Besoin d'aide ?** Consultez `DEPLOYMENT.md` pour un guide détaillé ou `ARCHITECTURE.md` pour comprendre le fonctionnement interne.
