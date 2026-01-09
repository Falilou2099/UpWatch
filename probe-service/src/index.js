const express = require('express');
const axios = require('axios');
const promClient = require('prom-client');

const app = express();
const PORT = process.env.PORT || 3000;
const ALERT_SERVICE_URL = process.env.ALERT_SERVICE_URL || 'http://alert-service:4000';
const API_SERVICE_URL = process.env.API_SERVICE_URL || 'http://api-service:5000';

// Configuration du registre Prometheus
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

// Métriques personnalisées
const uptimeCheckStatus = new promClient.Gauge({
  name: 'uptime_check_status',
  help: 'Statut de disponibilité de la cible (1=UP, 0=DOWN)',
  labelNames: ['target', 'status'],
  registers: [register]
});

const uptimeCheckDuration = new promClient.Gauge({
  name: 'uptime_check_duration_ms',
  help: 'Latence de réponse en millisecondes',
  labelNames: ['target'],
  registers: [register]
});

const uptimeCheckTotal = new promClient.Counter({
  name: 'uptime_check_total',
  help: 'Nombre total de vérifications effectuées',
  labelNames: ['target', 'status'],
  registers: [register]
});

// État des cibles (pour détecter les changements)
const targetStates = new Map();

/**
 * Récupère les URLs depuis l'API Service
 */
async function fetchTargets() {
  try {
    const response = await axios.get(`${API_SERVICE_URL}/api/urls`, {
      timeout: 5000
    });
    
    // Filtrer uniquement les URLs actives et les transformer au format attendu
    return response.data
      .filter(url => url.active)
      .map(url => ({
        name: url.name,
        url: url.url,
        type: 'user-defined',
        id: url.id
      }));
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des URLs:', error.message);
    return [];
  }
}

/**
 * Envoie une alerte au service d'alerte
 */
async function sendAlert(target, status, latency, error) {
  try {
    await axios.post(`${ALERT_SERVICE_URL}/alert`, {
      target: target.name,
      url: target.url,
      status,
      latency,
      error: error || null,
      timestamp: new Date().toISOString()
    }, {
      timeout: 5000
    });
    console.log(`✉️  Alerte envoyée pour ${target.name} (${status})`);
  } catch (err) {
    console.error(`❌ Erreur lors de l'envoi de l'alerte pour ${target.name}:`, err.message);
  }
}

/**
 * Vérifie la disponibilité d'une cible
 */
async function checkTarget(target) {
  const startTime = Date.now();
  let status = 'down';
  let statusCode = 0;
  let error = null;

  try {
    const response = await axios.get(target.url, {
      timeout: 10000,
      validateStatus: (status) => status < 500 // Accepter les codes < 500
    });
    
    statusCode = response.status;

    
    
    if (response.status >= 200 && response.status < 400) {
      status = 'up';
    }else if (response.status >= 400 && response.status < 503) {
      status = 'warning';
    }else {
      status = 'down';
    }
  } catch (err) {
    error = err.message;
    console.error(`❌ Erreur lors du check de ${target.name}:`, err.message);
  }

  const duration = Date.now() - startTime;

  // Mise à jour des métriques Prometheus
  uptimeCheckStatus.set(
    { target: target.name, status },
    status === 'up' ? 1 : 0
  );
  
  uptimeCheckDuration.set(
    { target: target.name },
    duration
  );
  
  uptimeCheckTotal.inc({
    target: target.name,
    status
  });

  // Détection de changement d'état et envoi d'alerte
  const previousState = targetStates.get(target.name);
  const currentState = status === 'up';

  if (previousState !== undefined && previousState !== currentState) {
    // Changement d'état détecté
    if (!currentState) {
      // La cible est tombée
      await sendAlert(target, 'DOWN', duration, error);
    } else {
      // La cible est revenue
      await sendAlert(target, 'UP', duration, null);
    }
  } else if (previousState === undefined && !currentState) {
    // Premier check et la cible est down
    await sendAlert(target, 'DOWN', duration, error);
  }

  targetStates.set(target.name, currentState);

  console.log(`🔍 Check ${target.name}: ${status.toUpperCase()} (${duration}ms) [${statusCode}]`);
  
  return { target: target.name, status, duration, statusCode, error };
}

/**
 * Boucle de monitoring
 */
async function monitoringLoop() {
  console.log('🚀 Démarrage de la boucle de monitoring...');
  
  async function runChecks() {
    // Récupérer les URLs depuis l'API
    const targets = await fetchTargets();
    
    if (targets.length === 0) {
      console.log('⚠️  Aucune URL active à surveiller');
      return;
    }
    
    console.log(`📋 Surveillance de ${targets.length} URL(s)`);
    
    // Vérifier chaque cible
    for (const target of targets) {
      await checkTarget(target);
    }
  }
  
  // Exécution immédiate au démarrage
  await runChecks();

  // Puis toutes les 30 secondes
  setInterval(runChecks, 30000);
}

// Routes API
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'probe-service',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end(err);
  }
});

app.get('/targets', async (req, res) => {
  try {
    const targets = await fetchTargets();
    const targetStatus = targets.map(target => ({
      name: target.name,
      url: target.url,
      type: target.type,
      isUp: targetStates.get(target.name) || false
    }));
    
    res.json({
      targets: targetStatus,
      totalTargets: targets.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des cibles' });
  }
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`📊 Probe Service démarré sur le port ${PORT}`);
  console.log(`📈 Métriques disponibles sur http://localhost:${PORT}/metrics`);
  console.log(`🔗 API Service: ${API_SERVICE_URL}`);
  
  // Démarrage de la boucle de monitoring
  monitoringLoop();
});

// Gestion propre de l'arrêt
process.on('SIGTERM', () => {
  console.log('🛑 Arrêt du service...');
  process.exit(0);
});
