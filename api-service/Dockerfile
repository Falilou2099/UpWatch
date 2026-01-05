# Dockerfile Multi-stage pour l'API Service
# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copie des fichiers de dépendances
COPY package*.json ./

# Installation des dépendances (production uniquement)
RUN npm install --omit=dev

# Stage 2: Production
FROM node:20-alpine

# Création d'un utilisateur non-privilégié
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Créer le répertoire data avec les bonnes permissions
RUN mkdir -p /app/data && chown -R nodejs:nodejs /app

# Copie des dépendances depuis le builder
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules

# Copie du code source
COPY --chown=nodejs:nodejs package*.json ./
COPY --chown=nodejs:nodejs src ./src

# Créer le fichier de données par défaut
RUN echo '{"urls":[{"id":1,"name":"Google","url":"https://www.google.com","active":true,"createdAt":"2026-01-05T21:00:00.000Z"},{"id":2,"name":"GitHub","url":"https://github.com","active":true,"createdAt":"2026-01-05T21:00:00.000Z"}]}' > /app/data/urls.json && \
    chown nodejs:nodejs /app/data/urls.json

# Passage à l'utilisateur non-privilégié
USER nodejs

# Exposition du port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Démarrage de l'application
CMD ["node", "src/index.js"]
