import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const ChatWindow = ({ businessId }) => {
    const [socket, setSocket] = useState(null);
    const [conversations, setConversations] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [inputText, setInputText] = useState('');

    useEffect(() => {
        // חיבור לשרת ה-WebSockets שלנו
        const newSocket = io('http://localhost:3001', { query: { businessId } });
        setSocket(newSocket);

        // האזנה להודעות חדשות שנכנסות או יוצאות
        newSocket.on('new_message', (messageData) => {
            setConversations(prev => {
                const existingChatIndex = prev.findIndex(c => c.phone === messageData.phone);
                let updatedChats = [...prev];

                if (existingChatIndex >= 0) {
                    // עדכון שיחה קיימת
                    updatedChats[existingChatIndex].messages.push(messageData);
                    updatedChats[existingChatIndex].lastUpdate = new Date();
                } else {
                    // יצירת שיחה חדשה בסרגל הצד
                    updatedChats.push({
                        phone: messageData.phone,
                        name: messageData.name || messageData.phone,
                        messages: [messageData],
                        lastUpdate: new Date(),
                        isBotMuted: false
                    });
                }

                // מיון מחדש - שיחות אחרונות למעלה
                return updatedChats.sort((a, b) => b.lastUpdate - a.lastUpdate);
            });
        });

        // טעינה ראשונית של היסטוריית שיחות (בפרודקשן יגיע מה-DB)
        fetchHistory();

        return () => newSocket.disconnect();
    }, [businessId]);

    const fetchHistory = async () => {
        try {
            // קריאה לשרת להביא את השיחות הפעילות של העסק
            const res = await axios.get(`http://localhost:3001/api/chat/history/${businessId}`);
            if (res.data && res.data.conversations) {
                setConversations(res.data.conversations);
            }
        } catch (error) {
            console.error('Error fetching chat history', error);
        }
    };

    const handleSendMessage = async () => {
        if (!inputText.trim() || !activeChat) return;

        const newMessage = { text: inputText, fromMe: true, timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };

        // עדכון מיידי במסך (Optimistic UI)
        setConversations(prev => {
            return prev.map(chat => {
                if (chat.phone === activeChat.phone) {
                    return { ...chat, messages: [...chat.messages, newMessage] };
                }
                return chat;
            });
        });

        try {
            await axios.post('http://localhost:3001/api/chat/send', {
                businessId,
                customerPhone: activeChat.phone,
                text: inputText
            });
            setInputText('');
        } catch (error) {
            alert('שגיאה בשליחת ההודעה.');
        }
    };

    const handleMuteBot = async (phone) => {
        try {
            await axios.post('http://localhost:3001/api/chat/mute-bot', { businessId, phone });
            alert('הבוט הושתק עבור לקוח זה.');
        } catch (error) {
            console.error('Error muting bot', error);
        }
    };

    return (
        <div className="flex h-[700px] rounded-xl overflow-hidden shadow-lg border border-gray-200" dir="rtl">

            {/* סרגל צד - רשימת שיחות */}
            <div className="w-1/3 bg-white border-l border-gray-200 flex flex-col">
                <div className="bg-slate-50 p-4 border-b border-gray-200">
                    <h3 className="font-bold text-gray-700">שיחות פעילות</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {conversations.map(chat => (
                        <div
                            key={chat.phone}
                            onClick={() => setActiveChat(chat)}
                            className={`p-4 border-b cursor-pointer transition-colors ${activeChat?.phone === chat.phone ? 'bg-blue-50 border-r-4 border-r-blue-600' : 'hover:bg-gray-50'}`}
                        >
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-gray-800">{chat.name}</span>
                                <span className="text-xs text-gray-400">12:00</span>
                            </div>
                            <div className="text-sm text-gray-500 truncate" dir="ltr">
                                {chat.phone}
                            </div>
                        </div>
                    ))}
                    {conversations.length === 0 && (
                        <div className="p-8 text-center text-gray-400 text-sm">אין שיחות פעילות כרגע</div>
                    )}
                </div>
            </div>

            {/* אזור הצ'אט המרכזי */}
            <div className="w-2/3 flex flex-col bg-[#efeae2] relative">
                {activeChat ? (
                    <>
                        {/* Header */}
                        <div className="bg-slate-800 text-white p-4 flex justify-between items-center shadow-md z-10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-slate-600 rounded-full flex items-center justify-center text-xl">👤</div>
                                <div>
                                    <div className="font-bold">{activeChat.name}</div>
                                    <div className="text-xs text-slate-300 ltr text-left" dir="ltr">{activeChat.phone}</div>
                                </div>
                            </div>
                            <button onClick={() => handleMuteBot(activeChat.phone)} className="text-xs bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-full shadow-sm transition-colors font-bold">
                                השתק AI לשיחה זו
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 p-6 overflow-y-auto" style={{ backgroundImage: "url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')" }}>
                            {activeChat.messages.map((msg, idx) => (
                                <div key={idx} className={`mb-4 flex ${msg.fromMe ? 'justify-start' : 'justify-end'}`}>
                                    <div className={`max-w-[75%] p-3 rounded-lg shadow-sm relative ${msg.fromMe ? 'bg-[#d9fdd3] rounded-tr-none' : 'bg-white rounded-tl-none'}`}>
                                        <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                        <span className="text-[10px] text-gray-400 block text-left mt-2">{msg.timestamp || 'עכשיו'}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-slate-100 flex gap-3 items-end">
                            <textarea
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="הקלד הודעה... (הודעה ידנית תשתיק את הבוט אוטומטית)"
                                className="flex-1 border-0 rounded-lg px-4 py-3 resize-none focus:ring-0 shadow-sm"
                                rows="1"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendMessage();
                                    }
                                }}
                            />
                            <button
                                onClick={handleSendMessage}
                                className="bg-blue-600 hover:bg-blue-700 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-md transition-transform active:scale-95"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 -ml-1">
                                    <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
                                </svg>
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-20 h-20 mb-4 opacity-50">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.08 1.157.14 1.74.181V21l4.155-4.155" />
                        </svg>
                        <p className="text-xl font-bold text-gray-500">בחר שיחה כדי להתחיל</p>
                        <p className="text-sm mt-2">כאן יופיעו הלידים והלקוחות שפונים אליך</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatWindow;