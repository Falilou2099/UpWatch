# 🔧 Guide de Dépannage

## 🚨 Problèmes Fréquents et Solutions

### 1. Conflit Podman/Docker

**Symptôme** : Erreur "file conflicts" lors de l'exécution de `docker-compose`

**Cause** : Podman et Docker sont installés simultanément sur le système

**Solutions** :

#### Option A : Utiliser Podman-Compose
```bash
# Installer podman-compose
sudo dnf install podman-compose

# Utiliser podman-compose au lieu de docker-compose
podman-compose up -d

# Créer un alias permanent
echo "alias docker-compose='podman-compose'" >> ~/.bashrc
source ~/.bashrc
```

#### Option B : Utiliser Docker uniquement
```bash
# Désinstaller Podman
sudo dnf remove podman podman-docker

# Vérifier Docker
docker --version
docker-compose up -d
```

#### Option C : Utiliser Podman avec l'alias Docker
```bash
# Podman peut émuler Docker
alias docker='podman'
alias docker-compose='podman-compose'

# Tester
docker ps
```

---

### 2. Port Déjà Utilisé

**Symptôme** : `Error: bind: address already in use`

**Diagnostic** :
```bash
# Identifier le processus utilisant le port
sudo lsof -i :3000
# ou
sudo netstat -tulpn | grep 3000
```

**Solutions** :

#### Option A : Arrêter le processus conflictuel
```bash
# Tuer le processus
sudo kill -9 <PID>

# Relancer
docker-compose up -d
```

#### Option B : Modifier le port dans docker-compose.yml
```yaml
services:
  probe-service:
    ports:
      - "3100:3000"  # Utiliser 3100 au lieu de 3000
```

---

### 3. Conteneur Ne Démarre Pas

**Symptôme** : Conteneur en état `Exited` ou `Restarting`

**Diagnostic** :
```bash
# Voir les logs détaillés
docker-compose logs <service-name>

# Voir l'état détaillé
docker inspect <container-name>

# Vérifier les ressources
docker stats
```

**Solutions** :

#### Manque de Mémoire
```bash
# Vérifier l'utilisation mémoire
docker stats --no-stream

# Augmenter la mémoire Docker (Docker Desktop)
# Settings → Resources → Memory → 4GB minimum

# Ou limiter les ressources par service
# Ajouter dans docker-compose.yml :
deploy:
  resources:
    limits:
      memory: 512M
```

#### Erreur de Build
```bash
# Rebuild sans cache
docker-compose build --no-cache <service-name>

# Rebuild complet
make rebuild
```

#### Dépendances Manquantes
```bash
# Pour Node.js
cd probe-service
npm install
cd ..

# Pour Java
cd target-app
mvn clean install
cd ..

# Rebuild
docker-compose up -d --build
```

---

### 4. Prometheus Ne Collecte Pas les Métriques

**Symptôme** : Targets en état `DOWN` dans Prometheus

**Diagnostic** :
```bash
# Vérifier les targets dans Prometheus
open http://localhost:9090/targets

# Tester manuellement les endpoints
curl http://probe-service:3000/metrics
curl http://target-app:8080/actuator/prometheus
```

**Solutions** :

#### Vérifier la Configuration
```bash
# Vérifier prometheus.yml
cat prometheus/prometheus.yml

# Vérifier que les services sont accessibles
docker-compose exec prometheus wget -O- http://probe-service:3000/metrics
```

#### Redémarrer Prometheus
```bash
# Recharger la configuration
docker-compose restart prometheus

# Ou forcer un reload
curl -X POST http://localhost:9090/-/reload
```

#### Vérifier le Réseau
```bash
# Vérifier que tous les services sont sur le même réseau
docker network inspect b3_in_docker_02_monitoring-network

# Tester la connectivité
docker-compose exec prometheus ping probe-service
```

---

### 5. Grafana N'Affiche Pas de Données

**Symptôme** : Dashboard vide ou "No Data"

**Solutions** :

#### Vérifier la Source de Données
1. Accéder à Grafana : http://localhost:3001
2. Aller dans **Configuration → Data Sources**
3. Vérifier que Prometheus est configuré : `http://prometheus:9090`
4. Cliquer sur **Test** → Doit afficher "Data source is working"

#### Vérifier les Requêtes
```bash
# Tester une requête PromQL directement
curl 'http://localhost:9090/api/v1/query?query=uptime_check_status'
```

#### Réinitialiser Grafana
```bash
# Supprimer le volume Grafana
docker-compose down
docker volume rm b3_in_docker_02_grafana-data

# Redémarrer (le provisioning se fera automatiquement)
docker-compose up -d
```

---

### 6. Alertes Email Non Reçues

**Symptôme** : Pas d'email dans Mailhog après une panne

**Diagnostic** :
```bash
# Vérifier les logs du service d'alerte
docker-compose logs alert-service

# Vérifier les statistiques
curl http://localhost:4000/stats
```

**Solutions** :

