class AiService {
    static async generateAiResponse(incomingMessage, rules) {
        console.log(`[AI Thinking...] Msg: "${incomingMessage}", Rules: "${rules}"`);

        // כרגע נחזיר תשובה אוטומטית פשוטה כדי שהמערכת תעבוד
        return "שלום! אני הבוט האוטומטי של העסק. המערכת כרגע בשלבי הרצה, נחזור אליך בקרוב! 🤖";
    }
}

module.exports = AiService;