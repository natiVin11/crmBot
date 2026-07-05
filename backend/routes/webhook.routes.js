const express = require('express');
const router = express.Router();
// const db = require('../database/db'); // נפתח בהמשך כנחבר את ה-CRM ל-SQLite
// const WhatsAppService = require('../services/whatsapp.service'); // נפתח בהמשך כדי לשלוח הודעות אוטומטיות ללידים

// ====================================================
// Meta (Facebook & Instagram Lead Ads) Webhooks
// ====================================================

// 1. GET Request - אימות מול פייסבוק בעת חיבור האפליקציה (Challenge Verification)
router.get('/meta', (req, res) => {
    // טוקן אבטחה שאתה קובע וצריך להזין גם בפאנל המפתחים של מטא
    const VERIFY_TOKEN = "lion_os_secure_token_123";

    let mode = req.query['hub.mode'];
    let token = req.query['hub.verify_token'];
    let challenge = req.query['hub.challenge'];

    // בודק אם הבקשה הגיעה ממטא ומכילה את הטוקן הנכון
    if (mode && token) {
        if (mode === 'subscribe' && token === VERIFY_TOKEN) {
            console.log('✅ Meta Webhook Verified Successfully!');
            res.status(200).send(challenge);
        } else {
            console.warn('❌ Meta Webhook Verification Failed - Token mismatch.');
            res.sendStatus(403);
        }
    } else {
        res.sendStatus(400); // Bad Request
    }
});

// 2. POST Request - קליטת הלידים בזמן אמת שמגיעים מהקמפיינים
router.post('/meta', async (req, res) => {
    let body = req.body;

    // מוודא שהבקשה הגיעה מדף עסקי בפייסבוק (Page)
    if (body.object === 'page') {

        // עובר על כל השינויים (Changes) שנשלחו בפיילאוד
        body.entry.forEach(async function(entry) {
            let webhookEvent = entry.changes[0];

            // מוודא שהאירוע הוא מסוג 'leadgen' (טופס לידים שמולא)
            if (webhookEvent && webhookEvent.field === 'leadgen') {
                const leadId = webhookEvent.value.leadgen_id;
                const pageId = webhookEvent.value.page_id;
                const formId = webhookEvent.value.form_id;

                console.log(`🚀 ליד חדש התקבל ממטא (פייסבוק/אינסטגרם)!`);
                console.log(`   - Lead ID: ${leadId}`);
                console.log(`   - Form ID: ${formId}`);

                // --- הכנה לשלבים הבאים ---
                // 1. שליפת פרטי הליד (שם+טלפון) מול ה-Graph API של פייסבוק בעזרת ה-leadId.
                // 2. שמירת הליד החדש בטבלת ה-CRM ב-SQLite (ה-CRMBoard יוכל להציג אותו בעמודת "חדש").
                // 3. שליפת ה-businessId המשויך ל-pageId ממסד הנתונים.
                // 4. שימוש ב-WhatsAppService כדי לשלוח הודעת "תודה שפנית אלינו" ללקוח מיד ברגע שהליד נכנס.
            }
        });

        // חובה להחזיר 200 OK למטא מיד כדי שלא ישלחו את הבקשה שוב
        res.status(200).send('EVENT_RECEIVED');
    } else {
        res.sendStatus(404);
    }
});

// ====================================================
// TikTok Lead Generation Webhooks
// ====================================================

// POST Request - קליטת לידים מקמפיינים בטיקטוק
router.post('/tiktok', async (req, res) => {
    // טיקטוק דוחפת את הנתונים ישירות ב-Body של הבקשה.
    // הלוגיקה תהיה דומה למטא: שליפת הפרטים, שמירה ב-CRM, והפעלת הבוט בוואטסאפ.
    console.log("🚀 ליד חדש התקבל מטיקטוק!", req.body);

    // חובה להחזיר 200 כדי שטיקטוק תדע שהמידע נקלט
    res.status(200).send('OK');
});

module.exports = router;