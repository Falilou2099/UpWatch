# 🚀 Guide de Déploiement

## Prérequis Système

### Logiciels Requis

- **Docker Engine** : Version 24.0 ou supérieure
- **Docker Compose** : Version 2.20 ou supérieure
- **Git** : Pour cloner le projet
- **Système d'exploitation** : Linux, macOS, ou Windows avec WSL2

### Ressources Minimales

- **RAM** : 4 GB minimum (8 GB recommandé)
- **CPU** : 2 cœurs minimum (4 cœurs recommandé)
- **Disque** : 10 GB d'espace libre
- **Réseau** : Connexion internet pour télécharger les images

### Vérification des Prérequis

```bash
# Vérifier Docker
docker --version
# Sortie attendue : Docker version 24.0.0 ou supérieur

# Vérifier Docker Compose
docker-compose --version
# Sortie attendue : Docker Compose version v2.20.0 ou supérieur

# Vérifier que Docker est en cours d'exécution
docker ps
# Doit afficher la liste des conteneurs (vide ou non)
```

## 📥 Installation

### 1. Cloner le Projet

```bash
# Cloner le dépôt
git clone <votre-repo-url>
cd B3_IN_Docker_02

# Vérifier la structure
ls -la
```

### 2. Vérifier la Structure du Projet

```
B3_IN_Docker_02/
├── probe-service/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
├── alert-service/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
├── api-service/
│   ├── Dockerfile
│   ├── package.json
│   ├── data/
│   └── src/
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── prometheus/
│   ├── prometheus.yml
│   └── alerts.yml
├── grafana/
│   └── provisioning/
├── docker-compose.yml
└── README.md
```

## 🏗️ Déploiement

### Déploiement Standard (Recommandé)

```bash
# Lancer l'ensemble de l'écosystème en arrière-plan
docker-compose up -d

# Vérifier l'état des services
docker-compose ps

# Suivre les logs en temps réel
docker-compose logs -f
```

### Déploiement avec Rebuild

Si vous avez modifié le code source :

```bash
# Rebuild et redémarrage
docker-compose up -d --build

# Rebuild d'un service spécifique
docker-compose up -d --build probe-service
```

### Déploiement en Mode Développement

Pour voir les logs en direct (pas en arrière-plan) :

```bash
# Lancer en mode interactif
docker-compose up

# Arrêter avec Ctrl+C
```

## ✅ Vérification du Déploiement

### 1. Vérifier l'État des Conteneurs

```bash
docker-compose ps
```

**Sortie attendue** : Tous les services doivent être `Up` et `healthy`

```
NAME            STATUS          PORTS
frontend        Up (healthy)    0.0.0.0:8080->80/tcp
api-service     Up (healthy)    0.0.0.0:5000->5000/tcp
probe-service   Up (healthy)    0.0.0.0:3000->3000/tcp
alert-service   Up (healthy)    0.0.0.0:4000->4000/tcp
prometheus      Up (healthy)    0.0.0.0:9090->9090/tcp
grafana         Up (healthy)    0.0.0.0:3001->3000/tcp
cadvisor        Up              0.0.0.0:8081->8080/tcp
mailhog         Up (healthy)    0.0.0.0:1025->1025/tcp, 0.0.0.0:8025->8025/tcp
```

### 2. Tester les Endpoints

```bash
# Test de la sonde
curl http://localhost:3000/health
# Réponse : {"status":"healthy","service":"probe-service",...}

# Test du service d'alerte
curl http://localhost:4000/health
# Réponse : {"status":"healthy","service":"alert-service",...}

# Test de l'application cible
curl http://localhost:8080/actuator/health
# Réponse : {"status":"UP"}

# Test de Prometheus
curl http://localhost:9090/-/healthy
# Réponse : Prometheus is Healthy.
```

### 3. Accéder aux Interfaces Web

Ouvrir dans un navigateur :

| Service | URL | Identifiants |
|---------|-----|--------------|
| **Sonde API** | http://localhost:3000/targets | - |
| **Application Cible** | http://localhost:8080 | - |
| **Prometheus** | http://localhost:9090 | - |
| **Grafana** | http://localhost:3001 | admin / admin |
| **Mailhog** | http://localhost:8025 | - |
| **cAdvisor** | http://localhost:8081 | - |

### 4. Vérifier les Métriques Prometheus

1. Accéder à http://localhost:9090
2. Aller dans **Status → Targets**
3. Vérifier que toutes les cibles sont `UP`

### 5. Vérifier le Dashboard Grafana

1. Accéder à http://localhost:3001
2. Login : `admin` / `admin`
3. Aller dans **Dashboards → Uptime Monitoring Dashboard**
4. Vérifier que les graphiques affichent des données

## 🧪 Tests Fonctionnels

### Test 1 : Vérifier le Monitoring

