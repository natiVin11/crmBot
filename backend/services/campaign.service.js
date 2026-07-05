const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');
const WhatsAppService = require('./whatsapp.service');

// חיבור ל-Redis מקומי שרץ על המחשב שלך (Localhost)
const redisConnection = new Redis({
    host: '127.0.0.1',
    port: 6500, // <--- עדכנו את הפורט כאן
    maxRetriesPerRequest: null // חובה עבור BullMQ
});

// טיפול בשגיאות חיבור ל-Redis כדי שהשרת לא יקרוס בשקט
redisConnection.on('error', (err) => {
    console.error('Redis Connection Error:', err.message);
});

// יצירת תור לשליחת הודעות
const campaignQueue = new Queue('whatsapp_campaigns', { connection: redisConnection });

// ה-Worker שמעבד את התור - רץ ברקע
const worker = new Worker('whatsapp_campaigns', async (job) => {
    const { businessId, phone, message, delaySeconds } = job.data;

    // המתנה חכמה (Delay) כדי למנוע חסימת ספאם מוואטסאפ
    await new Promise(resolve => setTimeout(resolve, delaySeconds * 1000));

    const client = WhatsAppService.getClient(businessId);
    if (client) {
        await client.sendMessage(`${phone}@c.us`, message);
        console.log(`Sent to ${phone} for business ${businessId}`);
    } else {
        console.log(`Failed to send: WhatsApp client not found for business ${businessId}`);
    }
}, { connection: redisConnection });

// טיפול בשגיאות ברמת ה-Worker
worker.on('failed', (job, err) => {
    console.error(`Job ${job.id} failed with error ${err.message}`);
});

class CampaignService {
    static async scheduleCampaign(businessId, contactsData, messageTemplate, delayRange) {
        let currentDelay = 0;

        for (const contact of contactsData) {
            const randomDelay = Math.floor(Math.random() * (delayRange.max - delayRange.min + 1)) + delayRange.min;
            currentDelay += randomDelay;

            await campaignQueue.add('send_message', {
                businessId,
                phone: contact.phone,
                message: messageTemplate.replace('{{name}}', contact.name),
                delaySeconds: currentDelay
            });
        }
    }
}

module.exports = CampaignService;