#### Vérifier la Connectivité SMTP
```bash
# Tester la connexion Mailhog
docker-compose exec alert-service ping mailhog

# Vérifier que Mailhog fonctionne
curl http://localhost:8025
```

#### Déclencher Manuellement une Alerte
```bash
# Envoyer une alerte de test
curl -X POST http://localhost:4000/alert \
  -H "Content-Type: application/json" \
  -d '{
    "target": "test",
    "url": "http://test.local",
    "status": "DOWN",
    "latency": 1000,
    "timestamp": "'$(date -Iseconds)'"
  }'

# Vérifier dans Mailhog
open http://localhost:8025
```

#### Vérifier la Configuration
```bash
# Vérifier les variables d'environnement
docker-compose exec alert-service env | grep SMTP
```

---

### 7. Application Java Ne Démarre Pas

**Symptôme** : `target-app` en état `Exited` ou erreur Java

**Diagnostic** :
```bash
# Voir les logs Java
docker-compose logs target-app

# Vérifier la version Java
docker-compose exec target-app java -version
```

**Solutions** :

#### Erreur de Compilation Maven
```bash
# Rebuild avec logs détaillés
cd target-app
docker build --no-cache --progress=plain .

# Vérifier pom.xml
cat pom.xml
```

#### Manque de Mémoire JVM
```bash
# Augmenter la mémoire dans docker-compose.yml
environment:
  - JAVA_OPTS=-XX:MaxRAMPercentage=75.0 -Xmx512m
```

#### Port 8080 Déjà Utilisé
```bash
# Modifier le port dans docker-compose.yml
ports:
  - "8081:8080"
```

---

### 8. Réseau Docker Non Accessible

**Symptôme** : Services ne peuvent pas communiquer entre eux

**Diagnostic** :
```bash
# Lister les réseaux
docker network ls

# Inspecter le réseau
docker network inspect b3_in_docker_02_monitoring-network

# Tester la connectivité
docker-compose exec probe-service ping target-app
```

**Solutions** :

#### Recréer le Réseau
```bash
# Arrêter tous les services
docker-compose down

# Supprimer le réseau
docker network rm b3_in_docker_02_monitoring-network

# Redémarrer (le réseau sera recréé)
docker-compose up -d
```

#### Vérifier le Sous-réseau
```bash
# Vérifier qu'il n'y a pas de conflit de sous-réseau
ip addr show

# Modifier le sous-réseau dans docker-compose.yml si nécessaire
networks:
  monitoring-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.21.0.0/16  # Changer si conflit
```

---

### 9. Volumes Corrompus

**Symptôme** : Données Prometheus ou Grafana corrompues

**Solutions** :

#### Sauvegarder et Recréer
```bash
# Sauvegarder (si possible)
make backup

# Supprimer les volumes
docker-compose down -v

# Redémarrer (volumes seront recréés)
docker-compose up -d
```

---

### 10. Performance Dégradée

**Symptôme** : Système lent, haute utilisation CPU/RAM

**Diagnostic** :
```bash
# Statistiques en temps réel
docker stats

# Utilisation disque
docker system df
```

**Solutions** :

#### Limiter les Ressources
```yaml
# Ajouter dans docker-compose.yml
services:
  probe-service:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
```

#### Nettoyer Docker
```bash
# Nettoyer les images non utilisées
docker image prune -a

# Nettoyer les volumes non utilisés
docker volume prune

# Nettoyer complètement
docker system prune -a --volumes
```

#### Réduire l'Intervalle de Scraping
```yaml
# Dans prometheus/prometheus.yml
global:
  scrape_interval: 30s  # Au lieu de 15s
```

---

## 🆘 Commandes de Diagnostic Utiles

```bash
# État complet du système
docker-compose ps
docker stats --no-stream
docker system df

# Logs de tous les services
docker-compose logs --tail=100

# Inspecter un conteneur
docker inspect <container-name>

# Entrer dans un conteneur
docker-compose exec <service-name> sh

# Vérifier la connectivité réseau
docker-compose exec probe-service ping target-app

# Tester les endpoints
curl -v http://localhost:3000/health
curl -v http://localhost:4000/health
curl -v http://localhost:8080/actuator/health

# Vérifier les métriques Prometheus
curl http://localhost:9090/api/v1/targets
```

---

## 📞 Support

Si le problème persiste après avoir essayé ces solutions :

1. Consulter les logs détaillés : `docker-compose logs`
2. Vérifier la documentation officielle des outils
3. Rechercher l'erreur sur Stack Overflow
4. Créer une issue sur GitHub avec :
   - Version de Docker/Podman
   - Système d'exploitation
   - Logs complets
   - Étapes pour reproduire

---

**Astuce** : Pour un reset complet et repartir de zéro :

```bash
# Arrêt et nettoyage complet
docker-compose down -v --rmi all --remove-orphans

# Rebuild et redémarrage
docker-compose build --no-cache
docker-compose up -d
```
