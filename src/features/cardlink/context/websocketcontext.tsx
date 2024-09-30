import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import 'react-native-get-random-values';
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
    const [connectionMessage, setConnectionMessage] = useState('');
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
            setConnectionMessage(`Connected to ${url}`);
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
            setConnectionMessage('Connection couldn’t be established.');
            setIsConnected(false);
            setSocket(null);
        };

        ws.onclose = (e) => {
            console.log('WebSocket connection closed:', e.reason);
            setConnectionMessage('Connection closed');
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
        messageHandlers.current.push(handler);  // Register the handler
    };

    return (
        <WebSocketContext.Provider value={{ socket, connectionMessage, isConnected, cardSessionId, connect, sendMessage, onMessage }}>
            {children}
        </WebSocketContext.Provider>
    );
};

const useWebSocketContext = () => {
    const context = useContext(WebSocketContext);
    if (!context) {
        throw new Error("useWebSocketContext must be used within a WebSocketProvider");
    }
    return context;
};

export { useWebSocketContext, WebSocketProvider };
