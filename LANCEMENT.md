# 🚀 Guide de Lancement Simplifié

## ✅ Commandes pour démarrer le projet

### Démarrage simple
```bash
docker compose up -d
```

### Vérifier l'état des conteneurs
```bash
docker compose ps
```

### Voir les logs
```bash
docker compose logs -f
```

### Arrêter les services
```bash
docker compose down
```

## 🔍 Si vous rencontrez l'erreur de réseau

L'erreur "Pool overlaps with other one on this address space" a été corrigée.
Le sous-réseau a été changé de `172.20.0.0/16` à `172.25.0.0/16`.

## 🌐 Services disponibles après démarrage

- **Frontend**: http://localhost:8080
- **API Service**: http://localhost:5000
- **Probe Service**: http://localhost:3000
- **Alert Service**: http://localhost:4000
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001 (admin/admin)
- **Mailhog**: http://localhost:8025
- **cAdvisor**: http://localhost:8081

## 🛠️ Commandes utiles avec Make

```bash
make help          # Voir toutes les commandes
make up            # Démarrer les services
make down          # Arrêter les services
make logs          # Voir les logs
make ps            # État des services
make health        # Vérifier la santé
make urls          # Afficher les URLs
```
