# 🌐 Résolution du Problème de Connexion Docker

## Problème Rencontré

```
Error response from daemon: Head "https://registry-1.docker.io/v2/prom/prometheus/manifests/v2.48.0": 
net/http: TLS handshake timeout
```

## Solutions

### Solution 1 : Vérifier la Connexion Internet

```bash
# Tester la connectivité
ping -c 4 registry-1.docker.io

# Tester avec curl
curl -I https://registry-1.docker.io/v2/
```

### Solution 2 : Configurer un Timeout Plus Long

Créer ou éditer `/etc/docker/daemon.json` :

```bash
sudo nano /etc/docker/daemon.json
```

Ajouter :

```json
{
  "max-concurrent-downloads": 3,
  "max-concurrent-uploads": 5,
  "registry-mirrors": [],
  "insecure-registries": [],
  "debug": false,
  "experimental": false
}
```

Puis redémarrer Docker :

```bash
sudo systemctl restart docker
```

### Solution 3 : Utiliser un Miroir Docker (Recommandé pour la Chine/Réseaux Lents)

Éditer `/etc/docker/daemon.json` :

```json
{
  "registry-mirrors": [
    "https://mirror.gcr.io",
    "https://docker.mirrors.ustc.edu.cn"
  ]
}
```

Redémarrer :

```bash
sudo systemctl restart docker
```

### Solution 4 : Télécharger les Images Manuellement

```bash
# Télécharger les images une par une avec retry
docker pull prom/prometheus:v2.48.0
docker pull grafana/grafana:10.2.2
docker pull gcr.io/cadvisor/cadvisor:v0.47.2
docker pull mailhog/mailhog:v1.0.1

# Puis lancer le compose
docker compose up -d
```

### Solution 5 : Désactiver IPv6 (Si Problème de Réseau)

```bash
# Temporaire
sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1
sudo sysctl -w net.ipv6.conf.default.disable_ipv6=1

# Puis essayer à nouveau
docker compose up -d
```

### Solution 6 : Vérifier le Proxy/Firewall

Si vous êtes derrière un proxy d'entreprise :

```bash
# Configurer le proxy pour Docker
sudo mkdir -p /etc/systemd/system/docker.service.d
sudo nano /etc/systemd/system/docker.service.d/http-proxy.conf
```

Ajouter :

```ini
[Service]
Environment="HTTP_PROXY=http://proxy.example.com:8080"
Environment="HTTPS_PROXY=http://proxy.example.com:8080"
Environment="NO_PROXY=localhost,127.0.0.1"
```

Recharger :

```bash
sudo systemctl daemon-reload
sudo systemctl restart docker
```

### Solution 7 : Augmenter le Timeout Docker

```bash
# Éditer la configuration Docker
sudo nano /etc/docker/daemon.json
```

Ajouter :

```json
{
  "max-download-attempts": 5,
  "registry-timeout": 300
}
```

## Commande Recommandée pour Votre Cas

Essayez dans cet ordre :

```bash
# 1. Télécharger les images manuellement (plus fiable)
docker pull prom/prometheus:v2.48.0 &
docker pull grafana/grafana:10.2.2 &
docker pull gcr.io/cadvisor/cadvisor:v0.47.2 &
docker pull mailhog/mailhog:v1.0.1 &
wait

# 2. Vérifier que les images sont téléchargées
docker images

# 3. Lancer le compose
docker compose up -d

# 4. Vérifier l'état
docker compose ps
```

## Alternative : Démarrage Progressif

Si le téléchargement de toutes les images échoue, démarrez service par service :

```bash
# D'abord les services sans dépendances externes
docker compose up -d mailhog

# Puis les services applicatifs (qui seront buildés localement)
docker compose up -d --build target-app alert-service

# Ensuite la sonde
docker compose up -d --build probe-service

# Enfin Prometheus et Grafana
docker compose up -d prometheus grafana

# Et cAdvisor
docker compose up -d cadvisor
```

## Vérification Finale

```bash
# Vérifier que tous les services sont UP
docker compose ps

# Vérifier les logs
docker compose logs --tail=50

# Tester les endpoints
curl http://localhost:3000/health
curl http://localhost:9090/-/healthy
```
