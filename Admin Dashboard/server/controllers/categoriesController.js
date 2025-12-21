const db = require('../src/db');

// Get all categories (with optional stats and search)
const getAll = (req, res) => {
    const withStats = req.query.withStats === 'true';
    const search = req.query.search ? req.query.search.trim() : '';

    if (!withStats) {
        // Simple category list without stats
        let sql = 'SELECT id, name, description, created_at FROM categories';
        let params = [];

        if (search) {
            sql += ' WHERE name LIKE ? OR description LIKE ?';
            params = [`%${search}%`, `%${search}%`];
        }

        sql += ' ORDER BY id ASC';

        db.all(sql, params, (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
        return;
    }

    // Get categories with product count and sales stats
    let sql = `
        SELECT 
            c.id,
            c.name,
            c.description,
            c.created_at,
            COUNT(DISTINCT p.id) as product_count,
            COALESCE(SUM(s.quantity), 0) as total_sales,
            COALESCE(SUM(s.total_price), 0) as total_revenue
        FROM categories c
        LEFT JOIN products p ON c.id = p.category_id
        LEFT JOIN sales s ON p.id = s.product_id`;

    let params = [];

    if (search) {
        sql += ` WHERE c.name LIKE ? OR c.description LIKE ?`;
        params = [`%${search}%`, `%${search}%`];
    }

    sql += `
        GROUP BY c.id, c.name, c.description, c.created_at
        ORDER BY c.id ASC
    `;

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Create new category
const create = (req, res) => {
    const { name, description } = req.body || {};
    if (!name || !description) {
        return res.status(400).json({ error: 'name and description are required' });
    }

    const sql = 'INSERT INTO categories (name, description) VALUES (?, ?)';
    db.run(sql, [name, description], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, name, description });
    });
};

// Delete category
const delete_ = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: 'invalid id' });
    }

    db.run('DELETE FROM categories WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'not found' });
        res.json({ ok: true });
    });
};

module.exports = {
    getAll,
    create,
    delete_
};
