const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'data', 'app.db');
const outputPath = path.join(__dirname, 'database_structure.txt');

const db = new Database(dbPath, { readonly: true });

let output = '';

function log(text) {
    output += text + '\n';
    console.log(text);
}

async function exportDatabaseStructure() {
    log('================================================================================');
    log('                    DATABASE STRUCTURE EXPORT                                  ');
    log('================================================================================');
    log(`Database: ${dbPath}`);
    log(`Export Date: ${new Date().toISOString()}`);
    log('================================================================================\n');

    // Get all tables
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();

    for (const table of tables) {
        const tableName = table.name;

        log(`\n${'='.repeat(80)}`);
        log(`TABLE: ${tableName}`);
        log(`${'='.repeat(80)}\n`);

        // Get table schema
        const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();

        log('COLUMNS:');
        log('-'.repeat(80));
        log(padRight('CID', 5) + padRight('NAME', 25) + padRight('TYPE', 15) + padRight('NOT NULL', 10) + padRight('DEFAULT', 15) + padRight('PK', 10));
        log('-'.repeat(80));

        columns.forEach(col => {
            log(padRight(String(col.cid), 5) +
                padRight(col.name, 25) +
                padRight(col.type, 15) +
                padRight(col.notnull ? 'YES' : 'NO', 10) +
                padRight(col.dflt_value || 'NULL', 15) +
                padRight(col.pk ? 'YES' : 'NO', 10));
        });
        log('');

        // Get foreign keys
        const fks = db.prepare(`PRAGMA foreign_key_list(${tableName})`).all();

        if (fks.length > 0) {
            log('FOREIGN KEYS:');
            log('-'.repeat(80));
            fks.forEach(fk => {
                log(`  ${fk.from} -> ${fk.table}(${fk.to})`);
            });
            log('');
        }

        // Get indexes
        const indexes = db.prepare(`PRAGMA index_list(${tableName})`).all();

        if (indexes.length > 0) {
            log('INDEXES:');
            log('-'.repeat(80));
            indexes.forEach(idx => {
                log(`  ${idx.name} (unique: ${idx.unique ? 'YES' : 'NO'})`);
            });
            log('');
        }

        // Get row count
        const countRow = db.prepare(`SELECT COUNT(*) as count FROM ${tableName}`).get();
        log(`ROW COUNT: ${countRow.count}`);
        log('');

        // Get sample data (first 5 rows)
        const rows = db.prepare(`SELECT * FROM ${tableName} LIMIT 5`).all();

        if (rows.length > 0) {
            log('SAMPLE DATA (First 5 rows):');
            log('-'.repeat(80));
            rows.forEach((row, idx) => {
                log(`Row ${idx + 1}:`);
                Object.keys(row).forEach(key => {
                    const value = row[key];
                    const displayValue = value === null ? 'NULL' :
                        typeof value === 'string' && value.length > 50 ?
                            value.substring(0, 50) + '...' :
                            value;
                    log(`  ${key}: ${displayValue}`);
                });
                log('');
            });
        }
    }

    log('\n================================================================================');
    log('                         END OF EXPORT                                         ');
    log('================================================================================\n');

    // Write to file
    fs.writeFileSync(outputPath, output, 'utf8');
    log(`Export saved to: ${outputPath}`);

    db.close();
}

// Helper function for formatting
function padRight(str, width) {
    str = String(str);
    return str + ' '.repeat(Math.max(0, width - str.length));
}

exportDatabaseStructure()
    .then(() => {
        console.log('\nDatabase structure exported successfully!');
        process.exit(0);
    })
    .catch(err => {
        console.error('Error exporting database:', err);
        process.exit(1);
    });
