# Makefile pour l'écosystème de monitoring distribué
.PHONY: help build up down restart logs ps clean test health

# Variables
COMPOSE := docker compose
SERVICES := probe-service alert-service api-service frontend prometheus grafana cadvisor mailhog

help: ## Affiche l'aide
	@echo "📊 Écosystème de Monitoring Distribué - Commandes disponibles:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'
	@echo ""

build: ## Construire toutes les images Docker
	@echo "🔨 Construction des images Docker..."
	$(COMPOSE) build

up: ## Démarrer tous les services
	@echo "🚀 Démarrage de l'écosystème..."
	$(COMPOSE) up -d
	@echo "✅ Services démarrés !"
	@echo ""
	@make urls

down: ## Arrêter tous les services
	@echo "🛑 Arrêt de l'écosystème..."
	$(COMPOSE) down
	@echo "✅ Services arrêtés !"

restart: ## Redémarrer tous les services
	@echo "🔄 Redémarrage de l'écosystème..."
	$(COMPOSE) restart
	@echo "✅ Services redémarrés !"

logs: ## Afficher les logs de tous les services
	$(COMPOSE) logs -f

logs-probe: ## Afficher les logs de la sonde
	$(COMPOSE) logs -f probe-service

logs-alert: ## Afficher les logs du service d'alerte
	$(COMPOSE) logs -f alert-service

logs-api: ## Afficher les logs de l'API service
	$(COMPOSE) logs -f api-service

logs-frontend: ## Afficher les logs du frontend
	$(COMPOSE) logs -f frontend

ps: ## Afficher l'état des services
	@echo "📋 État des services:"
	@$(COMPOSE) ps

health: ## Vérifier la santé de tous les services
	@echo "🏥 Vérification de la santé des services..."
	@echo ""
	@echo "🔍 Probe Service:"
	@curl -s http://localhost:3000/health | jq '.' || echo "❌ Service non accessible"
	@echo ""
	@echo "🚨 Alert Service:"
	@curl -s http://localhost:4000/health | jq '.' || echo "❌ Service non accessible"
	@echo ""
	@echo "📡 API Service:"
	@curl -s http://localhost:5000/health | jq '.' || echo "❌ Service non accessible"
	@echo ""
	@echo "🌐 Frontend:"
	@curl -s http://localhost:8080 > /dev/null && echo "✅ Service accessible" || echo "❌ Service non accessible"
	@echo ""
	@echo "📈 Prometheus:"
	@curl -s http://localhost:9090/-/healthy || echo "❌ Service non accessible"
	@echo ""

test: ## Exécuter les tests fonctionnels
	@echo "🧪 Tests fonctionnels..."
	@echo ""
	@echo "1️⃣  Test de la sonde:"
	@curl -s http://localhost:3000/targets | jq '.'
	@echo ""
	@echo "2️⃣  Test des métriques:"
	@curl -s http://localhost:3000/metrics | grep uptime_check | head -5
	@echo ""
	@echo "3️⃣  Test des statistiques d'alerte:"
	@curl -s http://localhost:4000/stats | jq '.'
	@echo ""

simulate-down: ## Simuler une panne (arrêter une URL surveillée)
	@echo "💥 Simulation d'une panne..."
	@echo "Arrêtez manuellement un service surveillé ou ajoutez une URL invalide"
	@echo "⏳ Vérifier Mailhog: http://localhost:8025"

simulate-up: ## Restaurer après simulation de panne
	@echo "✅ Restauration du service..."
	@echo "Réactivez le service ou corrigez l'URL"

clean: ## Nettoyer complètement (supprime volumes et images)
	@echo "🧹 Nettoyage complet..."
	$(COMPOSE) down -v --rmi all --remove-orphans
	@echo "✅ Nettoyage terminé !"

clean-light: ## Nettoyer sans supprimer les volumes
	@echo "🧹 Nettoyage léger..."
	$(COMPOSE) down
	@echo "✅ Nettoyage terminé !"

rebuild: ## Rebuild et redémarrer tous les services
	@echo "🔨 Rebuild complet..."
	$(COMPOSE) down
	$(COMPOSE) build --no-cache
	$(COMPOSE) up -d
	@echo "✅ Rebuild terminé !"

urls: ## Afficher les URLs d'accès
	@echo "🌐 URLs d'accès aux services:"
	@echo ""
	@echo "  🌐 Frontend:           http://localhost:8080"
	@echo "  📡 API Service:        http://localhost:5000"
	@echo "  🔍 Probe Service:      http://localhost:3000"
	@echo "  🚨 Alert Service:      http://localhost:4000"
	@echo "  📈 Prometheus:         http://localhost:9090"
	@echo "  📊 Grafana:            http://localhost:3001 (admin/admin)"
	@echo "  📧 Mailhog:            http://localhost:8025"
	@echo "  🐳 cAdvisor:           http://localhost:8081"
	@echo ""

stats: ## Afficher les statistiques Docker
	@echo "📊 Statistiques des conteneurs:"
	@docker stats --no-stream

backup: ## Sauvegarder les volumes Prometheus et Grafana
	@echo "💾 Sauvegarde des volumes..."
	@mkdir -p backups
	@docker run --rm -v b3_in_docker_02_prometheus-data:/data -v $(PWD)/backups:/backup alpine tar czf /backup/prometheus-backup-$$(date +%Y%m%d-%H%M%S).tar.gz -C /data .
	@docker run --rm -v b3_in_docker_02_grafana-data:/data -v $(PWD)/backups:/backup alpine tar czf /backup/grafana-backup-$$(date +%Y%m%d-%H%M%S).tar.gz -C /data .
	@echo "✅ Sauvegarde terminée dans ./backups/"

dev: ## Mode développement (logs en direct)
	@echo "🔧 Mode développement..."
	$(COMPOSE) up

install: ## Installation complète (build + up)
	@echo "📦 Installation complète de l'écosystème..."
	@make build
	@make up
	@echo ""
	@echo "✅ Installation terminée !"
	@echo ""
	@make urls
