const db = require('../src/db');

// Get all customers (with optional stats)
const getAll = (req, res) => {
    const withStats = req.query.withStats === 'true';

    if (!withStats) {
        db.all('SELECT id, full_name, email, phone, address, created_at FROM customers ORDER BY id ASC', [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
        return;
    }

    // Get customers with purchase statistics
    const sql = `
        SELECT 
            c.id,
            c.full_name,
            c.email,
            c.phone,
            c.address,
            c.created_at,
            COUNT(s.id) as total_orders,
            COALESCE(SUM(s.quantity), 0) as total_items,
            COALESCE(SUM(s.total_price), 0) as total_spent
        FROM customers c
        LEFT JOIN sales s ON c.id = s.customer_id
        GROUP BY c.id, c.full_name, c.email, c.phone, c.address, c.created_at
        ORDER BY total_spent DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Get customer orders
const getOrders = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: 'invalid id' });
    }

    const sql = `
        SELECT 
            s.id,
            s.product_id,
            p.name as product_name,
            s.quantity,
            s.total_price,
            s.sale_date
        FROM sales s
        JOIN products p ON s.product_id = p.id
        WHERE s.customer_id = ?
        ORDER BY s.sale_date DESC
    `;

    db.all(sql, [id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Create new customer
const create = (req, res) => {
    const { full_name, email, phone, address } = req.body || {};
    if (!full_name) {
        return res.status(400).json({ error: 'full_name is required' });
    }

    const sql = 'INSERT INTO customers (full_name, email, phone, address) VALUES (?, ?, ?, ?)';
    db.run(sql, [full_name, email ?? null, phone ?? null, address ?? null], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({
            id: this.lastID,
            full_name,
            email: email ?? null,
            phone: phone ?? null,
            address: address ?? null
        });
    });
};

// Delete customer
const delete_ = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: 'invalid id' });
    }

    db.run('DELETE FROM customers WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'not found' });
        res.json({ ok: true });
    });
};

// Get new customers per month (for line chart)
const getNewPerMonth = (req, res) => {
    const sql = `
        SELECT 
            strftime('%Y-%m', created_at) as month,
            COUNT(*) as new_customers
        FROM customers
        GROUP BY strftime('%Y-%m', created_at)
        ORDER BY month ASC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Get customer types: new vs returning (for pie chart)
const getCustomerTypes = (req, res) => {
    const sql = `
        SELECT 
            CASE 
                WHEN order_count = 1 THEN 'Yeni Müşteri'
                ELSE 'Tekrar Eden Müşteri'
            END as customer_type,
            COUNT(*) as count
        FROM (
            SELECT 
                c.id,
                COUNT(s.id) as order_count
            FROM customers c
            LEFT JOIN sales s ON c.id = s.customer_id
            GROUP BY c.id
        )
        WHERE order_count > 0
        GROUP BY customer_type
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Get top purchasing cities/regions (for bar chart)
const getTopRegions = (req, res) => {
    const limit = parseInt(req.query.limit) || 10;

    const sql = `
        SELECT 
            CASE 
                WHEN address IS NULL OR address = '' THEN 'Belirtilmemiş'
                ELSE address
            END as region,
            COUNT(DISTINCT c.id) as customer_count,
            COUNT(s.id) as total_orders,
            COALESCE(SUM(s.total_price), 0) as total_revenue
        FROM customers c
        LEFT JOIN sales s ON c.id = s.customer_id
        GROUP BY region
        ORDER BY total_revenue DESC
        LIMIT ?
    `;

    db.all(sql, [limit], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

module.exports = {
    getAll,
    getOrders,
    create,
    delete_,
    getNewPerMonth,
    getCustomerTypes,
    getTopRegions
};
