CREATE DATABASE whatsapp_saas;
USE whatsapp_saas;

-- טבלת עסקים (לקוחות ה-SaaS שלך)
CREATE TABLE businesses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    bot_rules TEXT, -- החוקים שבעל העסק הגדיר לבוט
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- מעקב אחרי סטטוס בוט מול כל לקוח קצה
CREATE TABLE chat_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT,
    customer_phone VARCHAR(50) NOT NULL,
    is_bot_active BOOLEAN DEFAULT TRUE, -- מתחלף ל-False כשבעל העסק עונה
    last_interaction TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (business_id) REFERENCES businesses(id)
);