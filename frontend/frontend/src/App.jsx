import React, { useState } from 'react';
import BusinessPanel from './panels/BusinessPanel';
import SuperAdminPanel from './panels/SuperAdminPanel';
import LoginPanel from './panels/LoginPanel';

function App() {
    // שמירת פרטי המשתמש המחובר באמת (admin או business)
    const [authUser, setAuthUser] = useState(null);

    // שמירת מזהה העסק בו צופים כרגע (שימושי כשסופר-אדמין מתחבר לעסק של לקוח)
    const [activeBusinessId, setActiveBusinessId] = useState(null);

    // פונקציה שמופעלת לאחר התחברות מוצלחת ממסך ה-Login
    const handleLoginSuccess = (role, id) => {
        setAuthUser({ role, id });
        if (role === 'business') {
            setActiveBusinessId(id);
        }
    };

    // פונקציית התנתקות מלאה מהמערכת
    const handleLogout = () => {
        setAuthUser(null);
        setActiveBusinessId(null);
    };

    // אם המשתמש לא מחובר, נציג לו רק את מסך ההתחברות
    if (!authUser) {
        return <LoginPanel onLogin={handleLoginSuccess} />;
    }

    // בדיקה אם הסופר-אדמין צופה כרגע בלקוח
    const isImpersonating = authUser.role === 'admin' && activeBusinessId !== null;

    return (
        <div className="min-h-screen bg-gray-100" dir="rtl">
            {/* תפריט ניווט עליון למשתמשים מחוברים */}
            <nav className={`text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-50 transition-colors ${isImpersonating ? 'bg-orange-600' : 'bg-slate-800'}`}>
                <div className="flex items-center gap-4">
                    <h1 className="text-xl font-bold">WhatsApp SaaS</h1>

                    {!isImpersonating ? (
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${authUser.role === 'admin' ? 'bg-purple-500/20 text-purple-200' : 'bg-blue-500/20 text-blue-200'}`}>
                  {authUser.role === 'admin' ? 'Super Admin' : `Business #${activeBusinessId}`}
              </span>
                    ) : (
                        <div className="flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-lg border border-white/20">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                </span>
                            <span className="text-sm font-bold">אתה מחובר כרגע לעסק #{activeBusinessId} (מצב תמיכה)</span>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {/* כפתור חזרה לפאנל ניהול (מוצג רק לאדמין שמתחבר ללקוח) */}
                    {isImpersonating && (
                        <button
                            onClick={() => setActiveBusinessId(null)}
                            className="px-4 py-2 bg-white text-orange-600 hover:bg-gray-100 rounded font-bold transition-colors text-sm shadow-sm"
                        >
                            חזור לפאנל מנהלים
                        </button>
                    )}

                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded font-medium transition-colors text-sm"
                    >
                        התנתק
                    </button>
                </div>
            </nav>

            {/* אזור התוכן המשתנה בהתאם להרשאה */}
            <main className="p-8">
                {/* אדמין רגיל שלא בחר עסק יראה את פאנל האדמין */}
                {authUser.role === 'admin' && activeBusinessId === null && (
                    <SuperAdminPanel onImpersonate={(bizId) => setActiveBusinessId(bizId)} />
                )}

                {/* לקוח רגיל או אדמין שבחר עסק יראו את הפאנל של העסק */}
                {activeBusinessId !== null && (
                    <BusinessPanel businessId={activeBusinessId} />
                )}
            </main>
        </div>
    );
}

export default App;