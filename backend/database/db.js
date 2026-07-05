const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// יצירת חיבור למסד הנתונים. הקובץ יוצר בתיקיית database בשם saas.db
const dbPath = path.resolve(__dirname, 'saas.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeDatabase();
    }
});

// פונקציה ליצירת הטבלאות אם אינן קיימות
function initializeDatabase() {
    db.serialize(() => {
        // טבלת עסקים (הלקוחות של המערכת שלך)
        db.run(`CREATE TABLE IF NOT EXISTS businesses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            bot_rules TEXT,
            is_active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // טבלת מעקב אחר שיחות להשתקת הבוט
        db.run(`CREATE TABLE IF NOT EXISTS chat_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            business_id INTEGER,
            customer_phone TEXT NOT NULL,
            is_bot_active INTEGER DEFAULT 1,
            last_interaction DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (business_id) REFERENCES businesses(id),
            UNIQUE(business_id, customer_phone)
        )`);

        console.log('Database tables initialized.');

        // יצירת עסק לדוגמה לבדיקות (רק אם הטבלה ריקה)
        db.get("SELECT count(*) as count FROM businesses", (err, row) => {
            if (row.count === 0) {
                db.run(`INSERT INTO businesses (name, bot_rules) VALUES (?, ?)`,
                    ['עסק דוגמה', 'אתה נציג שירות אדיב. שעות הפעילות הן 9:00 עד 17:00.']);
                console.log('Inserted dummy business for testing.');
            }
        });
    });
}

// פונקציה לבדוק ולהגדיר את סטטוס הבוט מול לקוח קצה
function updateBotStatus(businessId, customerPhone, isActive) {
    return new Promise((resolve, reject) => {
        // ה-UNIQUE מאפשר לנו לעדכן או להכניס בקלות (Upsert)
        db.run(`
            INSERT INTO chat_sessions (business_id, customer_phone, is_bot_active) 
            VALUES (?, ?, ?)
            ON CONFLICT(business_id, customer_phone) 
            DO UPDATE SET is_bot_active = excluded.is_bot_active, last_interaction = CURRENT_TIMESTAMP
        `, [businessId, customerPhone, isActive ? 1 : 0], function(err) {
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
}

// פונקציה לבדיקה אם הבוט פעיל מול לקוח ספציפי
function isBotActive(businessId, customerPhone) {
    return new Promise((resolve, reject) => {
        db.get(`
            SELECT is_bot_active 
            FROM chat_sessions 
            WHERE business_id = ? AND customer_phone = ?
        `, [businessId, customerPhone], (err, row) => {
            if (err) reject(err);
            // אם אין שיחה קודמת, נניח שהבוט צריך להיות פעיל (1)
            else resolve(row ? row.is_bot_active === 1 : true);
        });
    });
}

module.exports = {
    db,
    updateBotStatus,
    isBotActive
};