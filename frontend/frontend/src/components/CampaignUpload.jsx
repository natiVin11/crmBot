import React, { useState, useRef } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const CampaignUpload = ({ businessId }) => {
    // סטייטים לניהול הקובץ והנתונים
    const [fileData, setFileData] = useState(null);
    const [columns, setColumns] = useState([]);
    const [mapping, setMapping] = useState({ name: '', phone: '' });

    // סטייטים לניהול ההודעה
    const [template, setTemplate] = useState('שלום {{name}}, רצינו לעדכן אותך ש...');
    const textareaRef = useRef(null);

    // סטייטים לניהול שליחה
    const [config, setConfig] = useState({ minDelay: 15, maxDelay: 45 });
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

    // פונקציה שמטפלת בהעלאת הקובץ ומזהה עמודות אוטומטית
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const data = new Uint8Array(evt.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheet = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1 });

            if (sheet.length < 2) {
                return alert('הקובץ ריק או שאין בו מספיק נתונים.');
            }

            const headers = sheet[0];
            const rows = sheet.slice(1);

            setColumns(headers);
            setFileData(rows);

            // אלגוריתם זיהוי אוטומטי לעמודות שם וטלפון
            const detectedName = headers.find(h => typeof h === 'string' && /name|שם/i.test(h)) || '';
            const detectedPhone = headers.find(h => typeof h === 'string' && /phone|טלפון|נייד|מספר/i.test(h)) || '';

            setMapping({ name: detectedName, phone: detectedPhone });
            setStatusMessage({ type: 'success', text: `קובץ נטען בהצלחה! נמצאו ${rows.length} שורות.` });
        };
        reader.readAsArrayBuffer(file);
    };

    // פונקציה להזרקת משתנים (כמו {{name}}) לתוך תיבת הטקסט במיקום הסמן
    const insertVariable = (variable) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = template;

        const before = text.substring(0, start);
        const after = text.substring(end, text.length);

        const newText = before + variable + after;
        setTemplate(newText);

        // החזרת הפוקוס לתיבת הטקסט אחרי ההוספה
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + variable.length, start + variable.length);
        }, 0);
    };

    // פונקציה לשליחת הנתונים לשרת (מעודכנת וחסינה יותר)
    const handleSend = async () => {
        if (!mapping.phone) {
            return alert('חובה לבחור איזו עמודה מכילה את מספרי הטלפון!');
        }

        setLoading(true);
        setStatusMessage({ type: '', text: '' });

        const nameIdx = columns.indexOf(mapping.name);
        const phoneIdx = columns.indexOf(mapping.phone);

        console.log("📊 עמודות שזוהו:", columns);
        console.log("🔍 אינדקס עמודת טלפון שנבחרה:", phoneIdx);

        // יצירת מערך נקי של אנשי קשר לשליחה עם המרה בטוחה לטקסט
        const contacts = fileData.map((row, index) => {
            const rawPhone = row[phoneIdx];
            const rawName = nameIdx !== -1 ? row[nameIdx] : '';

            // המרה בטוחה לטקסט (String) וניקוי רווחים, למקרה שהאקסל מתייחס לזה כמספר
            const safePhone = rawPhone !== undefined && rawPhone !== null ? String(rawPhone).trim() : '';
            const safeName = rawName !== undefined && rawName !== null ? String(rawName).trim() : '';

            return {
                name: safeName,
                phone: safePhone
            };
        }).filter(c => c.phone.length >= 7); // מסנן החוצה שורות ריקות או כאלה שיש בהן פחות מ-7 תווים (לא הגיוני למספר טלפון)

        console.log("✅ אנשי קשר תקינים שנמצאו לאחר סינון:", contacts);

        if (contacts.length === 0) {
            setLoading(false);
            console.warn("⚠️ נתוני הקובץ הגולמיים (5 שורות ראשונות):", fileData.slice(0, 5));
            return alert('לא נמצאו נתונים תקינים לשליחה. אנא פתח את חלון הפיתוח בדפדפן (F12 -> Console) כדי לראות מה המערכת קראה מהאקסל.');
        }

        try {
            const response = await axios.post('http://localhost:3001/api/campaigns/upload', {
                businessId,
                contactsData: contacts,
                messageTemplate: template,
                delayRange: { min: parseInt(config.minDelay), max: parseInt(config.maxDelay) }
            });

            setStatusMessage({ type: 'success', text: `✅ ${response.data.message}` });

            // איפוס קובץ אחרי שליחה מוצלחת (אופציונלי)
            // setFileData(null);
        } catch (err) {
            setStatusMessage({ type: 'error', text: `❌ שגיאה: ${err.response?.data?.error || 'תקלה בשרת'}` });
        } finally {
            setLoading(false);
        }
    };

    // יצירת תצוגה מקדימה להודעה (לוקח את השם מהשורה הראשונה באקסל)
    const getPreviewText = () => {
        if (!fileData || !mapping.name) return template.replace('{{name}}', '[שם הלקוח]');
        const nameIdx = columns.indexOf(mapping.name);
        const firstName = fileData[0][nameIdx] || '[שם הלקוח]';
        return template.replace('{{name}}', firstName);
    };

    return (
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden" dir="rtl">
            <div className="bg-blue-600 p-4 text-white">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                        <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
                    </svg>
                    שגר קמפיין הודעות
                </h2>
            </div>

            <div className="p-6 space-y-6">
                {/* שלב 1: העלאת הקובץ ומיפוי */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <h3 className="font-bold text-gray-700 mb-3 text-sm">1. ייבוא נמענים מאקסל</h3>

                    {!fileData ? (
                        <div className="border-2 border-dashed border-blue-300 bg-blue-50/50 p-8 rounded-xl text-center transition-colors hover:bg-blue-50">
                            <input type="file" accept=".xlsx, .xls" onChange={handleFileChange} className="hidden" id="excel-upload" />
                            <label htmlFor="excel-upload" className="cursor-pointer flex flex-col items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-blue-500 mb-2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                                </svg>
                                <span className="text-blue-700 font-bold">לחץ כאן לבחירת קובץ Excel</span>
                                <span className="text-gray-400 text-xs mt-1">חובה להכיל עמודת טלפון</span>
                            </label>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between bg-green-50 border border-green-200 p-3 rounded-lg text-green-700 text-sm font-medium">
                                <span>נמצאו {fileData.length} נמענים פוטנציאליים</span>
                                <button onClick={() => setFileData(null)} className="text-red-500 hover:underline text-xs">החלף קובץ</button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">עמודת מספר טלפון:</label>
                                    <select value={mapping.phone} onChange={e => setMapping({...mapping, phone: e.target.value})} className="w-full border border-gray-300 p-2 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none text-sm">
                                        <option value="">-- בחר עמודה --</option>
                                        {columns.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">עמודת שם לקוח (אופציונלי):</label>
                                    <select value={mapping.name} onChange={e => setMapping({...mapping, name: e.target.value})} className="w-full border border-gray-300 p-2 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none text-sm">
                                        <option value="">-- ללא שם --</option>
                                        {columns.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* שלב 2: ניסוח ההודעה */}
                <div className={`transition-opacity ${!fileData ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                    <h3 className="font-bold text-gray-700 mb-3 text-sm">2. ניסוח הודעה אישית</h3>

                    <div className="border border-gray-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                        {/* סרגל כלים (כפתורי תגיות) */}
                        <div className="bg-gray-100 p-2 border-b flex gap-2">
                            <button
                                onClick={() => insertVariable('{{name}}')}
                                type="button"
                                className="bg-white border border-gray-300 text-gray-700 px-3 py-1 rounded shadow-sm text-xs font-bold hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center gap-1"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" /></svg>
                                הוסף שם לקוח
                            </button>
                        </div>

                        <textarea
                            ref={textareaRef}
                            value={template}
                            onChange={e => setTemplate(e.target.value)}
                            className="w-full p-4 outline-none resize-y min-h-[120px] text-gray-800"
                            placeholder="כתוב את ההודעה כאן..."
                        />
                    </div>

                    {/* תצוגה מקדימה חכמה */}
                    <div className="mt-3 bg-green-50/50 border border-green-200 rounded-lg p-3">
                        <span className="text-xs font-bold text-green-700 block mb-1">👁️ איך זה ייראה ללקוח?</span>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{getPreviewText()}</p>
                    </div>
                </div>

                {/* שלב 3: הגדרות שליחה */}
                <div className={`transition-opacity ${!fileData ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                    <h3 className="font-bold text-gray-700 mb-3 text-sm">3. הגדרות מניעת חסימה (Anti-Spam)</h3>
                    <div className="flex gap-4 items-center bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <div className="flex-1">
                            <label className="block text-xs text-gray-600 mb-1">השהייה מינימלית (שניות)</label>
                            <input type="number" value={config.minDelay} onChange={e => setConfig({...config, minDelay: e.target.value})} className="w-full border p-2 rounded-lg text-center" />
                        </div>
                        <span className="text-gray-400 font-bold mt-4">-</span>
                        <div className="flex-1">
                            <label className="block text-xs text-gray-600 mb-1">השהייה מקסימלית (שניות)</label>
                            <input type="number" value={config.maxDelay} onChange={e => setConfig({...config, maxDelay: e.target.value})} className="w-full border p-2 rounded-lg text-center" />
                        </div>
                    </div>
                </div>

                {/* הודעות סטטוס וכפתור שליחה */}
                {statusMessage.text && (
                    <div className={`p-3 rounded-lg text-sm font-bold ${statusMessage.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {statusMessage.text}
                    </div>
                )}

                <button
                    onClick={handleSend}
                    disabled={loading || !fileData}
                    className={`w-full py-4 rounded-xl font-bold text-lg shadow-md transition-all ${loading || !fileData ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg active:scale-[0.98]'}`}
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            מעבד ומזרים לתור...
                        </span>
                    ) : (
                        `שגר קמפיין עכשיו`
                    )}
                </button>
            </div>
        </div>
    );
};

export default CampaignUpload;