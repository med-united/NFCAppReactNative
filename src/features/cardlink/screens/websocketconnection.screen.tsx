import React, { useState, useEffect } from 'react';
import { View, Text, Modal, StyleSheet, ScrollView, FlatList, TouchableOpacity, Alert, Platform, ToastAndroid, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useWebSocketContext } from '@features/cardlink/context';
import { Button } from '../../../shared/components';

const WebSocketConnectionScreen = () => {
  const router = useRouter();
  const { connect, connectionMessage, isConnected, setConnectionMessage } = useWebSocketContext();
  const [selectedBroker, setSelectedBroker] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const brokers = [
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276883662000004801-20220128', value: 'wss://cardlink.service-health.de:8444/websocket/80276883662000004801-20220128' },
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276003650110006580-20230112', value: 'wss://cardlink.service-health.de:8444/websocket/80276003650110006580-20230112' },
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276883580000040142-20201102', value: 'wss://cardlink.service-health.de:8444/websocket/80276883580000040142-20201102' },
    { label: 'ws://192.168.68.109:8766/websocket', value: 'ws://192.168.68.109:8766/websocket' },
    { label: 'ws://172.20.10.11:8766/websocket', value: 'ws://172.20.10.11:8766/websocket' },
    { label: 'no-address', value: 'no-address' },
  ];

  const isValidWebSocketUrl = (url: string): boolean => {
    try {
        const parsedUrl = new URL(url);
        return parsedUrl.protocol === 'ws:' || parsedUrl.protocol === 'wss:';
    } catch (e) {
        return false;
    }
  };

  const handleConfirm = async (value) => {
    if (!isValidWebSocketUrl(value)) {
      Alert.alert(
          "Ungültige URL",
          "Die angegebene Adresse ist keine gültige WebSocket-URL. Bitte überprüfen Sie sie.",
          [
              {
                  text: "OK",
                  onPress: () => console.log("Invalid URL alert dismissed")
              }
          ],
          { cancelable: true }
      );
      return;
    }
    setIsConnecting(true);

    try {
      console.log("Attempting to connect to:", value);
      setDropdownVisible(false);

      await connect(value);
      console.log("Connection successful");

      if (Platform.OS === 'android') {
        ToastAndroid.show('Erfolgreich verbunden!', ToastAndroid.SHORT);
      } else if (Platform.OS === 'ios') {
        Alert.alert('Erfolgreich verbunden', 'Erfolgreiche Verbindung zum WebSocket.');
      }

      router.push('cardlink/phoneverification');
    } catch (error) {
      console.error("Connection failed:", error);

      Alert.alert(
        "Verbindungsfehler",
        "Bitte versuchen Sie es erneut.",
        [
          {
            text: "Wiederholen",
            onPress: () => setShowErrorModal(false)
          }
        ],
        { cancelable: true }
      );
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.titleText}>SCHRITT 1</Text>
          <Text style={styles.subtitleTextBold}>Bitte wählen Sie eine WebSocket-URL aus.</Text>

          <Button
            title={`WebSocket-URL: ${selectedBroker || 'Auswählen'}`}
            onPress={() => {
              if (isConnecting) {
                if (Platform.OS === 'android') {
                  ToastAndroid.show('Verbindungsversuch läuft...', ToastAndroid.SHORT);
                } else if (Platform.OS === 'ios') {
                  Alert.alert('Verbindungsversuch läuft', 'Bitte warten Sie, bis der aktuelle Versuch beendet ist.');
                }
              } else {
                setDropdownVisible(true);
              }
            }}
            icon="connection"
          />
        </View>
      </ScrollView>

      {/* Modal for selecting websocket URL */}
      <Modal
        visible={dropdownVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDropdownVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dropdownContainer}>
            <Text style={styles.modalTitle}>Wählen Sie eine WebSocket-Verbindung:</Text>
            <FlatList
              data={brokers}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.optionItem}
                  onPress={() => handleConfirm(item.value)}
                >
                  <Text style={styles.optionText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Loading Indicator */}
      {isConnecting && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#15A460" />
        </View>
      )}
    </>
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
  subtitleTextBold: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'gray',
    marginBottom: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  dropdownContainer: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  optionItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  optionText: {
    fontSize: 14,
  },
  notConnectedText: {
    fontSize: 18,
    color: 'red',
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
    color: 'red',
    marginBottom: 10,
  },
  loadingContainer: {
    justifyContent: 'center',
    zIndex: 100,
    marginBottom: '30%',
  },
});

export { WebSocketConnectionScreen };
