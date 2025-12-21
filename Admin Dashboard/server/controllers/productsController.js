const db = require('../src/db');

// Get all products (with pagination and sorting)
const getAll = (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const sortBy = req.query.sortBy || 'id';
    const sortOrder = req.query.sortOrder === 'desc' ? 'DESC' : 'ASC';
    const offset = (page - 1) * limit;

    // Validate sortBy to prevent SQL injection
    const allowedSortColumns = ['id', 'name', 'category_id', 'price', 'cost', 'stock', 'is_active', 'created_at'];
    const validSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'id';

    // Get total count
    db.get('SELECT COUNT(*) as total FROM products', [], (err, countRow) => {
        if (err) return res.status(500).json({ error: err.message });

        const total = countRow.total;
        const totalPages = Math.ceil(total / limit);

        // Get paginated and sorted results
        const sql = `SELECT id, name, category_id, price, cost, stock, is_active, description, created_at 
                     FROM products 
                     ORDER BY ${validSortBy} ${sortOrder} 
                     LIMIT ? OFFSET ?`;

        db.all(sql, [limit, offset], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({
                data: rows,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages
                },
                sorting: {
                    sortBy: validSortBy,
                    sortOrder: sortOrder.toLowerCase()
                }
            });
        });
    });
};

// Get product statistics
const getStats = (req, res) => {
    const stats = {};

    // Total products
    db.get('SELECT COUNT(*) as total FROM products', [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        stats.totalProducts = row.total;

        // Active products
        db.get('SELECT COUNT(*) as active FROM products WHERE is_active = 1', [], (err2, row2) => {
            if (err2) return res.status(500).json({ error: err2.message });
            stats.activeProducts = row2.active;
            stats.inactiveProducts = stats.totalProducts - stats.activeProducts;

            // Low stock products (stock <= 10)
            db.get('SELECT COUNT(*) as low_stock FROM products WHERE stock <= 10', [], (err3, row3) => {
                if (err3) return res.status(500).json({ error: err3.message });
                stats.lowStockProducts = row3.low_stock;

                // Total inventory value (price * stock)
                db.get('SELECT SUM(price * stock) as inventory_value FROM products', [], (err4, row4) => {
                    if (err4) return res.status(500).json({ error: err4.message });
                    stats.totalInventoryValue = row4.inventory_value || 0;

                    // Total stock quantity
                    db.get('SELECT SUM(stock) as total_stock FROM products', [], (err5, row5) => {
                        if (err5) return res.status(500).json({ error: err5.message });
                        stats.totalStock = row5.total_stock || 0;

                        // Average product price
                        db.get('SELECT AVG(price) as avg_price FROM products', [], (err6, row6) => {
                            if (err6) return res.status(500).json({ error: err6.message });
                            stats.averagePrice = row6.avg_price || 0;

                            res.json(stats);
                        });
                    });
                });
            });
        });
    });
};

// Create new product
const create = (req, res) => {
    const { name, category_id, price, cost, stock, is_active, description } = req.body || {};
    if (!name || price === undefined || price === null) {
        return res.status(400).json({ error: 'name and price are required' });
    }

    const sql = 'INSERT INTO products (name, category_id, price, cost, stock, is_active, description) VALUES (?, ?, ?, ?, ?, ?, ?)';
    db.run(sql, [name, category_id ?? null, price, cost ?? 0, stock ?? 0, is_active ?? 1, description ?? null], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({
            id: this.lastID,
            name,
            category_id: category_id ?? null,
            price,
            cost: cost ?? 0,
            stock: stock ?? 0,
            is_active: is_active ?? 1,
            description: description ?? null
        });
    });
};

// Update product
const update = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: 'invalid id' });
    }

    const { name, category_id, price, cost, stock, is_active, description } = req.body || {};
    if (!name || price === undefined || price === null) {
        return res.status(400).json({ error: 'name and price are required' });
    }

    const sql = 'UPDATE products SET name = ?, category_id = ?, price = ?, cost = ?, stock = ?, is_active = ?, description = ? WHERE id = ?';
    db.run(sql, [name, category_id ?? null, price, cost ?? 0, stock ?? 0, is_active ?? 1, description ?? null, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'not found' });
        res.json({
            id,
            name,
            category_id: category_id ?? null,
            price,
            cost: cost ?? 0,
            stock: stock ?? 0,
            is_active: is_active ?? 1,
            description: description ?? null
        });
    });
};

// Delete product
const delete_ = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: 'invalid id' });
    }

    db.run('DELETE FROM products WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'not found' });
        res.json({ ok: true });
    });
};

// Get sales by product (for bar chart)
const getSalesByProduct = (req, res) => {
    const sql = `
        SELECT 
            p.name as product_name,
            COUNT(s.id) as total_sales,
            SUM(s.quantity) as total_quantity
        FROM products p
        LEFT JOIN sales s ON p.id = s.product_id
        GROUP BY p.id, p.name
        ORDER BY total_quantity DESC
        LIMIT 10
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Get sales by category (for pie chart)
const getSalesByCategory = (req, res) => {
    const sql = `
        SELECT 
            c.name as category_name,
            COUNT(s.id) as total_sales,
            SUM(s.quantity) as total_quantity,
            SUM(s.total_price) as total_revenue
        FROM categories c
        LEFT JOIN products p ON c.id = p.category_id
        LEFT JOIN sales s ON p.id = s.product_id
        GROUP BY c.id, c.name
        HAVING total_quantity > 0
        ORDER BY total_quantity DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

module.exports = {
    getAll,
    getStats,
    create,
    update,
    delete_,
    getSalesByProduct,
    getSalesByCategory
};
