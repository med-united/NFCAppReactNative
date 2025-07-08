import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import 'react-native-get-random-values';
import { StyleSheet } from 'react-native';
import { v4 as uuidv4 } from 'uuid';

interface WebSocketContextProps {
    socket: WebSocket | null;
    connectionMessage: Array<{ text: string; style: object }>;
    isConnected: boolean;
    cardSessionId: string | null;
    connect: (url: string) => Promise<void>;
    sendMessage: (message: string) => void;
    onMessage: (handler: (message: any) => void) => void;
    setConnectionMessage: React.Dispatch<React.SetStateAction<{ text: string; style: object }[]>>;
    removeMessageHandler: (handler: (message: any) => void) => void;
}

const WebSocketContext = createContext<WebSocketContextProps>({
    socket: null,
    connectionMessage: [],
    isConnected: false,
    cardSessionId: null,
    connect: () => Promise.resolve(),
    sendMessage: () => {},
    onMessage: () => {},
    setConnectionMessage: () => {},
    removeMessageHandler: () => {}
});

const WebSocketProvider = ({ children }: { children: React.ReactNode }) => {
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [connectionMessage, setConnectionMessage] = useState<{ text: string; style: object }[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [cardSessionId, setCardSessionId] = useState<string | null>(null);
    const messageHandlers = useRef<Array<(message: any) => void>>([]);

    const connect = useCallback((url: string) => {
        return new Promise<void>((resolve, reject) => {
            if (socket) {
                socket.close();
            }
    
            const ws = new WebSocket(url);
    
            ws.onopen = () => {
                console.log('WebSocket connection opened');
                setConnectionMessage([
                    { text: 'Verbunden mit\n\n', style: styles.connectedToText },
                    { text: url, style: styles.webSocketUrlConnectedToText }
                ]);
                setIsConnected(true);
                setSocket(ws);
                const newCardSessionId = uuidv4();
                console.log('Generated cardSessionId:', newCardSessionId);
                setCardSessionId(newCardSessionId);
                resolve();
            };

            ws.onmessage = (e) => {
                console.log('Message received:', e.data);
                const message = JSON.parse(e.data);
    
                messageHandlers.current.forEach(handler => handler(message));
            };
    
            ws.onerror = (e) => {
                console.error('WebSocket error:', e);
                setConnectionMessage([{ text: 'Bei der Verbindung ist ein Fehler aufgetreten.', style: styles.errorText }]);
                setIsConnected(false);
                setSocket(null);
                reject(new Error('Connection failed'));
            };
    
            ws.onclose = (e) => {
                console.log('WebSocket connection closed:', e.reason);
                setConnectionMessage([{ text: 'Verbindung geschlossen.', style: styles.errorText }]);
                setIsConnected(false);
                setSocket(null);
                reject(new Error('Connection closed'));
            };
        });
    }, [socket]);

    const sendMessage = (message: string) => {
        if (socket && isConnected) {
            console.log("Sending message:", message);
            socket.send(message);
        } else {
            console.warn('WebSocket is not connected. Cannot send message.');
        }
    };

    const onMessage = (handler: (message: any) => void) => {
        messageHandlers.current.push(handler);
    };

    const removeMessageHandler = (handler: (message: any) => void) => {
        messageHandlers.current = messageHandlers.current.filter(h => h !== handler);
    };

    return (
        <WebSocketContext.Provider value={{
            socket,
            connectionMessage,
            isConnected,
            cardSessionId,
            connect,
            sendMessage,
            onMessage,
            setConnectionMessage,
            removeMessageHandler
        }}>
            {children}
        </WebSocketContext.Provider>
    );
};

const styles = StyleSheet.create({
    connectedToText: { fontSize: 18, color: 'green' },
    webSocketUrlConnectedToText: { fontSize: 16, color: 'blue' },
    errorText: { fontSize: 18, color: 'red' },
});

const useWebSocketContext = () => {
    const context = useContext(WebSocketContext);
    if (!context) {
        throw new Error("useWebSocketContext must be used within a WebSocketProvider");
    }
    return context;
};

export { useWebSocketContext, WebSocketProvider };
