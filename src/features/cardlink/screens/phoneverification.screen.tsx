import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, Modal, Image, Dimensions, Alert, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useWebSocketContext } from '@features/cardlink/context';
import { useRouter } from 'expo-router';
import { Button } from '../../../shared/components';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const PhoneVerificationScreen = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [smsCode, setSmsCode] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const { sendMessage, isConnected, cardSessionId, onMessage } = useWebSocketContext();
    const [isModalVisible, setModalVisible] = useState(false);
    const router = useRouter();
    const screenWidth = Dimensions.get('window').width;

    useEffect(() => {
        const messageHandler = (message) => {
            if (Array.isArray(message) && message.length > 0) {
                const messageData = message[0];

                if (messageData.type === 'confirmSMSCodeResponse') {
                    try {
                        const decodedPayload = JSON.parse(atob(messageData.payload));
                        console.log(decodedPayload);

                        if (decodedPayload.result === 'SUCCESS') {
                            router.push('cardlink/caninsertion');
                        } else {
                            setErrorMessage("Der von Ihnen eingegebene Bestätigungscode ist falsch. Bitte versuchen Sie es erneut.");
                        }
                    } catch (error) {
                        console.error("Error decoding payload:", error);
                    }
                }
            } else {
                console.log("Unexpected message format:", message);
            }
        };

        onMessage(messageHandler);

        return () => {};
    }, [onMessage, router]);

    useFocusEffect(
        useCallback(() => {
            return () => {
                setPhoneNumber('');
                setSmsCode('');
                setErrorMessage('');
            };
        }, [])
    );

    const handleSendRequestSMSCode = () => {
        if (!phoneNumber.trim()) {
            Alert.alert('Warnung', 'Bitte geben Sie Ihre Telefonnummer ein, um fortzufahren.');
            return;
        }

        console.log('isConnected:', isConnected);
        console.log('cardSessionId:', cardSessionId);
        if (isConnected && cardSessionId) {
            const payload = {
                senderId: 'cardlink',
                textTemplate: 'Bitte geben Sie in der CardLink App folgenden Code ein: {0}',
                phoneNumber: phoneNumber,
                textReassignmentTemplate: 'Ihre Gesundheitskarte {0} wurde der Telefonnummer {1} neu zugeordnet. Wenn Sie diese Telefonnummer kennen, ist alles in Ordnung. Wenn Ihre Karte gestohlen wurde, lassen Sie diese bitte von Ihrer Versicherung sperren.'
            };

            const encodedPayload = btoa(JSON.stringify(payload));

            const message = JSON.stringify([
                {
                    type: 'requestSMSCode',
                    payload: encodedPayload
                },
                cardSessionId
            ]);

            console.log('Sending message:', message);
            sendMessage(message);

            setModalVisible(true);
        } else {
            console.warn('WebSocket is not connected. Cannot send message.');
            Alert.alert('Fehler', 'WebSocket is not connected!');
        }
    };

    const handleConfirmSMSCode = () => {
        if (!smsCode.trim()) {
            Alert.alert('Warnung', 'Bitte geben Sie den SMS-Code ein.');
            return;
        }

        if (!/^\d{6}$/.test(smsCode)) {
            Alert.alert('Warnung', 'Der Bestätigungscode muss 6-stellig sein und darf nur Ziffern enthalten.');
            return;
        }
    
        const confirmPayload = {
            smsCode: smsCode
        };
    
        const encodedConfirmPayload = btoa(JSON.stringify(confirmPayload));
    
        const message = JSON.stringify([
            {
                type: 'confirmSMSCode',
                payload: encodedConfirmPayload
            },
            cardSessionId
        ]);
    
        console.log('Sending confirmSMSCode message:', message);
        sendMessage(message);
    
        setErrorMessage('');
    };

    return (
        <KeyboardAwareScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
            enableOnAndroid={true}
            extraHeight={150}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.content}>
                    <Text style={styles.titleText}>SCHRITT 2</Text>
                    <Text style={styles.subtitleTextBold}>Telefonische Verifizierung.</Text>

                    {/* Insert phone image */}
                    <Image
                        source={require('../../../assets/insert_phone.png')}
                        style={{
                            width: screenWidth * 0.9,
                            height: (screenWidth * 0.6) * (1000 / 1000),
                            marginBottom: 20,
                        }}
                        resizeMode="contain"
                    />

                    <Text style={styles.subtitleText}>Bitte geben Sie Ihre Telefonnummer ein.</Text>

                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Telefonnummer"
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            keyboardType="phone-pad"
                        />
                    </View>

                    <Button
                        title="Bestätigungscode senden"
                        onPress={handleSendRequestSMSCode}
                        disabled={!isConnected || !cardSessionId}
                        icon="send"
                    />

                    {/* Modal for entering SMS Code */}
                    <Modal
                        transparent={true}
                        animationType="slide"
                        visible={isModalVisible}
                        onRequestClose={() => setModalVisible(false)}
                    >
                        <View style={styles.modalContainer}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Bitte geben Sie den erhaltenen SMS-Bestätigungscode ein.</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="6-stelliger SMS Code"
                                    value={smsCode}
                                    onChangeText={setSmsCode}
                                    keyboardType="numeric"
                                    autoComplete="sms-otp"
                                />

                                {/* Error message display */}
                                {errorMessage ? (
                                    <Text style={styles.errorText}>{errorMessage}</Text>
                                ) : null}

                                <View style={styles.buttonRow}>
                                    <Button
                                        title="Abbrechen"
                                        onPress={() => setModalVisible(false)}
                                        style={styles.cancelButton}
                                        icon="cancel"
                                    />

                                    <Button
                                        title="Bestätigen"
                                        onPress={handleConfirmSMSCode}
                                        style={styles.confirmButton}
                                        icon="check"
                                    />
                                </View>
                            </View>
                        </View>
                    </Modal>
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAwareScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContainer: {
        padding: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        width: '100%',
        alignItems: 'center',
    },
    inputContainer: {
        width: '85%',
        alignItems: 'center',
    },
    input: {
        borderColor: 'gray',
        borderWidth: 1,
        padding: 10,
        width: '100%',
        marginVertical: 10,
        marginBottom: 20,
        fontSize: 16,
        borderRadius: 8,
    },
    titleText: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitleText: {
        fontSize: 16,
        color: 'gray',
        textAlign: 'center',
        marginBottom: 10,
    },
    subtitleTextBold: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'gray',
        textAlign: 'center',
        marginBottom: 20,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 18,
        marginBottom: 20,
        textAlign: 'center',
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 20,
    },
    cancelButton: {
        flex: 1,
        marginRight: 10,
        backgroundColor: '#D9534F',
    },
    confirmButton: {
        flex: 1,
    },
    errorText: {
        color: 'red',
        marginTop: 10,
    },
});

export { PhoneVerificationScreen };
