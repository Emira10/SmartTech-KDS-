const db = require('../src/db');

// Get top selling products
const getTopProducts = (req, res) => {
    const limit = req.query.limit ? parseInt(req.query.limit) : 5;
    const sql = `
        SELECT 
            p.id,
            p.name,
            SUM(s.quantity) as total_quantity,
            SUM(s.total_price) as total_revenue
        FROM sales s
        JOIN products p ON s.product_id = p.id
        GROUP BY p.id, p.name
        ORDER BY total_quantity DESC
        LIMIT ?
    `;
    db.all(sql, [limit], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Get monthly sales
const getMonthlySales = (req, res) => {
    const sql = `
        SELECT 
            strftime('%Y-%m', sale_date) as month,
            SUM(total_price) as total_sales,
            SUM(quantity) as total_sold,
            COUNT(*) as sale_count
        FROM sales
        GROUP BY strftime('%Y-%m', sale_date)
        ORDER BY month ASC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Get low stock products
const getLowStockProducts = (req, res) => {
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const sql = `
        SELECT 
            p.id,
            p.name,
            p.stock,
            c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.stock <= 10
        ORDER BY p.stock ASC
        LIMIT ?
    `;

    db.all(sql, [limit], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Get yearly comparison
const getYearlyComparison = (req, res) => {
    const sql = `
        SELECT 
            strftime('%Y', sale_date) as year,
            strftime('%m', sale_date) as month,
            SUM(total_price) as total_sales
        FROM sales
        GROUP BY strftime('%Y', sale_date), strftime('%m', sale_date)
        ORDER BY year, month
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        // Transform data into year-based series
        const yearData = {};
        rows.forEach(row => {
            if (!yearData[row.year]) {
                yearData[row.year] = Array(12).fill(0);
            }
            const monthIndex = parseInt(row.month) - 1;
            yearData[row.year][monthIndex] = row.total_sales;
        });

        res.json(yearData);
    });
};

// Get inventory with analytics
const getInventory = (req, res) => {
    const search = req.query.search ? req.query.search.trim() : '';

    // Get inventory data with monthly sales average
    let sql = `
        SELECT 
            p.id,
            p.name,
            c.name as category_name,
            p.stock,
            p.price,
            p.cost,
            COUNT(DISTINCT DATE(s.sale_date)) as sales_days,
            COALESCE(SUM(s.quantity), 0) as total_sold,
            COALESCE(AVG(s.quantity), 0) as avg_sale_quantity,
            MIN(s.sale_date) as first_sale_date,
            MAX(s.sale_date) as last_sale_date
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN sales s ON p.id = s.product_id
    `;

    let params = [];

    if (search) {
        sql += ' WHERE p.name LIKE ? OR c.name LIKE ?';
        params = [`%${search}%`, `%${search}%`];
    }

    sql += `
        GROUP BY p.id, p.name, c.name, p.stock, p.price, p.cost
        ORDER BY p.stock ASC, total_sold DESC
    `;

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        // Calculate monthly sales rate for each product
        const inventory = rows.map(row => {
            const daysSinceFirstSale = row.first_sale_date
                ? Math.max(1, Math.floor((Date.now() - new Date(row.first_sale_date).getTime()) / (1000 * 60 * 60 * 24)))
                : 1;

            const monthlySalesRate = row.total_sold > 0
                ? (row.total_sold / daysSinceFirstSale) * 30
                : 0;

            const monthsOfStock = monthlySalesRate > 0
                ? row.stock / monthlySalesRate
                : 999;

            const daysUntilStockout = monthlySalesRate > 0
                ? Math.floor(row.stock / (monthlySalesRate / 30))
                : 999;

            // Determine stock status
            let stockStatus = 'Yeterli';
            let stockColor = '#4caf50';

            if (row.stock === 0) {
                stockStatus = 'Tükendi';
                stockColor = '#f44336';
            } else if (monthsOfStock < 1) {
                stockStatus = 'Kritik';
                stockColor = '#f44336';
            } else if (monthsOfStock < 3) {
                stockStatus = 'Düşük';
                stockColor = '#ff9800';
            } else if (monthsOfStock < 6) {
                stockStatus = 'Normal';
                stockColor = '#ffc107';
            }

            // Calculate suggested order quantity for 6-12 months
            const suggestedOrderMin = Math.max(0, Math.ceil(monthlySalesRate * 6 - row.stock));
            const suggestedOrderMax = Math.max(0, Math.ceil(monthlySalesRate * 12 - row.stock));

            return {
                ...row,
                monthlySalesRate: parseFloat(monthlySalesRate.toFixed(2)),
                monthsOfStock: parseFloat(monthsOfStock.toFixed(1)),
                daysUntilStockout,
                stockStatus,
                stockColor,
                suggestedOrderMin,
                suggestedOrderMax,
                suggestedOrderCost: Math.ceil((suggestedOrderMin + suggestedOrderMax) / 2) * (row.cost || row.price * 0.6)
            };
        });

        res.json(inventory);
    });
};

// Dashboard stats
const getStats = (req, res) => {
    const stats = {};
    db.get('SELECT COUNT(*) AS count FROM categories', [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        stats.categories = row ? row.count : 0;
        db.get('SELECT COUNT(*) AS count FROM customers', [], (err2, row2) => {
            if (err2) return res.status(500).json({ error: err2.message });
            stats.customers = row2 ? row2.count : 0;
            db.get('SELECT COUNT(*) AS count FROM products', [], (err3, row3) => {
                if (err3) return res.status(500).json({ error: err3.message });
                stats.products = row3 ? row3.count : 0;
                // Count low stock alerts (stock <= 10)
                db.get('SELECT COUNT(*) AS count FROM products WHERE stock <= 10', [], (err4, row4) => {
                    if (err4) return res.status(500).json({ error: err4.message });
                    stats.alerts = row4 ? row4.count : 0;
                    res.json(stats);
                });
            });
        });
    });
};

module.exports = {
    getTopProducts,
    getMonthlySales,
    getLowStockProducts,
    getYearlyComparison,
    getInventory,
    getStats
};
