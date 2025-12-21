const db = require('../src/db');

// Get all sales (for profit calculations)
const getAll = (req, res) => {
    const sql = `
        SELECT 
            s.id,
            s.product_id,
            s.customer_id,
            s.quantity,
            s.total_price,
            s.sale_date,
            p.name as product_name,
            p.price,
            p.cost,
            c.full_name as customer_name
        FROM sales s
        LEFT JOIN products p ON s.product_id = p.id
        LEFT JOIN customers c ON s.customer_id = c.id
        ORDER BY s.sale_date DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

module.exports = {
    getAll
};
