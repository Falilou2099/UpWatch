#!/bin/bash

echo "🛑 Arrêt des conteneurs..."
docker compose down

echo "🧹 Nettoyage..."
docker system prune -f

echo "🔨 Reconstruction et démarrage..."
docker compose up -d --build

echo "⏳ Attente du démarrage (15s)..."
sleep 15

echo ""
echo "📊 État des conteneurs:"
docker compose ps

echo ""
echo "🌐 Test des services:"
echo -n "Frontend (8080): "
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080 || echo "DOWN"

echo -n "API Service (5000): "
curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/health || echo "DOWN"

echo -n "Probe Service (3000): "
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health || echo "DOWN"

echo ""
echo "✅ Terminé!"
