import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import 'react-native-get-random-values';
import { StyleSheet } from 'react-native';
import { v4 as uuidv4 } from 'uuid';

interface WebSocketContextProps {
    socket: WebSocket | null;
    connectionMessage: string;
    isConnected: boolean;
    cardSessionId: string | null;
    connect: (url: string) => void;
    sendMessage: (message: string) => void;
    onMessage: (handler: (message: any) => void) => void;
}

const WebSocketContext = createContext<WebSocketContextProps>({
    socket: null,
    connectionMessage: '',
    isConnected: false,
    cardSessionId: null,
    connect: () => {},
    sendMessage: () => {},
    onMessage: () => {},
});

const WebSocketProvider = ({ children }: { children: React.ReactNode }) => {
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [connectionMessage, setConnectionMessage] = useState<{ text: string; style: object }[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [cardSessionId, setCardSessionId] = useState<string | null>(null);

    const messageHandlers = useRef<Array<(message: any) => void>>([]);

    const connect = (url: string) => {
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
        };

        ws.onclose = (e) => {
            console.log('WebSocket connection closed:', e.reason);
            setConnectionMessage([{ text: 'Verbindung geschlossen.', style: styles.errorText }]);
            setIsConnected(false);
            setSocket(null);
        };

    };

    const sendMessage = (message: string) => {
        if (socket && isConnected) {
            socket.send(message);
        } else {
            console.warn('WebSocket is not connected. Cannot send message.');
        }
    };

    const onMessage = (handler: (message: any) => void) => {
        messageHandlers.current.push(handler);
    };

    return (
        <WebSocketContext.Provider value={{ socket, connectionMessage, isConnected, cardSessionId, connect, sendMessage, onMessage }}>
            {children}
        </WebSocketContext.Provider>
    );
};

const styles = StyleSheet.create({
    connectedToText: {
        fontSize: 18,
    },
    webSocketUrlConnectedToText: {
        fontSize: 16,
    },
    errorText: {
        fontSize: 18,
    },
});

const useWebSocketContext = () => {
    const context = useContext(WebSocketContext);
    if (!context) {
        throw new Error("useWebSocketContext must be used within a WebSocketProvider");
    }
    return context;
};

export { useWebSocketContext, WebSocketProvider };
