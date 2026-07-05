import React, { useState } from 'react';
import QRCodeScanner from '../components/QRCodeScanner';
import ChatWindow from '../components/ChatWindow';
import CampaignUpload from '../components/CampaignUpload';
import CRMBoard from '../components/CRMBoard';
import Integrations from '../components/Integrations';

const BusinessPanel = ({ businessId }) => {
    const [activeTab, setActiveTab] = useState('chat');

    return (
        <div className="flex h-[calc(100vh-6rem)] bg-gray-100 rounded-2xl overflow-hidden shadow-2xl border border-gray-200" dir="rtl">

            {/* תפריט צד (Sidebar) */}
            <div className="w-64 bg-slate-900 text-slate-300 flex flex-col">
                <div className="p-6 border-b border-slate-700">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <span className="text-blue-500">Lion</span> OS Pro
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">מערכת ניהול עסק מתקדמת</p>
                </div>

                <div className="flex-1 py-4 flex flex-col gap-2 px-3">
                    <button onClick={() => setActiveTab('chat')} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'chat' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800 hover:text-white'}`}>
                        <span>💬</span> תיבת הודעות (WhatsApp)
                    </button>
                    <button onClick={() => setActiveTab('crm')} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'crm' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800 hover:text-white'}`}>
                        <span>📊</span> ניהול לקוחות (CRM)
                    </button>
                    <button onClick={() => setActiveTab('campaigns')} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'campaigns' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800 hover:text-white'}`}>
                        <span>🚀</span> שיגור קמפיינים
                    </button>
                    <button onClick={() => setActiveTab('integrations')} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'integrations' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800 hover:text-white'}`}>
                        <span>🔗</span> חיבורים (Meta / TikTok)
                    </button>
                </div>

                <div className="p-4 border-t border-slate-700 mt-auto">
                    <QRCodeScanner businessId={businessId} />
                </div>
            </div>

            {/* אזור התוכן המרכזי */}
            <div className="flex-1 overflow-y-auto bg-gray-50 relative">
                {activeTab === 'chat' && (
                    <div className="h-full p-6">
                        <ChatWindow businessId={businessId} />
                    </div>
                )}
                {activeTab === 'crm' && (
                    <div className="h-full p-6">
                        <CRMBoard businessId={businessId} />
                    </div>
                )}
                {activeTab === 'campaigns' && (
                    <div className="p-6 max-w-4xl mx-auto">
                        <CampaignUpload businessId={businessId} />
                    </div>
                )}
                {activeTab === 'integrations' && (
                    <div className="p-6 max-w-4xl mx-auto">
                        <Integrations businessId={businessId} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default BusinessPanel;