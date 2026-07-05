const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const WhatsAppService = require('./services/whatsapp.service');
const campaignRouter = require('./routes/campaign.routes.js');

// 1. קודם כל מאתחלים את האפליקציה (חובה לפני שמשתמשים ב-app.use)
const app = express();
app.use(cors());
app.use(express.json());

// ====================================================
// 2. חיבור נתיבי ה-API של המערכת (Routes)
// ====================================================
app.use('/api/campaigns', campaignRouter);
app.use('/api/meta', require('./routes/meta.routes.js'));
app.use('/api/chat', require('./routes/chat.routes.js'));
app.use('/api/webhooks', require('./routes/webhook.routes.js'));
// ====================================================

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// הפיכת האובייקט io לנגיש גלובלית בשרת (שימושי לצורך דחיפת הודעות בזמן אמת מתוך הראוטרים)
app.set('io', io);

io.on('connection', (socket) => {
    // תיקון: המרה למספר (Integer) כדי למנוע באגים עם Map ו-SQLite
    const rawBusinessId = socket.handshake.query.businessId;
    const businessId = parseInt(rawBusinessId, 10);

    if (businessId) {
        socket.join(`business_${businessId}`); // צירוף הלקוח לחדר הפרטי של העסק שלו
        console.log(`🔌 משתמש התחבר ל-WebSocket ושויך לחדר העסק: business_${businessId}`);

        socket.on('start_whatsapp', () => {
            // תיקון: מניעת קריסה אם בעל העסק מרענן את הדף
            // אנחנו בודקים אם כבר קיים חיבור וואטסאפ פתוח בזיכרון של השרת לעסק הזה
            const existingClient = WhatsAppService.getClient(businessId);

            if (!existingClient) {
                console.log(`Client not found for business ${businessId}, initializing new session...`);
                WhatsAppService.initializeSession(businessId, io);
            } else {
                console.log(`Business ${businessId} is already connected. Skipping initialization.`);
                // משדרים בחזרה ל-React שהחיבור קיים ומוכן
                socket.emit('whatsapp_ready');
            }
        });

        socket.on('disconnect', () => {
            console.log(`❌ משתמש התנתק מחדר העסק: business_${businessId}`);
        });
    }
});

// נתיב לשליחת הודעה ידנית מהצ'אט בפאנל הניהול
app.post('/api/chat/send', async (req, res) => {
    const { businessId, customerPhone, text } = req.body;

    // ולידציה בסיסית שכל הנתונים הגיעו
    if (!businessId || !customerPhone || !text) {
        return res.status(400).json({ error: "חסרים נתונים חובתיים בשליחה (businessId, customerPhone, text)" });
    }

    try {
        // המרה למספר כדי שיעבוד נכון מול השירותים והפונקציות
        const parsedBusinessId = parseInt(businessId, 10);

        const result = await WhatsAppService.sendManualMessage(parsedBusinessId, customerPhone, text);

        // לאחר שליחה מוצלחת, נרצה לעדכן גם את הדפדפן שלנו בזמן אמת (באמצעות Socket)
        io.to(`business_${parsedBusinessId}`).emit('new_message', {
            phone: customerPhone,
            text: text,
            fromMe: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });

        res.json({ success: true, result });
    } catch (error) {
        console.error("Error sending manual message:", error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`🦁 Lion Business OS SaaS Backend running on port ${PORT}`);
});