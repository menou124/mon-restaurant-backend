const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Servir les fichiers statiques (vos pages HTML)
app.use(express.static(path.join(__dirname, 'public')));

// Import des routes
const orderRoutes = require('./routes/orders');
const contactRoutes = require('./routes/contact');

// Routes API
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);

// Route de test
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Home Touch API fonctionne ✅',
        timestamp: new Date().toISOString()
    });
});

// Page d'accueil
app.get('/', (req, res) => {
    res.send('🏠 Home Touch API - Bienvenue !');
});

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Route non trouvée' 
    });
});

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`🏠 Home Touch API démarrée sur http://localhost:${PORT}`);
    console.log('✅ Prêt à recevoir des commandes !');
});
