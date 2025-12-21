const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'data', 'app.db');
const db = new Database(dbPath);

console.log('🔄 Adding company_id foreign keys to connect all tables...\n');

try {
    // Add company_id to categories
    try {
        db.exec(`ALTER TABLE categories ADD COLUMN company_id INTEGER REFERENCES company(id)`);
        db.exec(`UPDATE categories SET company_id = 1 WHERE company_id IS NULL`);
        console.log('✅ Added company_id to categories');
    } catch (err) {
        console.log('⚠️  categories.company_id already exists or error:', err.message);
    }

    // Add company_id to customers
    try {
        db.exec(`ALTER TABLE customers ADD COLUMN company_id INTEGER REFERENCES company(id)`);
        db.exec(`UPDATE customers SET company_id = 1 WHERE company_id IS NULL`);
        console.log('✅ Added company_id to customers');
    } catch (err) {
        console.log('⚠️  customers.company_id already exists or error:', err.message);
    }

    // Add company_id to products
    try {
        db.exec(`ALTER TABLE products ADD COLUMN company_id INTEGER REFERENCES company(id)`);
        db.exec(`UPDATE products SET company_id = 1 WHERE company_id IS NULL`);
        console.log('✅ Added company_id to products');
    } catch (err) {
        console.log('⚠️  products.company_id already exists or error:', err.message);
    }

    // Add company_id to sales
    try {
        db.exec(`ALTER TABLE sales ADD COLUMN company_id INTEGER REFERENCES company(id)`);
        db.exec(`UPDATE sales SET company_id = 1 WHERE company_id IS NULL`);
        console.log('✅ Added company_id to sales');
    } catch (err) {
        console.log('⚠️  sales.company_id already exists or error:', err.message);
    }

    // Add company_id to settings (for multi-company support)
    try {
        db.exec(`ALTER TABLE settings ADD COLUMN company_id INTEGER REFERENCES company(id)`);
        db.exec(`UPDATE settings SET company_id = 1 WHERE company_id IS NULL`);
        console.log('✅ Added company_id to settings');
    } catch (err) {
        console.log('⚠️  settings.company_id already exists or error:', err.message);
    }

    console.log('\n🎉 Migration complete! All tables now connected to company table.');
    console.log('📝 Run the export script again to see the new structure.');
} finally {
    db.close();
}
