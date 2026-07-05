const express = require('express');
const router = express.Router();
const WhatsAppService = require('../services/whatsapp.service');

// הראוטר ששואב את ההיסטוריה מוואטסאפ!
router.get('/history/:businessId', async (req, res) => {
    try {
        const { businessId } = req.params;
        const parsedBusinessId = parseInt(businessId, 10);

        // קבלת החיבור הפעיל של וואטסאפ לעסק הספציפי
        const client = WhatsAppService.getClient(parsedBusinessId);

        if (!client) {
            // אם העסק עדיין לא סרק QR, נחזיר רשימה ריקה כדי שהפרונטנד לא יקרוס
            return res.json({ success: true, conversations: [] });
        }

        // שאיבת כל השיחות מהמכשיר
        const chats = await client.getChats();

        // סינון שיחות פרטיות בלבד (ללא קבוצות) ולקיחת 15 השיחות האחרונות
        const privateChats = chats.filter(chat => !chat.isGroup).slice(0, 15);

        let formattedConversations = [];

        // לכל שיחה, נמשוך את 10 ההודעות האחרונות
        for (let chat of privateChats) {
            const messages = await chat.fetchMessages({ limit: 10 });

            const formattedMessages = messages.map(msg => ({
                text: msg.body,
                fromMe: msg.fromMe,
                timestamp: new Date(msg.timestamp * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            }));

            let displayName = chat.name || chat.id.user;

            formattedConversations.push({
                phone: chat.id.user,
                name: displayName,
                messages: formattedMessages,
                lastUpdate: new Date(chat.timestamp * 1000),
                isBotMuted: false
            });
        }

        res.json({ success: true, conversations: formattedConversations });

    } catch (error) {
        console.error('Error fetching chat history:', error);
        res.status(500).json({ error: 'שגיאה בשאיבת נתונים מוואטסאפ' });
    }
});

module.exports = router;