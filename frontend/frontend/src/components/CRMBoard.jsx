import React, { useState } from 'react';

const CRMBoard = ({ businessId }) => {
    const [leads, setLeads] = useState([
        { id: 1, name: 'יוסי כהן', phone: '0501234567', source: 'Instagram Lead', status: 'חדש', notes: 'מתעניין במערכת CRM' },
        { id: 2, name: 'שרית לוי', phone: '0529876543', source: 'WhatsApp Bot', status: 'במשא ומתן', notes: 'ביקשה הצעת מחיר עד מחר' },
        { id: 3, name: 'אבי ישראלי', phone: '0541122334', source: 'Facebook Ads', status: 'סגור/הצלחה', notes: 'שילם, להפעיל חשבון' }
    ]);

    const updateLeadStatus = (id, newStatus) => {
        setLeads(leads.map(lead => lead.id === id ? { ...lead, status: newStatus } : lead));
    };

    const updateNotes = (id, newNotes) => {
        setLeads(leads.map(lead => lead.id === id ? { ...lead, notes: newNotes } : lead));
    };

    const columns = ['חדש', 'במשא ומתן', 'סגור/הצלחה'];

    return (
        <div className="h-full flex flex-col" dir="rtl">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800">ניהול לידים חכם</h2>
                    <p className="text-gray-500 mt-1">עקוב אחרי הלקוחות שלך מכל הערוצים ונהל את תהליך המכירה.</p>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold shadow-md transition-colors">
                    + הוסף ליד ידנית
                </button>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
                {columns.map(col => (
                    <div key={col} className="bg-gray-100 p-4 rounded-2xl flex flex-col h-full border border-gray-200">
                        <div className="font-bold text-lg text-gray-700 mb-4 px-2 pb-2 border-b border-gray-300 flex justify-between">
                            {col}
                            <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">{leads.filter(l => l.status === col).length}</span>
                        </div>

                        <div className="flex flex-col gap-4 overflow-y-auto">
                            {leads.filter(lead => lead.status === col).map(lead => (
                                <div key={lead.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="font-bold text-gray-800">{lead.name}</div>
                                        <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${
                                            lead.source.includes('Instagram') ? 'bg-pink-100 text-pink-700' :
                                                lead.source.includes('Facebook') ? 'bg-blue-100 text-blue-700' :
                                                    'bg-green-100 text-green-700'
                                        }`}>{lead.source}</span>
                                    </div>
                                    <div className="text-sm text-gray-600 mb-3" dir="ltr">{lead.phone}</div>

                                    <textarea
                                        value={lead.notes}
                                        onChange={(e) => updateNotes(lead.id, e.target.value)}
                                        placeholder="הערות לטיפול..."
                                        className="w-full text-xs border border-gray-100 bg-gray-50 rounded p-2 mb-3 outline-none focus:ring-1 focus:ring-blue-500 resize-none h-16"
                                    />

                                    <select
                                        value={lead.status}
                                        onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                                        className="w-full text-sm border-t border-gray-100 pt-2 bg-transparent font-medium text-gray-500 focus:outline-none cursor-pointer"
                                    >
                                        {columns.map(c => <option key={c} value={c}>העבר ל: {c}</option>)}
                                    </select>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CRMBoard;