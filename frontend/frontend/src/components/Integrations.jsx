import React, { useState, useEffect } from 'react';

const Integrations = ({ businessId }) => {
    // סטייט לניהול מצב החיבור
    const [metaConnected, setMetaConnected] = useState(false);
    const [tiktokConnected, setTiktokConnected] = useState(false);

    // מאזין ל-URL: בודק אם הלקוח בדיוק חזר מהתחברות מוצלחת מול השרת שלנו
    useEffect(() => {
        const queryParams = new URLSearchParams(window.location.search);
        if (queryParams.get('meta_success') === 'true') {
            setMetaConnected(true);
            // מחיקת הפרמטר מה-URL כדי שיהיה נקי (אופציונלי)
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, []);

    // פונקציה להתחברות אמיתית למטא (OAuth)
    const handleMetaConnect = () => {
        // שים לב! יש להחליף את המחרוזת הזו ב-App ID האמיתי שתיצור ב-Meta for Developers
        const META_APP_ID = "1346062550834282";

        // הכתובת בשרת שלנו (Backend) שתקבל את הקוד ממטא ותמיר אותו לטוקן
        const REDIRECT_URI = encodeURIComponent("http://localhost:3001/api/meta/callback");

        // מעבירים את ה-businessId בתור State כדי שהשרת ידע למי שייך הטוקן שמתקבל
        const STATE = businessId;

        // 🔥 תיקון זמני: מבקשים רק הרשאות בסיסיות כדי שההתחברות תעבוד מיד בלי שגיאות!
        // אחרי שזה יעבוד, ותגדיר הכל במטא, תוכל לשנות חזרה ל: "pages_show_list,leads_retrieval,pages_manage_ads"
        const SCOPES = "public_profile,email";

        // יצירת הקישור הרשמי של מערכת ההזדהות של מטא
        const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${META_APP_ID}&redirect_uri=${REDIRECT_URI}&state=${STATE}&scope=${SCOPES}&response_type=code`;

        // הפניית הלקוח (בעל העסק) לדף ההתחברות הרשמי של פייסבוק
        window.location.href = authUrl;
    };

    return (
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden" dir="rtl">
            <div className="bg-slate-800 p-6 text-white border-b-4 border-blue-500">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    🔗 מרכז החיבורים
                </h2>
                <p className="text-slate-300 mt-2 text-sm">
                    חבר את החשבונות העסקיים שלך כדי שהמערכת תשאב לידים ותשלח להם הודעות וואטסאפ אוטומטית מיד כשהם משאירים פרטים.
                </p>
            </div>

            <div className="p-8 space-y-6">

                {/* Meta Integration */}
                <div className="border border-gray-200 rounded-xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-md transition-shadow bg-gray-50">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10"><path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z"/></svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">Meta (Facebook & Instagram)</h3>
                            <p className="text-sm text-gray-500">שאיבת לידים נכנסים מ-Lead Ads (טפסי לידים) וקמפיינים.</p>
                        </div>
                    </div>
                    <div>
                        {metaConnected ? (
                            <div className="flex flex-col items-center gap-2">
                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                                    </svg>
                                    מחובר ופעיל
                                </span>
                                <button onClick={() => setMetaConnected(false)} className="text-red-500 hover:text-red-700 hover:underline text-xs font-bold transition-colors">
                                    נתק חיבור
                                </button>
                            </div>
                        ) : (
                            <button onClick={handleMetaConnect} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-blue-700 transition-colors">
                                התחבר למטא
                            </button>
                        )}
                    </div>
                </div>

                {/* TikTok Integration */}
                <div className="border border-gray-200 rounded-xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-md transition-shadow bg-gray-50">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-black text-white rounded-2xl flex items-center justify-center font-bold text-xl">
                            TikTok
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">TikTok Lead Generation</h3>
                            <p className="text-sm text-gray-500">קבלת נתוני לקוחות ישירות מקמפיינים בטיקטוק.</p>
                        </div>
                    </div>
                    <div>
                        {tiktokConnected ? (
                            <div className="flex flex-col items-center gap-2">
                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                                    </svg>
                                    מחובר ופעיל
                                </span>
                                <button onClick={() => setTiktokConnected(false)} className="text-red-500 hover:text-red-700 hover:underline text-xs font-bold transition-colors">
                                    נתק חיבור
                                </button>
                            </div>
                        ) : (
                            <button onClick={() => setTiktokConnected(true)} className="bg-black text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-gray-800 transition-colors">
                                התחבר לטיקטוק
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Integrations;