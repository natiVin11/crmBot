import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { io } from 'socket.io-client';

const QRCodeScanner = ({ businessId }) => {
    const [qrCode, setQrCode] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [statusMessage, setStatusMessage] = useState('טוען קוד התחברות...');

    useEffect(() => {
        if (!businessId) return;

        // התחברות ל-WebSocket עם מזהה העסק
        const socket = io('http://localhost:3001', {
            query: { businessId },
            reconnection: false // מונע הצפת בקשות חיבור במקרה של שגיאה זמנית
        });

        // האזנה לאירוע חיבור לשרת ה-Node.js
        socket.on('connect', () => {
            console.log('Connected to WebSocket server');
            // בקשה מהשרת להפעיל את הוואטסאפ של העסק הזה
            socket.emit('start_whatsapp');
        });

        // קבלת ה-QR קוד מהשרת
        socket.on('qr_code', (data) => {
            console.log('Received QR Code');
            setQrCode(data.qr);
            setStatusMessage('סרוק את הברקוד מאפליקציית הוואטסאפ שלך (מכשירים מקושרים)');
        });

        // אישור שהוואטסאפ מחובר
        socket.on('whatsapp_ready', () => {
            console.log('WhatsApp is ready!');
            setIsConnected(true);
            setQrCode(''); // מחיקת ה-QR כשהחיבור מצליח
            setStatusMessage('');
        });

        // טיפול בשגיאות התחברות (למשל, אם השרת של Node.js למטה)
        socket.on('connect_error', () => {
            setStatusMessage('שגיאת תקשורת עם השרת (וודא ש-Backend רץ)');
        });

        // ניקוי בעת יציאה מהקומפוננטה
        return () => {
            console.log('Disconnecting socket');
            socket.disconnect();
        };
    }, [businessId]);

    return (
        <div className="p-6 bg-white rounded-xl shadow-md text-center flex flex-col items-center">
            <h2 className="text-2xl font-bold mb-4">חיבור וואטסאפ לעסק</h2>

            {isConnected ? (
                <div className="text-green-600 font-bold text-xl py-8">
                    ✅ מחובר בהצלחה! הבוט מוכן.
                </div>
            ) : qrCode ? (
                <div className="flex flex-col items-center justify-center animate-fade-in">
                    <div className="p-4 bg-white border-4 border-gray-100 rounded-lg shadow-sm">
                        <QRCodeSVG value={qrCode} size={256} level="H" />
                    </div>
                    <p className="mt-6 text-gray-600 font-medium">{statusMessage}</p>
                </div>
            ) : (
                <div className="text-gray-500 py-12 flex flex-col items-center">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    {statusMessage}
                </div>
            )}
        </div>
    );
};

export default QRCodeScanner;