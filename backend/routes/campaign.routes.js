const express = require('express');
const router = express.Router();
const WhatsAppService = require('../services/whatsapp.service'); // קורא לשירות שמחזיק את הקליינטים

// משיכת היסטוריית השיחות היישר מהטלפון!
router.get('/history/:businessId', async (req, res) => {
    try {
        const { businessId } = req.params;

        // 1. קבלת החיבור הפעיל של וואטסאפ לעסק הספציפי
        const client = WhatsAppService.getClient(businessId);

        if (!client) {
            return res.status(404).json({ error: 'לא נמצא חיבור וואטסאפ פעיל עבור עסק זה.' });
        }

        // 2. שאיבת כל השיחות (Chats) מהמכשיר
        const chats = await client.getChats();

        // 3. סינון שיחות פרטיות בלבד (ללא קבוצות) ולקיחת 15 השיחות האחרונות
        const privateChats = chats.filter(chat => !chat.isGroup).slice(0, 15);

        let formattedConversations = [];

        // 4. לכל שיחה, נמשוך את ההודעות האחרונות כדי להציג בהיסטוריה
        for (let chat of privateChats) {
            const messages = await chat.fetchMessages({ limit: 10 });

            const formattedMessages = messages.map(msg => ({
                text: msg.body,
                fromMe: msg.fromMe,
                timestamp: new Date(msg.timestamp * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            }));

            formattedConversations.push({
                phone: chat.id.user,
                name: chat.name || chat.id.user,
                messages: formattedMessages,
                lastUpdate: new Date(chat.timestamp * 1000),
                isBotMuted: false // זה ישמר ב-DB בהמשך כדי לדעת אם הבוט עונה או מושתק
            });
        }

        res.json({ success: true, conversations: formattedConversations });

    } catch (error) {
        console.error('Error fetching chat history:', error);
        res.status(500).json({ error: 'שגיאה בשאיבת נתונים מוואטסאפ' });
    }
});

module.exports = router;