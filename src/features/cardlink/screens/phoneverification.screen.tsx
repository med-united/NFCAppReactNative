import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useWebSocketContext } from '@features/cardlink/context';

const PhoneVerificationScreen = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const { sendMessage, isConnected, cardSessionId } = useWebSocketContext();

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
      } else {
        console.warn('WebSocket is not connected. Cannot send message.');
        alert('WebSocket is not connected!');
      }
  };

  return (
    <View style={styles.container}>
        <Text style={styles.titleText}>Step 2</Text>
        <Text style={styles.subtitleText}>Phone verification. Please enter your phone number.</Text>
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSendRequestSMSCode}
        disabled={!isConnected || !cardSessionId}
      >
        <Text style={styles.buttonText}>Send Verification Code</Text>
      </TouchableOpacity>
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
  button: {
    backgroundColor: '#15A460',
    paddingVertical: 15,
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
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export { PhoneVerificationScreen };
