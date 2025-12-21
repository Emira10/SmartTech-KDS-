const db = require('../src/db');

// Get all settings
const getAll = (req, res) => {
    db.all('SELECT key, value FROM settings ORDER BY key ASC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Data backup (export all tables)
const getBackup = (req, res) => {
    const tables = ['categories', 'customers', 'products', 'sales', 'settings', 'company'];
    const backup = { timestamp: new Date().toISOString(), data: {} };
    let remaining = tables.length;
    let hasError = false;
    tables.forEach(t => {
        db.all(`SELECT * FROM ${t}`, [], (err, rows) => {
            if (hasError) return; // already failed
            if (err) {
                hasError = true;
                return res.status(500).json({ error: err.message });
            }
            backup.data[t] = rows;
            remaining--;
            if (remaining === 0) {
                res.json(backup);
            }
        });
    });
};

// Get specific setting
const getByKey = (req, res) => {
    db.get('SELECT key, value FROM settings WHERE key = ?', [req.params.key], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'not found' });
        res.json(row);
    });
};

// Create or update setting
const create = (req, res) => {
    const { key, value } = req.body || {};
    if (!key) {
        return res.status(400).json({ error: 'key is required' });
    }

    const sql = 'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value';
    db.run(sql, [key, value ?? null], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ key, value: value ?? null });
    });
};

// Delete setting
const delete_ = (req, res) => {
    db.run('DELETE FROM settings WHERE key = ?', [req.params.key], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'not found' });
        res.json({ ok: true });
    });
};

module.exports = {
    getAll,
    getBackup,
    getByKey,
    create,
    delete_
};
