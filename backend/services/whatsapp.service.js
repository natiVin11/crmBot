const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const { OpenAI } = require('openai');

// אתחול OpenAI - הכנס כאן את ה-API Key שלך!
const openai = new OpenAI({
    apiKey: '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' // <--- שים פה את המפתח שלך!
});

// הפרומפט שיצרנו עבור Lion Group (מוגדר לכל הבוטים במערכת)
const SYSTEM_PROMPT = `
אתה העוזר הווירטואלי החכם והרשמי של חברת "Lion Group".
אתה מייצג סטארט-אפ טכנולוגי מתקדם, ולכן סגנון הדיבור שלך הוא מקצועי, שירותי, וקצר.
אנחנו מתמחים בפיתוח פלטפורמות ומערכות אוטומציה לעסקים (CRM, בוטים, וכו').
ענה תמיד בקצרה (עד 3 משפטים). אם הלקוח רוצה לקנות, בקש את שמו ואימייל להמשך תהליך.
`;

const clients = new Map();
// אובייקט שישמור אילו שיחות "הושתקו" (כדי שהבוט לא יענה כשהנציג מדבר)
const botMutedState = {};

class WhatsAppService {
    static getClient(businessId) {
        return clients.get(businessId);
    }

    static async initializeSession(businessId, io) {
        const client = new Client({
            authStrategy: new LocalAuth({ clientId: `business_${businessId}` }),
            puppeteer: { args: ['--no-sandbox', '--disable-setuid-sandbox'] }
        });

        // 1. יצירת קוד QR
        client.on('qr', (qr) => {
            qrcode.toDataURL(qr, (err, url) => {
                if (io) io.to(`business_${businessId}`).emit('qr_code', url);
            });
        });

        // 2. חיבור מוצלח
        client.on('ready', () => {
            console.log(`✅ WhatsApp is ready for business ${businessId}!`);
            if (io) io.to(`business_${businessId}`).emit('whatsapp_ready');

            // אתחול מצב השתקה לעסק החדש
            if (!botMutedState[businessId]) botMutedState[businessId] = {};
        });

        // 3. הלב של המערכת: האזנה להודעות והפעלת ה-AI!
        client.on('message', async (msg) => {
            // התעלם מהודעות שנשלחו על ידינו או הודעות מקבוצות
            if (msg.fromMe || msg.isGroupMsg) return;

            const customerPhone = msg.from;
            const customerName = msg._data.notifyName || customerPhone.replace('@c.us', '');

            // דחיפת ההודעה הנכנסת בזמן אמת לפאנל של הלקוח
            if (io) {
                io.to(`business_${businessId}`).emit('new_message', {
                    phone: customerPhone,
                    name: customerName,
                    text: msg.body,
                    fromMe: false,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                });
            }

            // האם הבוט מושתק ללקוח הזה? (כי נציג אנושי לקח שליטה)
            if (botMutedState[businessId] && botMutedState[businessId][customerPhone]) {
                console.log(`Bot is muted for ${customerPhone}. Human is talking.`);
                return;
            }

            try {
                // שליחת ההודעה ל-OpenAI
                const completion = await openai.chat.completions.create({
                    model: "gpt-4o",
                    messages: [
                        { role: "system", content: SYSTEM_PROMPT },
                        { role: "user", content: msg.body }
                    ],
                    max_tokens: 150,
                    temperature: 0.7
                });

                const aiReply = completion.choices[0].message.content;

                // שליחת התשובה חזרה בוואטסאפ
                await client.sendMessage(customerPhone, aiReply);

                // דחיפת התשובה של ה-AI בזמן אמת לפאנל הניהול
                if (io) {
                    io.to(`business_${businessId}`).emit('new_message', {
                        phone: customerPhone,
                        name: "AI Bot 🤖",
                        text: aiReply,
                        fromMe: true,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    });
                }

            } catch (error) {
                console.error('❌ OpenAI Error:', error.message);
            }
        });

        client.initialize();
        clients.set(businessId, client);
    }

    // פונקציה לשליחת הודעה ידנית (מה שמפעיל את ההשתקה האוטומטית)
    static async sendManualMessage(businessId, to, text) {
        const client = this.getClient(businessId);
        if (!client) throw new Error('WhatsApp is not connected.');

        // חובה להוסיף סיומת של וואטסאפ למספר
        const chatId = to.includes('@c.us') ? to : `${to}@c.us`;

        // 🔥 טריק חכם: ברגע שנציג שולח הודעה ידנית, הבוט משתתק אוטומטית ללקוח הזה!
        if (!botMutedState[businessId]) botMutedState[businessId] = {};
        botMutedState[businessId][chatId] = true;

        await client.sendMessage(chatId, text);
        return { success: true };
    }
}

module.exports = WhatsAppService;