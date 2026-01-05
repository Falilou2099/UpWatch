# 🤝 Guide de Contribution

## Bienvenue !

Merci de votre intérêt pour contribuer à l'écosystème de monitoring distribué ! Ce document vous guidera à travers le processus de contribution.

## 🎯 Types de Contributions

Nous acceptons plusieurs types de contributions :

- 🐛 **Corrections de bugs**
- ✨ **Nouvelles fonctionnalités**
- 📝 **Améliorations de la documentation**
- 🎨 **Améliorations de l'interface Grafana**
- 🧪 **Tests et validation**
- 🔧 **Optimisations de performance**

## 🚀 Démarrage Rapide

### 1. Fork et Clone

```bash
# Fork le projet sur GitHub
# Puis cloner votre fork
git clone https://github.com/votre-username/B3_IN_Docker_02.git
cd B3_IN_Docker_02
```

### 2. Configuration de l'Environnement de Développement

```bash
# Copier le fichier d'exemple
cp .env.example .env

# Lancer l'écosystème
make install

# Vérifier que tout fonctionne
make health
```

### 3. Créer une Branche

```bash
# Créer une branche pour votre fonctionnalité
git checkout -b feature/ma-nouvelle-fonctionnalite

# Ou pour un bugfix
git checkout -b fix/correction-du-bug
```

## 📋 Standards de Code

### Node.js (Probe & Alert Services)

- **Style** : Utiliser ESLint avec la config Airbnb
- **Formatage** : Prettier avec 2 espaces d'indentation
- **Conventions** :
  - Variables en `camelCase`
  - Constantes en `UPPER_SNAKE_CASE`
  - Fonctions async/await plutôt que callbacks
  - Gestion d'erreurs avec try/catch

**Exemple** :
```javascript
// ✅ Bon
async function checkTarget(target) {
  try {
    const response = await axios.get(target.url, { timeout: 10000 });
    return { status: 'up', data: response.data };
  } catch (error) {
    console.error(`Erreur lors du check de ${target.name}:`, error.message);
    return { status: 'down', error: error.message };
  }
}

// ❌ Mauvais
function checkTarget(target, callback) {
  axios.get(target.url).then(response => {
    callback(null, response);
  }).catch(err => callback(err));
}
```

### Java (Target App)

- **Style** : Google Java Style Guide
- **Formatage** : 4 espaces d'indentation
- **Conventions** :
  - Classes en `PascalCase`
  - Méthodes et variables en `camelCase`
  - Constantes en `UPPER_SNAKE_CASE`
  - Annotations Spring sur les méthodes

**Exemple** :
```java
// ✅ Bon
@RestController
public class ApiController {
    
    private static final String SERVICE_NAME = "target-app";
    
    @GetMapping("/api/status")
    public Map<String, Object> getStatus() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("service", SERVICE_NAME);
        return response;
    }
}
```

### Docker

- **Multi-stage builds** : Toujours utiliser des builds multi-stage
- **Images minimales** : Préférer Alpine Linux
- **Utilisateurs non-root** : Créer un utilisateur dédié
- **Health checks** : Toujours définir un health check

**Exemple** :
```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Runtime
FROM node:20-alpine
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
WORKDIR /app
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --chown=nodejs:nodejs . .
USER nodejs
EXPOSE 3000
CMD ["node", "src/index.js"]
```

## 🧪 Tests

### Tests Manuels

Avant de soumettre votre contribution :

```bash
# 1. Vérifier que tous les services démarrent
make up
make ps

# 2. Tester les endpoints
make health

# 3. Vérifier les logs (pas d'erreurs)
make logs

# 4. Tester le système d'alerte
make simulate-down
# Vérifier l'email dans Mailhog
make simulate-up

# 5. Vérifier Prometheus et Grafana
open http://localhost:9090/targets
open http://localhost:3001
```

### Tests de Régression

```bash
# Rebuild complet
make clean
make install

# Vérifier que tout fonctionne
make test
```

## 📝 Documentation

Toute nouvelle fonctionnalité doit être documentée :

- **README.md** : Vue d'ensemble et liens
- **ARCHITECTURE.md** : Détails techniques
- **DEPLOYMENT.md** : Instructions de déploiement
- **Code** : Commentaires JSDoc ou JavaDoc

**Exemple de documentation** :
```javascript
/**
 * Vérifie la disponibilité d'une cible via HTTP GET
 * @param {Object} target - Objet cible contenant name et url
 * @param {string} target.name - Nom de la cible
 * @param {string} target.url - URL à vérifier
 * @returns {Promise<Object>} Résultat du check avec status et duration
 * @throws {Error} Si la requête échoue après tous les retries
 */
async function checkTarget(target) {
  // ...
}
```

