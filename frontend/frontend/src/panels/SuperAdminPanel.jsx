import React, { useState, useEffect } from 'react';

const SuperAdminPanel = ({ onImpersonate }) => {
    // 1. טעינת הנתונים מהזיכרון של הדפדפן, ואם אין - נטען את נתוני ברירת המחדל
    const [businesses, setBusinesses] = useState(() => {
        const savedData = localStorage.getItem('saas_businesses');
        if (savedData) {
            return JSON.parse(savedData);
        }
        return [
            { id: 1, name: 'מסעדת גפניקה אשקלון', ownerName: 'ישראל ישראלי', companyId: '511234567', username: 'gafnika', password: '123', logoUrl: null, active: true, isWhatsappConnected: true, createdAt: '2026-06-15' },
            { id: 2, name: 'פיצה האט מרינה', ownerName: 'משה כהן', companyId: '517654321', username: 'phut', password: '123', logoUrl: null, active: true, isWhatsappConnected: false, createdAt: '2026-07-01' }
        ];
    });

    // 2. כל פעם שרשימת העסקים משתנה (נוסף עסק חדש), נשמור אותה לזיכרון של הדפדפן
    useEffect(() => {
        localStorage.setItem('saas_businesses', JSON.stringify(businesses));
    }, [businesses]);

    // סטייטים לטופס יצירת עסק חדש
    const [newBusinessName, setNewBusinessName] = useState('');
    const [newOwnerName, setNewOwnerName] = useState('');
    const [newCompanyId, setNewCompanyId] = useState('');
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newBotRules, setNewBotRules] = useState('');
    const [logoPreview, setLogoPreview] = useState(null);

    // טיפול בהעלאת תמונה
    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const objectUrl = URL.createObjectURL(file);
            setLogoPreview(objectUrl);
        }
    };

    const handleCreateBusiness = (e) => {
        e.preventDefault();
        if (!newBusinessName || !newCompanyId || !newOwnerName || !newUsername || !newPassword) {
            return alert('נא למלא את כל שדות החובה המסומנים בכוכבית (*).');
        }

        // בדיקה אם שם המשתמש כבר קיים במערכת
        if (businesses.some(b => b.username === newUsername)) {
            return alert('שם המשתמש הזה כבר תפוס במערכת. אנא בחר שם משתמש אחר.');
        }

        // יצירת ID חדש בצורה בטוחה
        const newId = businesses.length > 0 ? Math.max(...businesses.map(b => b.id)) + 1 : 1;

        const newBiz = {
            id: newId,
            name: newBusinessName,
            ownerName: newOwnerName,
            companyId: newCompanyId,
            username: newUsername,
            password: newPassword, // נשמר זמנית כדי שנוכל לבצע התחברות
            logoUrl: logoPreview,
            active: true,
            isWhatsappConnected: false,
            createdAt: new Date().toISOString().split('T')[0]
        };

        setBusinesses([...businesses, newBiz]);

        // איפוס הטופס
        setNewBusinessName('');
        setNewOwnerName('');
        setNewCompanyId('');
        setNewUsername('');
        setNewPassword('');
        setNewBotRules('');
        setLogoPreview(null);
        alert(`עסק חדש נפתח ונשמר בהצלחה!\nפרטי ההתחברות של הלקוח הם:\nשם משתמש: ${newUsername}\nסיסמה: ${newPassword}`);
    };

    return (
        <div className="max-w-7xl mx-auto" dir="rtl">
            <div className="mb-8 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800">פאנל סופר אדמין</h2>
                    <p className="text-gray-500 mt-2">יצירת לקוחות, ניהול הרשאות, מעקב סטטוס ותמיכה.</p>
                </div>
                <div className="bg-purple-100 text-purple-800 px-6 py-3 rounded-xl font-bold shadow-sm">
                    סה"כ עסקים רשומים: <span className="text-xl">{businesses.length}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* צד ימין: פתיחת עסק חדש */}
                <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-md h-fit border border-gray-100">
                    <h3 className="text-xl font-bold mb-6 text-gray-800 border-b pb-3">פתיחת עסק חדש</h3>
                    <form onSubmit={handleCreateBusiness} className="space-y-4">

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">שם מלא (בעלים): *</label>
                            <input
                                type="text"
                                value={newOwnerName}
                                onChange={(e) => setNewOwnerName(e.target.value)}
                                className="w-full border border-gray-300 p-2.5 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none transition-all text-sm"
                                placeholder="לדוגמה: ישראל ישראלי"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">שם העסק במערכת: *</label>
                            <input
                                type="text"
                                value={newBusinessName}
                                onChange={(e) => setNewBusinessName(e.target.value)}
                                className="w-full border border-gray-300 p-2.5 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none transition-all text-sm"
                                placeholder="לדוגמה: מספרת יוסי"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">מספר ח.פ / ע.מ: *</label>
                            <input
                                type="text"
                                value={newCompanyId}
                                onChange={(e) => setNewCompanyId(e.target.value)}
                                className="w-full border border-gray-300 p-2.5 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none transition-all text-sm"
                                placeholder="הזן 9 ספרות"
                            />
                        </div>

                        {/* הגדרת פרטי התחברות ללקוח */}
                        <div className="bg-purple-50 p-3 rounded-lg border border-purple-100 space-y-3 mt-4">
                            <h4 className="text-xs font-bold text-purple-800 border-b border-purple-200 pb-1">פרטי התחברות ללקוח</h4>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">שם משתמש (באנגלית): *</label>
                                <input
                                    type="text"
                                    dir="ltr"
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value)}
                                    className="w-full border border-gray-300 p-2 rounded bg-white focus:ring-2 focus:ring-purple-500 outline-none text-sm"
                                    placeholder="e.g. yossi_hair"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">סיסמה ראשונית: *</label>
                                <input
                                    type="text"
                                    dir="ltr"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full border border-gray-300 p-2 rounded bg-white focus:ring-2 focus:ring-purple-500 outline-none text-sm"
                                    placeholder="e.g. Pass1234!"
                                />
                            </div>
                        </div>

                        {/* אזור העלאת לוגו */}
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">לוגו העסק (אופציונלי):</label>
                            <div className="mt-1 flex items-center justify-center w-full">
                                <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors relative overflow-hidden">
                                    {logoPreview ? (
                                        <img src={logoPreview} alt="Logo Preview" className="absolute inset-0 w-full h-full object-contain p-2" />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <p className="text-xs text-gray-500 font-medium">לחץ להעלאת תמונה</p>
                                        </div>
                                    )}
                                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoChange} />
                                </label>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full mt-4 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg shadow-md transition-colors"
                        >
                            פתח חשבון וייצר מסוף
                        </button>
                    </form>
                </div>

                {/* צד שמאל: טבלת לקוחות פעילים */}
                <div className="lg:col-span-3 bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
                    <div className="p-6 border-b border-gray-100 bg-white">
                        <h3 className="text-xl font-bold text-gray-800">לקוחות פעילים במערכת</h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-right">
                            <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600 text-sm">לוגו</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm">פרטי עסק</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm text-center">שם משתמש</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm text-center">וואטסאפ (בוט)</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm text-center">פעולות</th>
                            </tr>
                            </thead>
                            <tbody>
                            {businesses.map(biz => (
                                <tr key={biz.id} className="border-b border-gray-100 hover:bg-slate-50 transition-colors">

                                    {/* לוגו */}
                                    <td className="p-4 align-middle">
                                        {biz.logoUrl ? (
                                            <img src={biz.logoUrl} alt={biz.name} className="w-10 h-10 rounded-full object-cover border shadow-sm" />
                                        ) : (
                                            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-500 flex items-center justify-center font-bold shadow-sm">
                                                {biz.name.charAt(0)}
                                            </div>
                                        )}
                                    </td>

                                    {/* שם ופרטי עסק */}
                                    <td className="p-4 align-middle">
                                        <div className="font-bold text-gray-800">{biz.name}</div>
                                        <div className="text-xs text-gray-500 mt-1">ח.פ: {biz.companyId} | {biz.ownerName}</div>
                                    </td>

                                    {/* שם משתמש ללקוח */}
                                    <td className="p-4 align-middle text-center">
                                            <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600 border border-gray-200">
                                                {biz.username || `biz_${biz.id}`}
                                            </span>
                                    </td>

                                    {/* חיבור וואטסאפ לשרת ה-Node שלנו */}
                                    <td className="p-4 align-middle text-center">
                                        <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border shadow-sm">
                                            <span className={`w-2.5 h-2.5 rounded-full ${biz.isWhatsappConnected ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'}`}></span>
                                            <span className="text-xs font-bold text-gray-700">
                                                    {biz.isWhatsappConnected ? 'מחובר' : 'ממתין לסריקה'}
                                                </span>
                                        </div>
                                    </td>

                                    {/* כפתורי פעולות - התחברות למערכת */}
                                    <td className="p-4 align-middle text-center">
                                        <button
                                            onClick={() => onImpersonate(biz.id)}
                                            className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 font-bold px-3 py-1.5 rounded-lg text-xs transition-colors shadow-sm flex items-center gap-1 mx-auto"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-3.5 h-3.5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                                            </svg>
                                            תמיכה בלקוח
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuperAdminPanel;