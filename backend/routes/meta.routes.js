const express = require('express');
const router = express.Router();
const axios = require('axios');

// הגדרות מטא - הכנס כאן את הנתונים מהאפליקציה שיצרת במטא
const META_APP_ID = "892245786637433";
const META_APP_SECRET = "הכנס_כאן_את_ה-APP_SECRET_שלך";
const REDIRECT_URI = "http://localhost:3001/api/meta/callback";

// ==========================================
// שלב 1: הלקוח חוזר מפייסבוק עם קוד אישור
// ==========================================
router.get('/callback', async (req, res) => {
    const { code, state: businessId } = req.query;

    if (!code) {
        return res.send('❌ שגיאה: לא התקבל קוד התחברות ממטא.');
    }

    try {
        // המרת הקוד ל-Access Token אמיתי מול מטא
        const tokenResponse = await axios.get('https://graph.facebook.com/v19.0/oauth/access_token', {
            params: {
                client_id: META_APP_ID,
                redirect_uri: REDIRECT_URI,
                client_secret: META_APP_SECRET,
                code: code
            }
        });

        const accessToken = tokenResponse.data.access_token;
        console.log(`✅ מטא חוברה בהצלחה לעסק ${businessId}!`);

        // כאן תבצע את שמירת הטוקן ב-SQLite:
        // await db.run("UPDATE businesses SET meta_token = ? WHERE id = ?", [accessToken, businessId]);

        // מפנים חזרה לפאנל הניהול ב-React
        res.redirect(`http://localhost:5173/?meta_success=true`);
    } catch (error) {
        console.error('Meta Callback Error:', error.response?.data || error.message);
        res.status(500).send('שגיאה בתהליך ההתחברות מול שרתי מטא.');
    }
});

// ==========================================
// שלב 2: שאיבת הלידים מהקמפיינים אל ה-CRM
// ==========================================
router.get('/leads/:businessId', async (req, res) => {
    const { businessId } = req.params;

    try {
        // 1. שלוף את הטוקן מה-DB (דוגמה):
        // const business = await db.get("SELECT meta_token FROM businesses WHERE id = ?", [businessId]);
        // const accessToken = business.meta_token;

        // לצורך הבדיקה כרגע נשתמש בסימולציה
        const fetchedLeads = [
            { id: `fb_${Date.now()}_1`, name: 'דניאל כהן', phone: '0501234567', source: 'Facebook Ads', status: 'חדש', notes: 'השאיר פרטים בקמפיין לידים' },
            { id: `ig_${Date.now()}_2`, name: 'מיכל לוי', phone: '0549876543', source: 'Instagram Lead', status: 'חדש', notes: 'הגיעה מהרילס' }
        ];

        res.json({ success: true, leads: fetchedLeads });
    } catch (error) {
        console.error('Fetch Leads Error:', error);
        res.status(500).json({ error: 'שגיאה בשאיבת לידים ממטא' });
    }
});

module.exports = router;