## 🔄 Processus de Contribution

### 1. Développement

```bash
# Faire vos modifications
vim probe-service/src/index.js

# Tester localement
make rebuild
make test
```

### 2. Commit

Utiliser des messages de commit clairs et descriptifs :

```bash
# Format : type(scope): description

# Types :
# - feat: Nouvelle fonctionnalité
# - fix: Correction de bug
# - docs: Documentation
# - style: Formatage
# - refactor: Refactoring
# - test: Tests
# - chore: Maintenance

# Exemples :
git commit -m "feat(probe): ajouter support pour les checks HTTPS avec certificats custom"
git commit -m "fix(alert): corriger l'encodage UTF-8 des emails"
git commit -m "docs(readme): ajouter section sur la configuration SMTP"
```

### 3. Push et Pull Request

```bash
# Push vers votre fork
git push origin feature/ma-nouvelle-fonctionnalite

# Créer une Pull Request sur GitHub avec :
# - Titre clair et descriptif
# - Description détaillée des changements
# - Screenshots si applicable
# - Référence aux issues liées
```

### 4. Review

- Répondre aux commentaires de review
- Faire les modifications demandées
- Re-tester après chaque modification

## 🎨 Améliorations Suggérées

Voici quelques idées de contributions :

### Fonctionnalités

- [ ] Support des checks TCP/UDP (pas seulement HTTP)
- [ ] Alertes Slack/Discord en plus des emails
- [ ] Dashboard mobile-responsive
- [ ] Export des métriques vers InfluxDB
- [ ] Authentification OAuth pour Grafana
- [ ] Tests de charge automatisés avec K6
- [ ] Support des checks avec authentification (Basic, Bearer)
- [ ] Historique des incidents avec durée de downtime

### Infrastructure

- [ ] Helm Charts pour Kubernetes
- [ ] CI/CD avec GitHub Actions
- [ ] Tests unitaires et d'intégration
- [ ] Monitoring de la stack elle-même (meta-monitoring)
- [ ] Backup automatique des volumes
- [ ] Support multi-environnement (dev, staging, prod)

### Documentation

- [ ] Tutoriels vidéo
- [ ] Exemples de configurations avancées
- [ ] Guide de migration vers Kubernetes
- [ ] Benchmarks de performance
- [ ] Comparaison avec d'autres solutions (Nagios, Zabbix)

## 🐛 Signaler un Bug

Pour signaler un bug, créer une issue avec :

**Template** :
```markdown
## Description du Bug
[Description claire et concise]

## Étapes pour Reproduire
1. Lancer `docker-compose up -d`
2. Accéder à http://localhost:3000
3. ...

## Comportement Attendu
[Ce qui devrait se passer]

## Comportement Actuel
[Ce qui se passe réellement]

## Environnement
- OS : [Linux/macOS/Windows]
- Docker version : [24.0.0]
- Docker Compose version : [2.20.0]

## Logs
```bash
docker-compose logs <service-name>
```

## Screenshots
[Si applicable]
```

## 💡 Proposer une Fonctionnalité

Pour proposer une nouvelle fonctionnalité, créer une issue avec :

**Template** :
```markdown
## Description de la Fonctionnalité
[Description claire et concise]

## Motivation
[Pourquoi cette fonctionnalité est-elle utile ?]

## Solution Proposée
[Comment l'implémenter ?]

## Alternatives Considérées
[Autres approches possibles]

## Exemples d'Utilisation
```bash
# Exemple de commande ou code
```
```

## 📜 Code de Conduite

- 🤝 Respecter tous les contributeurs
- 💬 Communiquer de manière constructive
- 🎯 Rester focalisé sur le projet
- 📚 Partager les connaissances
- 🙏 Être patient et bienveillant

## 📞 Contact

- **Issues GitHub** : Pour les bugs et fonctionnalités
- **Discussions GitHub** : Pour les questions générales
- **Email** : [votre-email] pour les questions privées

## 🎓 Ressources

- [Documentation Docker](https://docs.docker.com/)
- [Documentation Prometheus](https://prometheus.io/docs/)
- [Documentation Grafana](https://grafana.com/docs/)
- [Best Practices Node.js](https://github.com/goldbergyoni/nodebestpractices)
- [Spring Boot Best Practices](https://spring.io/guides)

---

**Merci de contribuer à l'écosystème de monitoring distribué ! 🚀**
