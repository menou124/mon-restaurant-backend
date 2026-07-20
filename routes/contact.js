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

// Envoyer un message
router.post('/', (req, res) => {
    const { nom, email, sujet, message } = req.body;
    
    if (!nom || !email || !sujet || !message) {
        return res.status(400).json({ 
            success: false, 
            message: 'Tous les champs sont obligatoires' 
        });
    }

    try {
        const db = readDB();
        const newMessage = {
            id: db.messages.length + 1,
            nom,
            email,
            sujet,
            message,
            date_message: new Date().toISOString(),
            lu: false
        };
        db.messages.push(newMessage);
        writeDB(db);
        
        res.status(201).json({ 
            success: true, 
            message: 'Message envoyé avec succès', 
            data: newMessage 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de l\'envoi du message' 
        });
    }
});

// Récupérer tous les messages
router.get('/', (req, res) => {
    try {
        const db = readDB();
        res.json({ success: true, data: db.messages });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la récupération des messages' 
        });
    }
});

// Marquer un message comme lu
router.put('/:id/lu', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const db = readDB();
        const msg = db.messages.find(m => m.id === id);
        
        if (!msg) {
            return res.status(404).json({ 
                success: false, 
                message: 'Message non trouvé' 
            });
        }
        
        msg.lu = true;
        writeDB(db);
        
        res.json({ 
            success: true, 
            message: 'Message marqué comme lu' 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la mise à jour' 
        });
    }
});

// Supprimer un message
router.delete('/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const db = readDB();
        const index = db.messages.findIndex(m => m.id === id);
        
        if (index === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Message non trouvé' 
            });
        }
        
        db.messages.splice(index, 1);
        writeDB(db);
        
        res.json({ 
            success: true, 
            message: 'Message supprimé' 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Erreur lors de la suppression' 
        });
    }
});

module.exports = router;
