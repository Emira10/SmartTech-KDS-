const express = require('express');
const router = express.Router();
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Open existing database directly (do not rely on db.js per user instruction)
const dbPath = path.join(__dirname, '..', 'data', 'app.db');
const db = new sqlite3.Database(dbPath);

// Get company details (single row id=1)
router.get('/', (req, res) => {
    db.get('SELECT id, name, address, tax_number, phone, website, updated_at FROM company WHERE id = 1', [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'not found' });
        res.json(row);
    });
});

// Update company details (upsert row id=1)
router.put('/', (req, res) => {
    const { name, address, tax_number, phone, website } = req.body || {};
    // Ensure row exists
    db.get('SELECT id FROM company WHERE id = 1', [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        const doUpdate = () => {
            db.run(`UPDATE company SET 
                name = COALESCE(?, name),
                address = COALESCE(?, address),
                tax_number = COALESCE(?, tax_number),
                phone = COALESCE(?, phone),
                website = COALESCE(?, website),
                updated_at = CURRENT_TIMESTAMP
                WHERE id = 1`, [name, address, tax_number, phone, website], function (updateErr) {
                if (updateErr) return res.status(500).json({ error: updateErr.message });
                db.get('SELECT id, name, address, tax_number, phone, website, updated_at FROM company WHERE id = 1', [], (e, updated) => {
                    if (e) return res.status(500).json({ error: e.message });
                    res.json(updated);
                });
            });
        };
        if (!row) {
            db.run('INSERT INTO company (id, name, address, tax_number, phone, website) VALUES (1, ?, ?, ?, ?, ?)', [name || '', address || '', tax_number || '', phone || '', website || ''], (insErr) => {
                if (insErr) return res.status(500).json({ error: insErr.message });
                doUpdate();
            });
        } else {
            doUpdate();
        }
    });
});

module.exports = router;