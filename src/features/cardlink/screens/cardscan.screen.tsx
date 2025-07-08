import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, StyleSheet, DeviceEventEmitter, NativeModules, Image, Dimensions, Platform, NativeEventEmitter } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { CardScanModal } from '@features/cardlink/screens/cardscan.modal';
import { useRouter } from 'expo-router';
import { useWebSocketContext } from '@features/cardlink/context';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '../../../shared/components';

const { CardlinkModule } = NativeModules;

const CardScanScreen = () => {
    const route = useRoute();
    const router = useRouter();
    const { canNumber } = route.params || { canNumber: '' };
    let correlationId = '';
    let apduResponseCount = 0;
    const screenWidth = Dimensions.get('window').width;

    const [loading, setLoading] = useState(false);
    const [scanResult, setScanResult] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const { sendMessage, isConnected, cardSessionId, onMessage, removeMessageHandler } = useWebSocketContext();

    const [eRezeptTokens, setERezeptTokens] = useState(null);
    const [eRezeptBundles, setERezeptBundles] = useState(null);

    const eventEmitter = new NativeEventEmitter(CardlinkModule);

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

                        CardlinkModule.handleSendAPDU(decodedPayloadString);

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
                        setScanResult('Rezepte erfolgreich erhalten.');

                        if (Platform.OS === 'ios' && eRezeptTokens && eRezeptBundles && eRezeptTokens !== '' && eRezeptBundles !== '') {
                            handleModalClose();
                        }

                    } catch (error) {
                        console.error('Error decoding eRezeptBundlesFromAVS payload:', error);
                    }
                }

            } else {
                console.log('Unexpected message format:', message);
            }
        };
        console.log('MessageHandler: Addding message handler for WebSocket messages');
        onMessage(messageHandler);

        return () => {
            console.log('MessageHandler: Cleaning up message handler');
            removeMessageHandler(messageHandler);
        };
    }, [onMessage]);

    const handleEgkRegister =  useCallback((data) => {
        console.log('Received eGK data:', data);
        sendRegisterEGK(data);
    }, []);

    const handleApduResponseListener = useCallback((response) => {
        apduResponseCount += 1;
        console.log('Received APDU response:', response);
        sendApduResponse(response);
    }, []);


    useEffect(() => {
        console.log('Setting up event listeners for eGK data and APDU responses');
        const egkDataListener = eventEmitter.addListener('onEgkDataEvent', handleEgkRegister);
        const apduResponseListener = eventEmitter.addListener('onApduResponseEvent', handleApduResponseListener);

        return () => {
            console.log('Removing event listeners for eGK data and APDU responses');
            egkDataListener.remove();
            apduResponseListener.remove();
        };
    }, [handleEgkRegister, handleApduResponseListener]);

    const startNFCScan = async () => {
        setLoading(true);
        setScanResult('');

        if (Platform.OS === 'ios') {
            setModalVisible(false);
        } else {
            setModalVisible(true);
        }
    
        console.log("canNumber");
        console.log(canNumber);
        console.log("cardSessionId");
        console.log(cardSessionId);
    
        try {
            await CardlinkModule.startCardInsertionActivity(canNumber, cardSessionId);
            console.log('Card scanned successfully');
        } catch (error) {
            console.error(`NFC scan failed: ${error.message}`);
        }
    };

    const decodeBase64ToUTF8 = (base64String) => {
        const binaryString = atob(base64String);
        return decodeURIComponent(escape(binaryString));
    };

    const sendRegisterEGK = (egkCardData) => {
        if (isConnected && cardSessionId && egkCardData) {
            const uuid = uuidv4();

            const { cvcCA, client, gdo, atr, x509AuthRSA, cvcAuth, x509AuthECC, cardVersion } = JSON.parse(egkCardData);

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
                    <View style={{ flex: 1, alignItems: 'center' }}>
                        <Text style={styles.titleText}>SCHRITT 4</Text>
                        <Text style={styles.subtitleTextBold}>NFC-Scan der Gesundheitskarte.</Text>
                        <Text style={styles.subtitleText}>CAN-Nummer der Karte: {canNumber}</Text>
                        {/* Card scan image */}
                        <Image
                            source={require('../../../assets/kartenverbindung_framed.png')}
                            style={{
                                width: screenWidth * 0.9,
                                height: (screenWidth * 0.65) * (2534 / 1370),
                                marginBottom: 20,
                            }}
                            resizeMode="contain"
                        />
                        <View style={styles.buttonContainer}>
                            <Button title="NFC-Scan starten" onPress={startNFCScan} icon='cellphone-nfc'/>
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
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subtitleText: {
        fontSize: 16,
        color: 'gray',
        marginBottom: 20,
    },
    subtitleTextBold: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'gray',
        marginBottom: 20,
    },
    buttonContainer: {
        marginBottom: 20,
    },
});

export { CardScanScreen };
