import React, { useState, useEffect } from 'react';
import { View, Text, Modal, StyleSheet, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useWebSocketContext } from '@features/cardlink/context';
import { Button } from '../../../shared/components';
import { Alert, Platform } from 'react-native';

const WebSocketConnectionScreen = () => {
  const router = useRouter();
  const { connect, connectionMessage, isConnected, setConnectionMessage } = useWebSocketContext();
  const [selectedBroker, setSelectedBroker] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false)

  const brokers = [
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276883662000004801-20220128', value: 'wss://cardlink.service-health.de:8444/websocket/80276883662000004801-20220128' },
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276003650110006580-20230112', value: 'wss://cardlink.service-health.de:8444/websocket/80276003650110006580-20230112' },
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276883580000040142-20201102', value: 'wss://cardlink.service-health.de:8444/websocket/80276883580000040142-20201102' },
    { label: 'ws://192.168.68.109:8766/websocket', value: 'ws://192.168.68.109:8766/websocket' },
    { label: 'ws://172.20.10.11:8766/websocket', value: 'ws://172.20.10.11:8766/websocket' },
    { label: 'testttt', value: 'testttt' },
  ];

  useEffect(() => {
    if (isConnected) {
      setShowErrorModal(false);
      router.push('cardlink/phoneverification');
    }
  }, [isConnected, router]);

  const handleConfirm = async (value) => {
    try {
      console.log("Attempting to connect to:", value);
      setDropdownVisible(false);
      await connect(value);
      console.log("Connection successful");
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
            onPress={() => setDropdownVisible(true)}
            icon="connection"
          />
        </View>
      </ScrollView>
  
      {/*Modal for selecting websocket URL */}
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
errorContainer: {
  width: '80%',
  backgroundColor: 'white',
  padding: 20,
  borderRadius: 10,
  alignItems: 'center',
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
});

export { WebSocketConnectionScreen };
