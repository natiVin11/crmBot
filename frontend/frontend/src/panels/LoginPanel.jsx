import React, { useState } from 'react';

const LoginPanel = ({ onLogin }) => {
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        // מצב "שכחתי סיסמה"
        if (isForgotPassword) {
            if (!username) {
                setError('נא להזין שם משתמש או אימייל לשחזור.');
                return;
            }
            setSuccessMessage(`הוראות לשחזור סיסמה נשלחו ל: ${username}`);
            setTimeout(() => setIsForgotPassword(false), 3000);
            return;
        }

        // גישה מהירה לסופר-אדמין
        if (username === 'admin' && password === 'admin123') {
            onLogin('admin', 0);
            return;
        }

        // קריאת העסקים מהזיכרון של הדפדפן (אלו שיצרת בפאנל סופר-אדמין)
        const savedData = localStorage.getItem('saas_businesses');
        const businesses = savedData ? JSON.parse(savedData) : [];

        // חיפוש הלקוח לפי שם המשתמש והסיסמה
        const foundBusiness = businesses.find(b => b.username === username && b.password === password);

        if (foundBusiness) {
            // התחברות מוצלחת כלקוח!
            onLogin('business', foundBusiness.id);
        } else if (username === 'biz' && password === 'biz123') {
            // גיבוי ללקוח הדיפולטיבי
            onLogin('business', 1);
        } else {
            setError('שם משתמש או סיסמה שגויים. (שים לב לאותיות קטנות/גדולות)');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-300 p-4" dir="rtl">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-slate-800 p-6 text-center">
                    <h2 className="text-2xl font-bold text-white">
                        {isForgotPassword ? 'שחזור סיסמה' : 'התחברות למערכת'}
                    </h2>
                    <p className="text-slate-300 mt-2 text-sm">
                        פלטפורמת ניהול וואטסאפ SaaS
                    </p>
                </div>

                <div className="p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">שם משתמש</label>
                            <input
                                type="text"
                                dir="ltr"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                                placeholder="Enter username..."
                            />
                        </div>

                        {!isForgotPassword && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">סיסמה</label>
                                <input
                                    type="password"
                                    dir="ltr"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                                    placeholder="Enter password..."
                                />
                            </div>
                        )}

                        {error && <div className="text-red-500 text-sm font-medium bg-red-50 p-3 rounded-lg">{error}</div>}
                        {successMessage && <div className="text-green-600 text-sm font-medium bg-green-50 p-3 rounded-lg">{successMessage}</div>}

                        <button type="submit" className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-colors">
                            {isForgotPassword ? 'שלח קישור לשחזור' : 'היכנס למערכת'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            type="button"
                            onClick={() => {
                                setIsForgotPassword(!isForgotPassword);
                                setError('');
                                setSuccessMessage('');
                            }}
                            className="text-sm text-blue-600 hover:underline font-medium"
                        >
                            {isForgotPassword ? 'חזור להתחברות' : 'שכחת סיסמה?'}
                        </button>
                    </div>
                </div>

                <div className="bg-gray-50 p-4 border-t text-xs text-gray-500 text-center">
                    <span className="font-bold">פרטי התחברות למנהל:</span><br/>
                    סופר אדמין: <b>admin</b> | סיסמה: <b>admin123</b><br/>
                    <span className="mt-2 block">כדי להתחבר כלקוח, השתמש בפרטים שיצרת בפאנל.</span>
                </div>
            </div>
        </div>
    );
};

export default LoginPanel;