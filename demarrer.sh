#!/bin/bash

echo "================================================"
echo "  DÉMARRAGE DES MICROSERVICES - UPWATCH"
echo "================================================"
echo ""

# Nettoyage complet
echo "🧹 Nettoyage de l'environnement..."
docker compose down -v 2>&1
docker network prune -f 2>&1
echo "✓ Nettoyage terminé"
echo ""

# Validation de la configuration
echo "🔍 Validation du fichier docker-compose.yml..."
if docker compose config --quiet 2>&1; then
    echo "✓ Configuration valide"
else
    echo "✗ Erreur dans la configuration"
    docker compose config 2>&1
    exit 1
fi
echo ""

# Démarrage des services
echo "🚀 Démarrage des services..."
docker compose up -d 2>&1
RESULT=$?

if [ $RESULT -eq 0 ]; then
    echo "✓ Services démarrés"
else
    echo "✗ Erreur lors du démarrage (code: $RESULT)"
fi
echo ""

# Attente du démarrage
echo "⏳ Attente du démarrage des conteneurs (10 secondes)..."
sleep 10
echo ""

# État des conteneurs
echo "📊 État des conteneurs:"
docker compose ps 2>&1
echo ""

# Vérification des conteneurs en cours d'exécution
echo "🔍 Conteneurs actifs:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" 2>&1
echo ""

# Logs des services
echo "📝 Logs récents des services:"
echo ""
for service in api-service probe-service alert-service frontend prometheus grafana cadvisor mailhog; do
    echo "--- $service ---"
    docker compose logs --tail=5 $service 2>&1 || echo "Service non démarré"
    echo ""
done

# Réseau
echo "🌐 Réseau monitoring:"
docker network inspect b3_in_docker_projet_monitoring-network 2>&1 | grep -A 5 "Subnet\|Gateway" || echo "Réseau non créé"
echo ""

# URLs d'accès
echo "================================================"
echo "  SERVICES DISPONIBLES"
echo "================================================"
echo ""
echo "  🌐 Frontend:        http://localhost:8080"
echo "  📡 API Service:     http://localhost:5000"
echo "  🔍 Probe Service:   http://localhost:3000"
echo "  🚨 Alert Service:   http://localhost:4000"
echo "  📊 Prometheus:      http://localhost:9090"
echo "  📈 Grafana:         http://localhost:3001"
echo "  📧 Mailhog:         http://localhost:8025"
echo "  🐳 cAdvisor:        http://localhost:8081"
echo ""
echo "================================================"
echo ""

# Test de connectivité
echo "🔌 Test de connectivité des services:"
for port in 5000 3000 4000 8080 9090 3001 8025 8081; do
    if nc -z localhost $port 2>/dev/null; then
        echo "  ✓ Port $port accessible"
    else
        echo "  ✗ Port $port non accessible"
    fi
done
echo ""

echo "✅ Script terminé!"