```bash
# Consulter les cibles surveillées
curl http://localhost:3000/targets

# Vérifier les métriques exposées
curl http://localhost:3000/metrics | grep uptime_check
```

### Test 2 : Simuler une Panne

```bash
# Désactiver une URL depuis le dashboard web
# Ouvrir http://localhost:8080
# Cliquer sur le bouton pause d'une URL

# Attendre 1-2 minutes

# Vérifier les emails
open http://localhost:8025

# Réactiver l'URL depuis le dashboard
```

### Test 3 : Vérifier les Statistiques d'Alerte

```bash
# Consulter les statistiques
curl http://localhost:4000/stats
```

## 📊 Monitoring et Logs

### Consulter les Logs

```bash
# Logs de tous les services
docker-compose logs

# Logs d'un service spécifique
docker-compose logs probe-service

# Suivre les logs en temps réel
docker-compose logs -f probe-service

# Logs avec horodatage
docker-compose logs -t probe-service

# Dernières 100 lignes
docker-compose logs --tail=100 probe-service
```

### Métriques Système

```bash
# Statistiques des conteneurs
docker stats

# Utilisation disque
docker system df

# Informations réseau
docker network inspect b3_in_docker_02_monitoring-network
```

## 🛠️ Gestion et Maintenance

### Redémarrer un Service

```bash
# Redémarrer un service spécifique
docker-compose restart probe-service

# Redémarrer tous les services
docker-compose restart
```

### Arrêter l'Écosystème

```bash
# Arrêt propre (préserve les volumes)
docker-compose down

# Arrêt avec suppression des volumes
docker-compose down -v

# Arrêt avec suppression des images
docker-compose down --rmi all
```

### Mise à Jour du Code

```bash
# 1. Arrêter les services
docker-compose down

# 2. Mettre à jour le code
git pull

# 3. Rebuild et redémarrer
docker-compose up -d --build
```

### Nettoyage Complet

```bash
# Arrêt et suppression complète
docker-compose down -v --rmi all --remove-orphans

# Nettoyage Docker global (ATTENTION : supprime tout)
docker system prune -a --volumes
```

## 🔧 Dépannage

### Problème : Conteneur ne démarre pas

```bash
# Vérifier les logs d'erreur
docker-compose logs <service-name>

# Vérifier l'état détaillé
docker inspect <container-name>

# Redémarrer le service
docker-compose restart <service-name>
```

### Problème : Port déjà utilisé

```bash
# Identifier le processus utilisant le port
sudo lsof -i :3000

# Tuer le processus
kill -9 <PID>

# Ou modifier le port dans docker-compose.yml
```

### Problème : Manque de mémoire

```bash
# Vérifier l'utilisation mémoire
docker stats

# Augmenter les limites Docker
# Éditer /etc/docker/daemon.json
{
  "default-ulimits": {
    "memlock": {
      "Hard": -1,
      "Soft": -1
    }
  }
}

# Redémarrer Docker
sudo systemctl restart docker
```

### Problème : Réseau non accessible

```bash
# Recréer le réseau
docker-compose down
docker network prune
docker-compose up -d
```

## 🔐 Configuration Avancée

### Variables d'Environnement

Créer un fichier `.env` à la racine :

```env
# Probe Service
PROBE_PORT=3000
PROBE_INTERVAL=30000

# Alert Service
ALERT_PORT=4000
EMAIL_FROM=monitoring@example.com
EMAIL_TO=admin@example.com

# Grafana
GF_SECURITY_ADMIN_PASSWORD=your_secure_password
```

### Personnalisation des Cibles

Éditer `probe-service/src/index.js` :

```javascript
const targets = [
  { name: 'my-api', url: 'https://api.example.com/health', type: 'external' },
  { name: 'my-db', url: 'http://database:5432', type: 'internal' }
];
```

## 📈 Production Readiness

### Checklist de Production

- [ ] Modifier les mots de passe par défaut (Grafana)
- [ ] Configurer des volumes externes pour la persistance
- [ ] Activer HTTPS avec certificats SSL
- [ ] Configurer un reverse proxy (Nginx, Traefik)
- [ ] Mettre en place des backups automatiques
- [ ] Configurer des alertes Slack/Discord
- [ ] Limiter les ressources CPU/RAM par conteneur
- [ ] Activer les logs centralisés (ELK, Loki)
- [ ] Configurer un monitoring externe (UptimeRobot)

### Exemple de Limites de Ressources

Ajouter dans `docker-compose.yml` :

```yaml
services:
  probe-service:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

## 🎓 Conclusion

Votre écosystème de monitoring distribué est maintenant opérationnel ! 🎉

Pour toute question ou problème, consultez :
- La documentation technique : `ARCHITECTURE.md`
- Les logs des services : `docker-compose logs`
- Le README principal : `README.md`
