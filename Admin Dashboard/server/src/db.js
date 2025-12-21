const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'app.db');

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

function init() {
    db.serialize(() => {
        db.run(
            'CREATE TABLE IF NOT EXISTS categories (\n' +
            '  id INTEGER PRIMARY KEY AUTOINCREMENT,\n' +
            '  name TEXT NOT NULL,\n' +
            '  description TEXT NOT NULL,\n' +
            '  created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n' +
            ')'
        );

        db.run(
            'CREATE TABLE IF NOT EXISTS settings (\n' +
            '  key TEXT PRIMARY KEY,\n' +
            '  value TEXT\n' +
            ')'
        );

        db.run(
            'CREATE TABLE IF NOT EXISTS customers (\n' +
            '  id INTEGER PRIMARY KEY AUTOINCREMENT,\n' +
            '  full_name TEXT NOT NULL,\n' +
            '  email TEXT,\n' +
            '  phone TEXT,\n' +
            '  address TEXT,\n' +
            '  created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n' +
            ')'
        );

        db.run(
            'CREATE TABLE IF NOT EXISTS products (\n' +
            '  id INTEGER PRIMARY KEY AUTOINCREMENT,\n' +
            '  name TEXT NOT NULL,\n' +
            '  category_id INTEGER,\n' +
            '  price REAL NOT NULL,\n' +
            '  cost REAL DEFAULT 0,\n' +
            '  stock INTEGER DEFAULT 0,\n' +
            '  is_active INTEGER DEFAULT 1,\n' +
            '  description TEXT,\n' +
            '  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,\n' +
            '  FOREIGN KEY (category_id) REFERENCES categories(id)\n' +
            ')'
        );

        // Add new columns if they don't exist (for existing databases)
        db.run('ALTER TABLE products ADD COLUMN cost REAL DEFAULT 0', () => { });
        db.run('ALTER TABLE products ADD COLUMN is_active INTEGER DEFAULT 1', () => { });

        db.run(
            'CREATE TABLE IF NOT EXISTS sales (\n' +
            '  id INTEGER PRIMARY KEY AUTOINCREMENT,\n' +
            '  product_id INTEGER NOT NULL,\n' +
            '  customer_id INTEGER,\n' +
            '  quantity INTEGER NOT NULL,\n' +
            '  total_price REAL NOT NULL,\n' +
            '  sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,\n' +
            '  FOREIGN KEY (product_id) REFERENCES products(id),\n' +
            '  FOREIGN KEY (customer_id) REFERENCES customers(id)\n' +
            ')'
        );

        // Add customer_id column to sales if it doesn't exist
        db.run('ALTER TABLE sales ADD COLUMN customer_id INTEGER', () => { });

        // Seed categories if empty
        db.get('SELECT COUNT(*) AS c FROM categories', [], (err, row) => {
            if (err) return; // ignore seeding on error
            if (row && row.c === 0) {
                const seed = [
                    ['Elektronik', 'Bilgisayar ve telefon ürünleri'],
                    ['Bilgisayar Aksesuarları', 'Klavye, mouse, USB, hard disk'],
                    ['Akıllı Cihazlar', 'Telefon, tablet, akıllı saat'],
                    ['Görüntüleme Sistemleri', 'Monitör, kamera, ekranlar'],
                    ['Ses Sistemleri', 'Hoparlör, kulaklık, mikrofon ürünleri'],
                    ['Yazıcılar ve Tarayıcılar', 'Ofis için yazıcı ve tarayıcı ekipmanları'],
                    ['Depolama Ürünleri', 'USB bellek, SSD, harici disk'],
                    ['Oyun Aksesuarları', 'Konsollar, joystick, oyun kulaklıkları'],
                    ['Ağ ve İnternet', 'Modem, router, ağ kabloları'],
                    ['Güvenlik Sistemleri', 'Kamera, alarm, akıllı kilit sistemleri'],
                    ['Enerji ve Şarj', 'Powerbank, adaptör, kablolar'],
                    ['Giyilebilir Teknoloji', 'Akıllı saat, fitness bileklikleri'],
                    ['Görüntüleme Teknolojisi', 'Monitör, projektör, ekran kartları'],
                    ['Mobil Aksesuarlar', 'Telefon kılıfları, ekran koruyucular, şarj cihazları']
                ];
                const stmt = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)');
                seed.forEach(([n, d]) => stmt.run(n, d));
                stmt.finalize();
            }
        });

        // Seed products if empty
        db.get('SELECT COUNT(*) AS c FROM products', [], (err, row) => {
            if (err) return;
            if (row && row.c === 0) {
                const productSeed = [
                    // [name, category_id, price, cost, stock, is_active, description]
                    // Elektronik (category_id: 1)
                    ['Laptop Dell XPS 15', 1, 89000, 65000, 12, 1, 'Intel Core i7, 16GB RAM, 512GB SSD, 15.6" FHD display'],
                    ['MacBook Pro M2', 1, 125000, 95000, 8, 1, 'Apple M2 chip, 16GB RAM, 512GB SSD, 14" Retina display'],
                    ['HP Pavilion Gaming', 1, 45000, 32000, 15, 1, 'Intel Core i5, 8GB RAM, 512GB SSD, GTX 1650'],

                    // Bilgisayar Aksesuarları (category_id: 2)
                    ['Logitech MX Master 3', 2, 1850, 1200, 45, 1, 'Wireless ergonomic mouse with precision scroll'],
                    ['Corsair K95 RGB', 2, 3200, 2100, 22, 1, 'Mechanical gaming keyboard with RGB backlighting'],
                    ['Seagate 2TB External HDD', 2, 1500, 950, 38, 1, 'Portable external hard drive, USB 3.0'],
                    ['SanDisk 128GB USB Flash', 2, 350, 200, 85, 1, 'High-speed USB 3.1 flash drive'],

                    // Akıllı Cihazlar (category_id: 3)
                    ['iPhone 14 Pro', 3, 35500, 28000, 25, 1, 'A16 Bionic chip, 6.1" Super Retina XDR display'],
                    ['Samsung Galaxy S23', 3, 28000, 21000, 30, 1, 'Snapdragon 8 Gen 2, 8GB RAM, 256GB storage'],
                    ['iPad Air 5th Gen', 3, 22000, 17000, 18, 1, 'M1 chip, 10.9" Liquid Retina display'],
                    ['Apple Watch Series 8', 3, 15000, 11500, 20, 1, 'GPS, Always-On Retina display, Health sensors'],

                    // Görüntüleme Sistemleri (category_id: 4)
                    ['LG 27" 4K Monitor', 4, 8500, 6200, 14, 1, 'IPS panel, 4K UHD resolution, HDR10'],
                    ['Canon EOS R6', 4, 95000, 72000, 5, 1, 'Full-frame mirrorless camera, 20MP, 4K video'],
                    ['BenQ PD2700U', 4, 12000, 8500, 10, 1, '27" 4K designer monitor with color accuracy'],

                    // Ses Sistemleri (category_id: 5)
                    ['Sony WH-1000XM5', 5, 8200, 5800, 28, 1, 'Wireless noise cancelling headphones, 30h battery'],
                    ['Bose SoundLink Revolve', 5, 4500, 3100, 35, 1, 'Portable Bluetooth speaker, 360° sound'],
                    ['Blue Yeti USB Microphone', 5, 2800, 1900, 18, 1, 'Professional USB microphone for streaming'],

                    // Depolama Ürünleri (category_id: 7)
                    ['Samsung 1TB NVMe SSD', 7, 2400, 1650, 42, 1, 'M.2 NVMe PCIe Gen4, 7000MB/s read speed'],
                    ['WD My Passport 4TB', 7, 3200, 2300, 25, 1, 'Portable external hard drive with password protection'],

                    // Oyun Aksesuarları (category_id: 8)
                    ['PlayStation 5', 8, 18000, 14000, 8, 1, 'Next-gen gaming console with 825GB SSD'],
                    ['Xbox Series X', 8, 17500, 13500, 10, 1, '4K gaming console with 1TB SSD']
                ];
                const stmt = db.prepare('INSERT INTO products (name, category_id, price, cost, stock, is_active, description) VALUES (?, ?, ?, ?, ?, ?, ?)');
                productSeed.forEach(([n, c, p, cost, s, active, d]) => stmt.run(n, c, p, cost, s, active, d));
                stmt.finalize();
            }
        });

        // Seed customers if empty
        db.get('SELECT COUNT(*) AS c FROM customers', [], (err, row) => {
            if (err) return;
            if (row && row.c === 0) {
                const customerSeed = [
                    ['Ahmet Yılmaz', 'ahmet.yilmaz@example.com', '+90 532 123 4567', 'Atatürk Cad. No:15, İstanbul'],
                    ['Ayşe Kaya', 'ayse.kaya@example.com', '+90 533 234 5678', 'İnönü Sok. No:8, Ankara'],
                    ['Mehmet Demir', 'mehmet.demir@example.com', '+90 534 345 6789', 'Cumhuriyet Bulvarı No:42, İzmir'],
                    ['Fatma Şahin', 'fatma.sahin@example.com', '+90 535 456 7890', 'Gazi Cad. No:23, Bursa'],
                    ['Ali Öztürk', 'ali.ozturk@example.com', '+90 536 567 8901', 'Kılıçarslan Mah. No:67, Antalya'],
                    ['Zeynep Arslan', 'zeynep.arslan@example.com', '+90 537 678 9012', 'Barbaros Bulvarı No:101, Adana'],
                    ['Mustafa Çelik', 'mustafa.celik@example.com', '+90 538 789 0123', 'Mithatpaşa Cad. No:34, Konya'],
                    ['Elif Aydın', 'elif.aydin@example.com', '+90 539 890 1234', 'Kazım Karabekir Cad. No:56, Gaziantep'],
                    ['Hasan Güneş', 'hasan.gunes@example.com', '+90 541 901 2345', 'Atatürk Bulvarı No:89, Kayseri'],
                    ['Merve Yıldız', 'merve.yildiz@example.com', '+90 542 012 3456', 'Fevzi Paşa Cad. No:12, Samsun']
                ];
                const stmt = db.prepare('INSERT INTO customers (full_name, email, phone, address) VALUES (?, ?, ?, ?)');
                customerSeed.forEach(([n, e, p, a]) => stmt.run(n, e, p, a));
                stmt.finalize();
            }
        });

        // Seed sales if empty
        db.get('SELECT COUNT(*) AS c FROM sales', [], (err, row) => {
            if (err) return;
            if (row && row.c === 0) {
                // Generate sales data for products with customer assignments
                const now = new Date();
                const sixMonthsAgo = new Date(now.getTime() - (180 * 24 * 60 * 60 * 1000)); // 6 months ago (2025)
                const eighteenMonthsAgo = new Date(now.getTime() - (540 * 24 * 60 * 60 * 1000)); // 18 months ago (for 2024 data)

                // Random date generator for 2025 (last 6 months)
                const randomDate2025 = () => {
                    const timestamp = sixMonthsAgo.getTime() + Math.random() * (now.getTime() - sixMonthsAgo.getTime());
                    return new Date(timestamp).toISOString();
                };

                // Random date generator for 2024 (full year)
                const randomDate2024 = () => {
                    const start2024 = new Date('2024-01-01').getTime();
                    const end2024 = new Date('2024-12-31').getTime();
                    const timestamp = start2024 + Math.random() * (end2024 - start2024);
                    return new Date(timestamp).toISOString();
                };

                // Top selling products: 1-Laptop Dell, 2-MacBook, 8-iPhone, 4-Logitech Mouse, 11-Apple Watch
                const salesSeed = [
                    // ===== 2025 SALES (Last 6 months) =====
                    // Product 1: Laptop Dell XPS 15 (89000 TL) - 120 sales
                    ...Array(120).fill(null).map(() => [1, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 3) + 1, 89000 * (Math.floor(Math.random() * 3) + 1), randomDate2025()]),
                    // Product 2: MacBook Pro M2 (125000 TL) - 98 sales
                    ...Array(98).fill(null).map(() => [2, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 3) + 1, 125000 * (Math.floor(Math.random() * 3) + 1), randomDate2025()]),
                    // Product 8: iPhone 14 Pro (35500 TL) - 85 sales
                    ...Array(85).fill(null).map(() => [8, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 35500 * (Math.floor(Math.random() * 2) + 1), randomDate2025()]),
                    // Product 4: Logitech MX Master 3 (1850 TL) - 72 sales
                    ...Array(72).fill(null).map(() => [4, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 5) + 1, 1850 * (Math.floor(Math.random() * 5) + 1), randomDate2025()]),
                    // Product 11: Apple Watch Series 8 (15000 TL) - 65 sales
                    ...Array(65).fill(null).map(() => [11, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 15000 * (Math.floor(Math.random() * 2) + 1), randomDate2025()]),
                    // Other products 2025
                    ...Array(30).fill(null).map(() => [3, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 45000 * (Math.floor(Math.random() * 2) + 1), randomDate2025()]),
                    ...Array(40).fill(null).map(() => [5, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 3) + 1, 3200 * (Math.floor(Math.random() * 3) + 1), randomDate2025()]),
                    ...Array(25).fill(null).map(() => [9, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 28000 * (Math.floor(Math.random() * 2) + 1), randomDate2025()]),
                    ...Array(35).fill(null).map(() => [14, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 8200 * (Math.floor(Math.random() * 2) + 1), randomDate2025()]),

                    // ===== 2024 SALES (Full year - slightly lower volumes) =====
                    // Product 1: Laptop Dell XPS 15 - 200 sales across 2024
                    ...Array(200).fill(null).map(() => [1, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 3) + 1, 85000 * (Math.floor(Math.random() * 3) + 1), randomDate2024()]),
                    // Product 2: MacBook Pro M2 - 180 sales across 2024
                    ...Array(180).fill(null).map(() => [2, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 3) + 1, 120000 * (Math.floor(Math.random() * 3) + 1), randomDate2024()]),
                    // Product 8: iPhone 14 Pro - 160 sales across 2024
                    ...Array(160).fill(null).map(() => [8, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 34000 * (Math.floor(Math.random() * 2) + 1), randomDate2024()]),
                    // Product 4: Logitech MX Master 3 - 140 sales across 2024
                    ...Array(140).fill(null).map(() => [4, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 5) + 1, 1750 * (Math.floor(Math.random() * 5) + 1), randomDate2024()]),
                    // Product 11: Apple Watch Series 8 - 120 sales across 2024
                    ...Array(120).fill(null).map(() => [11, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 14500 * (Math.floor(Math.random() * 2) + 1), randomDate2024()]),
                    // Other products 2024
                    ...Array(60).fill(null).map(() => [3, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 43000 * (Math.floor(Math.random() * 2) + 1), randomDate2024()]),
                    ...Array(80).fill(null).map(() => [5, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 3) + 1, 3100 * (Math.floor(Math.random() * 3) + 1), randomDate2024()]),
                    ...Array(50).fill(null).map(() => [9, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 27000 * (Math.floor(Math.random() * 2) + 1), randomDate2024()]),
                    ...Array(70).fill(null).map(() => [14, Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 2) + 1, 8000 * (Math.floor(Math.random() * 2) + 1), randomDate2024()])
                ];
                const stmt = db.prepare('INSERT INTO sales (product_id, customer_id, quantity, total_price, sale_date) VALUES (?, ?, ?, ?, ?)');
                salesSeed.forEach(([p, c, q, t, d]) => stmt.run(p, c, q, t, d));
                stmt.finalize();
            }
        });
    });
}

init();

module.exports = Object.assign(db, {
    isOpen() {
        return true;
    }
});
