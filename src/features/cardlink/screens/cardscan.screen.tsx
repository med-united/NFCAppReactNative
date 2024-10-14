import React, { useState, useEffect } from 'react';
import { View, Button, Text, SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeModules } from 'react-native';
import { CardScanModal } from '@features/cardlink/screens/cardscan.modal';
import { useRouter } from 'expo-router';
import { useWebSocketContext } from '@features/cardlink/context';
import { v4 as uuidv4 } from 'uuid';

const { CardlinkModule } = NativeModules;

const CardScanScreen = () => {
    const route = useRoute();
    const router = useRouter();
    const { canNumber } = route.params || { canNumber: '' };

    const [loading, setLoading] = useState(false);
    const [scanResult, setScanResult] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const { sendMessage, isConnected, cardSessionId, onMessage } = useWebSocketContext();

    useEffect(() => {
        console.log('Received CAN Number:', canNumber);
    }, [canNumber]);

    useEffect(() => {
        const messageHandler = (message) => {
            if (Array.isArray(message) && message.length > 0) {
                const messageData = message[0];

                if (messageData.type === 'sendAPDU') {
                    try {
                        const decodedPayload = JSON.parse(atob(messageData.payload));
                        console.log('Received sendAPDU message:', decodedPayload);

                        const decodedPayloadString = JSON.stringify(decodedPayload);

                        CardlinkModule.handleFirstSendAPDU(decodedPayloadString)
                            .then(() => {
                                console.log("Payload sent to native module");
                            })
                            .catch((error) => {
                                console.error("Error sending payload to native module:", error);
                            });

                    } catch (error) {
                        console.error('Error decoding sendAPDU payload:', error);
                    }
                } else {
                    console.log('Unhandled message type:', messageData.type);
                }
            } else {
                console.log('Unexpected message format:', message);
            }
        };
        onMessage(messageHandler);

        return () => {
            onMessage(() => {});
        };
    }, [onMessage]);

    const startNFCScan = () => {
        setLoading(true);
        setScanResult('');
        setModalVisible(true);

        CardlinkModule.startCardInsertionActivity()
            .then((nfcTag) => {
                setLoading(false);
                console.log(`NFC Tag scanned: ${nfcTag}`);
                setScanResult('NFC Tag scanned successfully!');

                sendRegisterEGK(nfcTag);
            })
            .catch((error) => {
                setLoading(false);
                const errorMessage = `NFC scan failed: ${error.message}`;
                setScanResult(errorMessage);
                console.error(errorMessage);
            });
    };

    const sendRegisterEGK = (nfcTag) => {
        if (isConnected && cardSessionId && nfcTag) {
            const uuid = uuidv4();

            const { cvcCA, client, gdo, atr, x509AuthRSA, cvcAuth, x509AuthECC, cardVersion } = JSON.parse(nfcTag);

            const payload = {
                cvcCA: cvcCA,
                client: client,
                gdo: gdo,
                atr: atr,
                x509AuthRSA: x509AuthRSA,
                cvcAuth: cvcAuth,
                x509AuthECC: x509AuthECC,
                cardSessionId: cardSessionId,
                cardVersion: cardVersion
            };

            const encodedPayload = btoa(JSON.stringify(payload));

            const message = JSON.stringify([
                {
                    type: 'registerEGK',
                    payload: encodedPayload
                },
                cardSessionId,
                uuid
            ]);

            console.log('Sending registerEGK message:', message);
            sendMessage(message);
        } else {
            console.warn('WebSocket is not connected or missing data. Cannot send message.');
            alert('WebSocket is not connected!');
        }
    };

    const handleModalClose = () => {
        console.log("Close button clicked");
        setModalVisible(false);
        setScanResult('');

        router.push('cardlink/prescriptionretrieve');
    };

    return (
        <SafeAreaView style={{ flex: 1 }}>
            {!modalVisible && (
                <ScrollView contentContainerStyle={styles.container}>
                    <View style={{ alignItems: 'center' }}>
                        <Text style={styles.titleText}>NFC Card Scanner</Text>
                        <Text style={styles.subtitleText}>Your CAN number is: {canNumber}</Text>

                        <View style={styles.buttonContainer}>
                            <Button title="Start NFC Scan" onPress={startNFCScan} />
                        </View>
                    </View>
                </ScrollView>
            )}

            <CardScanModal
                visible={modalVisible}
                onClose={handleModalClose}
                loading={loading}
                scanResult={scanResult}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    titleText: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    buttonContainer: {
        marginBottom: 20,
    },
});

export { CardScanScreen };
