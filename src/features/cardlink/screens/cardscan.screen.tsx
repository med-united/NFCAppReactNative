import React, { useState, useEffect } from 'react';
import { View, Button, Text, SafeAreaView, ScrollView, StyleSheet, DeviceEventEmitter } from 'react-native';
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
    let correlationId = '';
    let apduResponseCount = 0;

    const [loading, setLoading] = useState(false);
    const [scanResult, setScanResult] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const { sendMessage, isConnected, cardSessionId, onMessage } = useWebSocketContext();

    const [eRezeptTokens, setERezeptTokens] = useState(null);
    const [eRezeptBundles, setERezeptBundles] = useState(null);

    useEffect(() => {
        console.log('Received CAN Number:', canNumber);
    }, [canNumber]);

    useEffect(() => {
        const messageHandler = async (message) => {
            if (Array.isArray(message) && message.length > 0) {
                const messageData = message[0];

                if (messageData.type === 'sendAPDU' && message.length === 3) {
                    try {
                        const decodedPayload = JSON.parse(atob(messageData.payload));
                        console.log('Payload of sendAPDU message received:', decodedPayload);

                        correlationId = message[2];
                        console.log('correlationId', correlationId);

                        const decodedPayloadString = JSON.stringify(decodedPayload);

                        CardlinkModule.handleFirstSendAPDU(decodedPayloadString);

                    } catch (error) {
                        console.error('Error decoding sendAPDU payload:', error);
                    }
                } else if (messageData.type === 'eRezeptTokensFromAVS' && message.length === 3) {
                    try {
                        const decodedPayload = JSON.parse(decodeBase64ToUTF8(messageData.payload));
                        console.log('Payload of eRezeptTokensFromAVS message received:', decodedPayload);
                        setERezeptTokens(decodedPayload.tokens);

                    } catch (error) {
                        console.error('Error decoding sendAPDU payload:', error);
                    }
                } else if (messageData.type === 'eRezeptBundlesFromAVS' && message.length === 3) {
                    try {
                        const decodedPayload = JSON.parse(decodeBase64ToUTF8(messageData.payload));
                        console.log('Payload of eRezeptBundlesFromAVS message received:', decodedPayload);
                        setERezeptBundles(decodedPayload.bundles);

                        CardlinkModule.finishCardInsertionActivity();

                        setLoading(false);
                        setModalVisible(true);
                        setScanResult('Success');

                    } catch (error) {
                        console.error('Error decoding eRezeptBundlesFromAVS payload:', error);
                    }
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

    useEffect(() => {
        const egkDataListener = DeviceEventEmitter.addListener('onEgkDataEvent', (data) => {
            console.log('Received eGK data:', data);
            sendRegisterEGK(data);
        });

        const apduResponseListener = DeviceEventEmitter.addListener('onApduResponseEvent', (response) => {
            apduResponseCount += 1;
            console.log('Received APDU response:', response);
            sendApduResponse(response);
        });

        return () => {
            egkDataListener.remove();
            apduResponseListener.remove();
        };
    }, []);

    const startNFCScan = () => {
        setLoading(true);
        setScanResult('');
        setModalVisible(true);

        CardlinkModule.startCardInsertionActivity(canNumber)
            .then((nfcTag) => {
                console.log(`EGK data scanned: ${nfcTag}`);
                sendRegisterEGK(nfcTag);
            })
            .catch((error) => {
                console.error(`NFC scan failed: ${error.message}`);
            });

    };

    const decodeBase64ToUTF8 = (base64String) => {
        const binaryString = atob(base64String);
        return decodeURIComponent(escape(binaryString));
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

    const sendApduResponse = (response) => {
        if (isConnected && cardSessionId && response && correlationId) {
            response = response.replace(/\n/g, '');

            const payload = {
                response: response
            };

            const encodedPayload = btoa(JSON.stringify(payload));

            const message = JSON.stringify([
                {
                    type: 'sendAPDUResponse',
                    payload: encodedPayload
                },
                cardSessionId,
                correlationId
            ]);

            console.log('Sending sendAPDUResponse message:', message);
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

        router.push({
            pathname: 'cardlink/prescriptionretrieve',
            params: {
                tokens: eRezeptTokens,
                bundles: eRezeptBundles
            }
        });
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
