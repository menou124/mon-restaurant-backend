const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const dbPath = path.join(__dirname, '../database/db.json');

// Lire la base de données
function readDB() {
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return { orders: [], messages: [] };
    }
}

// Écrire dans la base de données
function writeDB(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// Créer une commande
router.post('/', (req, res) => {
    const { nom, email, telephone, plat, quantite, adresse, instructions, total } = req.body;
    
    if (!nom || !email || !telephone || !plat || !quantite || !adresse || !total) {
        return res.status(400).json({ 
            success: false, 
            message: 'Tous les champs sont obligatoires' 
        });
    }

    try {
        const db = readDB();
        const newOrder = {
            id: db.orders.length + 1,
            nom,
            email,
            telephone,
            plat,
            quantite,
            adresse,
            instructions: instructions || '',
            total,
            statut: 'en_attente',
            date_commande: new Date().toISOString()
        };
        db.orders.push(newOrder);
        writeDB(db);
        
        res.status(201).json({ 
            success: true, 
            message: 'Commande créée avec succès', 
            data: newOrder 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la création de la commande' 
        });
    }
});

// Récupérer toutes les commandes
router.get('/', (req, res) => {
    try {
        const db = readDB();
        res.json({ success: true, data: db.orders });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la récupération des commandes' 
        });
    }
});

// Récupérer une commande par ID
router.get('/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const db = readDB();
        const order = db.orders.find(o => o.id === id);
        
        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Commande non trouvée' 
            });
        }
        res.json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la récupération de la commande' 
        });
    }
});

// Mettre à jour le statut
router.put('/:id/statut', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const { statut } = req.body;
        const statutsValides = ['en_attente', 'en_preparation', 'livre', 'annule'];
        
        if (!statut || !statutsValides.includes(statut)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Statut invalide' 
            });
        }

        const db = readDB();
        const order = db.orders.find(o => o.id === id);
        
        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Commande non trouvée' 
            });
        }
        
        order.statut = statut;
        writeDB(db);
        
        res.json({ 
            success: true, 
            message: 'Statut mis à jour', 
            data: { id, statut } 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la mise à jour' 
        });
    }
});

// Supprimer une commande
router.delete('/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const db = readDB();
        const index = db.orders.findIndex(o => o.id === id);
        
        if (index === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Commande non trouvée' 
            });
        }
        
        db.orders.splice(index, 1);
        writeDB(db);
        
        res.json({ 
            success: true, 
            message: 'Commande supprimée' 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la suppression' 
        });
    }
});

module.exports = router;
