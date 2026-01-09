#!/bin/bash
set -x  # Mode debug pour voir toutes les commandes

cd /home/falilou/Documents/B3_IN_Docker/B3_IN_Docker_Projet

# Nettoyage
docker compose down -v
docker network prune -f

# Démarrage
docker compose up -d

# Attente
sleep 15

# Vérification
docker compose ps
docker ps -a

# Logs
docker compose logs --tail=20

exit 0
