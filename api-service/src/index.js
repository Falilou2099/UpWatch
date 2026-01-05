const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, '../data/urls.json');

// Middleware
app.use(cors());
app.use(express.json());

// Initialiser le fichier de données
async function initDataFile() {
  try {
    const dataDir = path.dirname(DATA_FILE);
    await fs.mkdir(dataDir, { recursive: true });
    
    try {
      await fs.access(DATA_FILE);
    } catch {
      // Fichier n'existe pas, créer avec des données par défaut
      const defaultData = {
        urls: [
          { id: 1, name: 'Google', url: 'https://www.google.com', active: true, createdAt: new Date().toISOString() },
          { id: 2, name: 'GitHub', url: 'https://github.com', active: true, createdAt: new Date().toISOString() }
        ]
      };
      await fs.writeFile(DATA_FILE, JSON.stringify(defaultData, null, 2));
    }
  } catch (error) {
    console.error('Erreur lors de l\'initialisation du fichier de données:', error);
  }
}

// Lire les URLs
async function readUrls() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Erreur lors de la lecture des URLs:', error);
    return { urls: [] };
  }
}

// Écrire les URLs
async function writeUrls(data) {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Erreur lors de l\'écriture des URLs:', error);
    throw error;
  }
}

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'api-service',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// GET - Récupérer toutes les URLs
app.get('/api/urls', async (req, res) => {
  try {
    const data = await readUrls();
    res.json(data.urls);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des URLs' });
  }
});

// GET - Récupérer une URL par ID
app.get('/api/urls/:id', async (req, res) => {
  try {
    const data = await readUrls();
    const url = data.urls.find(u => u.id === parseInt(req.params.id));
    
    if (!url) {
      return res.status(404).json({ error: 'URL non trouvée' });
    }
    
    res.json(url);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'URL' });
  }
});

// POST - Créer une nouvelle URL
app.post('/api/urls', async (req, res) => {
  try {
    const { name, url, active = true } = req.body;
    
    // Validation
    if (!name || !url) {
      return res.status(400).json({ error: 'Le nom et l\'URL sont requis' });
    }
    
    // Validation de l'URL
    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: 'URL invalide' });
    }
    
    const data = await readUrls();
    
    // Vérifier la limite de 10 URLs
    if (data.urls.length >= 10) {
      return res.status(400).json({ error: 'Limite de 10 URLs atteinte' });
    }
    
    // Générer un nouvel ID
    const newId = data.urls.length > 0 ? Math.max(...data.urls.map(u => u.id)) + 1 : 1;
    
    const newUrl = {
      id: newId,
      name,
      url,
      active,
      createdAt: new Date().toISOString()
    };
    
    data.urls.push(newUrl);
    await writeUrls(data);
    
    res.status(201).json(newUrl);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création de l\'URL' });
  }
});

// PUT - Mettre à jour une URL
app.put('/api/urls/:id', async (req, res) => {
  try {
    const { name, url, active } = req.body;
    const data = await readUrls();
    const index = data.urls.findIndex(u => u.id === parseInt(req.params.id));
    
    if (index === -1) {
      return res.status(404).json({ error: 'URL non trouvée' });
    }
    
    // Validation de l'URL si fournie
    if (url) {
      try {
        new URL(url);
      } catch {
        return res.status(400).json({ error: 'URL invalide' });
      }
    }
    
    // Mettre à jour les champs
    if (name !== undefined) data.urls[index].name = name;
    if (url !== undefined) data.urls[index].url = url;
    if (active !== undefined) data.urls[index].active = active;
    data.urls[index].updatedAt = new Date().toISOString();
    
    await writeUrls(data);
    
    res.json(data.urls[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'URL' });
  }
});

// DELETE - Supprimer une URL
app.delete('/api/urls/:id', async (req, res) => {
  try {
    const data = await readUrls();
    const index = data.urls.findIndex(u => u.id === parseInt(req.params.id));
    
    if (index === -1) {
      return res.status(404).json({ error: 'URL non trouvée' });
    }
    
    const deletedUrl = data.urls.splice(index, 1)[0];
    await writeUrls(data);
    
    res.json({ message: 'URL supprimée avec succès', url: deletedUrl });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'URL' });
  }
});

// Statistiques
app.get('/api/stats', async (req, res) => {
  try {
    const data = await readUrls();
    res.json({
      total: data.urls.length,
      active: data.urls.filter(u => u.active).length,
      inactive: data.urls.filter(u => !u.active).length,
      maxUrls: 10,
      remaining: 10 - data.urls.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

// Démarrage du serveur
async function startServer() {
  await initDataFile();
  
  app.listen(PORT, () => {
    console.log(`🚀 API Service démarré sur le port ${PORT}`);
    console.log(`📁 Fichier de données: ${DATA_FILE}`);
    console.log(`🔗 API disponible sur http://localhost:${PORT}/api/urls`);
  });
}

startServer();

// Gestion propre de l'arrêt
process.on('SIGTERM', () => {
  console.log('🛑 Arrêt du service...');
  process.exit(0);
});
