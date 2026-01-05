const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4000;
const SMTP_HOST = process.env.SMTP_HOST || 'mailhog';
const SMTP_PORT = process.env.SMTP_PORT || 1025;
const EMAIL_FROM = process.env.EMAIL_FROM || 'monitoring@uptime-system.local';
const EMAIL_TO = process.env.EMAIL_TO || 'admin@uptime-system.local';

// Configuration du transporteur SMTP (Mailhog)
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: false, // Mailhog n'utilise pas TLS
  tls: {
    rejectUnauthorized: false
  }
});

// Statistiques
const stats = {
  totalAlerts: 0,
  alertsByTarget: {},
  alertsByStatus: { UP: 0, DOWN: 0 },
  lastAlert: null
};

/**
 * Formate le contenu de l'email d'alerte
 */
function formatAlertEmail(alertData) {
  const { target, url, status, latency, error, timestamp } = alertData;
  
  const statusEmoji = status === 'UP' ? '✅' : '🔴';
  const statusColor = status === 'UP' ? '#28a745' : '#dc3545';
  
  const subject = `${statusEmoji} Alerte ${status} - ${target}`;
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background-color: ${statusColor};
          color: white;
          padding: 20px;
          border-radius: 5px 5px 0 0;
          text-align: center;
        }
        .content {
          background-color: #f8f9fa;
          padding: 20px;
          border: 1px solid #dee2e6;
          border-radius: 0 0 5px 5px;
        }
        .info-row {
          margin: 10px 0;
          padding: 10px;
          background-color: white;
          border-left: 3px solid ${statusColor};
        }
        .label {
          font-weight: bold;
          color: #495057;
        }
        .value {
          color: #212529;
        }
        .footer {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #dee2e6;
          font-size: 12px;
          color: #6c757d;
          text-align: center;
        }
        .error-box {
          background-color: #fff3cd;
          border: 1px solid #ffc107;
          padding: 10px;
          margin: 10px 0;
          border-radius: 3px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${statusEmoji} Alerte de Monitoring</h1>
        <h2>Statut: ${status}</h2>
      </div>
      <div class="content">
        <div class="info-row">
          <span class="label">🎯 Cible:</span>
          <span class="value">${target}</span>
        </div>
        <div class="info-row">
          <span class="label">🔗 URL:</span>
          <span class="value">${url}</span>
        </div>
        <div class="info-row">
          <span class="label">📊 Statut:</span>
          <span class="value" style="color: ${statusColor}; font-weight: bold;">${status}</span>
        </div>
        <div class="info-row">
          <span class="label">⏱️ Latence:</span>
          <span class="value">${latency}ms</span>
        </div>
        <div class="info-row">
          <span class="label">🕐 Horodatage:</span>
          <span class="value">${new Date(timestamp).toLocaleString('fr-FR')}</span>
        </div>
        ${error ? `
        <div class="error-box">
          <strong>❌ Erreur détectée:</strong><br>
          ${error}
        </div>
        ` : ''}
      </div>
      <div class="footer">
        <p>🤖 Message automatique généré par le système de monitoring</p>
        <p>Écosystème de Monitoring Distribué - B3 IN Docker</p>
      </div>
    </body>
    </html>
  `;
  
  const textContent = `
    ALERTE DE MONITORING
    ====================
    
    Statut: ${status}
    Cible: ${target}
    URL: ${url}
    Latence: ${latency}ms
    Horodatage: ${new Date(timestamp).toLocaleString('fr-FR')}
    ${error ? `\nErreur: ${error}` : ''}
    
    ---
    Message automatique généré par le système de monitoring
  `;
  
  return { subject, htmlContent, textContent };
}

/**
 * Envoie un email d'alerte
 */
async function sendEmail(alertData) {
  const { subject, htmlContent, textContent } = formatAlertEmail(alertData);
  
  try {
    const info = await transporter.sendMail({
      from: `"Uptime Monitor" <${EMAIL_FROM}>`,
      to: EMAIL_TO,
      subject: subject,
      text: textContent,
      html: htmlContent
    });
    
    console.log(`✉️  Email envoyé: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'email:', error);
    throw error;
  }
}

// Routes API
app.post('/alert', async (req, res) => {
  try {
    const alertData = req.body;
    
    // Validation des données
    if (!alertData.target || !alertData.status) {
      return res.status(400).json({
        error: 'Données d\'alerte invalides',
        message: 'Les champs target et status sont requis'
      });
    }
    
    console.log(`🚨 Alerte reçue: ${alertData.target} - ${alertData.status}`);
    
    // Envoi de l'email
    const result = await sendEmail(alertData);
    
    // Mise à jour des statistiques
    stats.totalAlerts++;
    stats.alertsByTarget[alertData.target] = (stats.alertsByTarget[alertData.target] || 0) + 1;
    stats.alertsByStatus[alertData.status] = (stats.alertsByStatus[alertData.status] || 0) + 1;
    stats.lastAlert = {
      ...alertData,
      sentAt: new Date().toISOString()
    };
    
    res.json({
      success: true,
      message: 'Alerte traitée et email envoyé',
      messageId: result.messageId,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Erreur lors du traitement de l\'alerte:', error);
    res.status(500).json({
      error: 'Erreur lors du traitement de l\'alerte',
      message: error.message
    });
  }
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'alert-service',
    uptime: process.uptime(),
    smtp: {
      host: SMTP_HOST,
      port: SMTP_PORT
    },
    timestamp: new Date().toISOString()
  });
});

app.get('/stats', (req, res) => {
  res.json({
    ...stats,
    timestamp: new Date().toISOString()
  });
});

// Test de la connexion SMTP au démarrage
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Erreur de connexion SMTP:', error);
  } else {
    console.log('✅ Serveur SMTP prêt à envoyer des emails');
  }
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚨 Alert Service démarré sur le port ${PORT}`);
  console.log(`📧 Configuration SMTP: ${SMTP_HOST}:${SMTP_PORT}`);
  console.log(`📬 Emails envoyés depuis: ${EMAIL_FROM}`);
  console.log(`📮 Emails envoyés vers: ${EMAIL_TO}`);
});

// Gestion propre de l'arrêt
process.on('SIGTERM', () => {
  console.log('🛑 Arrêt du service...');
  process.exit(0);
});
