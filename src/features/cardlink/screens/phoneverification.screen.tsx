import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { useWebSocketContext } from '@features/cardlink/context';
import { useRouter } from 'expo-router';

const PhoneVerificationScreen = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [smsCode, setSmsCode] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const { sendMessage, isConnected, cardSessionId, onMessage } = useWebSocketContext();
    const [isModalVisible, setModalVisible] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const messageHandler = (message: any) => {
            if (Array.isArray(message) && message.length > 0) {
                const messageData = message[0];

                if (messageData.type === 'confirmSMSCodeResponse') {
                    try {
                        const decodedPayload = JSON.parse(atob(messageData.payload));
                        console.log(decodedPayload);

                        if (decodedPayload.result === 'SUCCESS') {
                            router.push('cardlink/caninsertion');
                        } else {
                            setErrorMessage("The code you entered is incorrect. Please try again.");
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

    const handleSendRequestSMSCode = () => {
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
            alert('WebSocket is not connected!');
        }
    };

    const handleConfirmSMSCode = () => {
        if (smsCode.trim()) {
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
        } else {
            alert('Please enter the SMS code.');
        }
    };

    return (
        <View style={styles.container}>
        <Text style={styles.titleText}>SCHRITT 2</Text>
        <Text style={styles.subtitleTextBold}>Telefonische Verifizierung.</Text>
        <Text style={styles.subtitleText}>Bitte geben Sie Ihre Telefonnummer ein.</Text>
        <TextInput
            style={styles.input}
            placeholder="Telefonnummer"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
        />

        <TouchableOpacity
            style={styles.button}
            onPress={handleSendRequestSMSCode}
            disabled={!isConnected || !cardSessionId}
        >
        <Text style={styles.buttonText}>Bestätigungscode senden</Text>
        </TouchableOpacity>

        {/* Modal for entering SMS Code */}
        <Modal
            transparent={true}
            animationType="slide"
            visible={isModalVisible}
            onRequestClose={() => setModalVisible(false)}
        >
        <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>Geben Sie den empfangenen SMS-Code ein</Text>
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
        <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => setModalVisible(false)}
        >
        <Text style={styles.buttonText}>Abbrechen</Text>
        </TouchableOpacity>

        <TouchableOpacity
            style={[styles.button, styles.confirmButton]}
            onPress={handleConfirmSMSCode}
        >
        <Text style={styles.buttonText}>Bestätigen</Text>
        </TouchableOpacity>

        </View>
        </View>
        </View>
        </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    input: {
        borderColor: '#000',
        borderWidth: 1,
        padding: 10,
        width: '100%',
        marginVertical: 10,
    },
    titleText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitleText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    subtitleTextBold: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#15A460',
        paddingVertical: 5,
        paddingHorizontal: 30,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 3,
    },
    buttonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
        textAlign: 'center',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        width: '80%',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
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
