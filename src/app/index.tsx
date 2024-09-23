import React, { useState, useEffect } from 'react';
import { View, Text, Button, Modal, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';

const HomeScreen = () => {
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBroker, setSelectedBroker] = useState('');
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState('');
  const [showConnectionResultModal, setShowConnectionResultModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const brokers = [
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276883662000004801-20220128', value: 'wss://cardlink.service-health.de:8444/websocket/80276883662000004801-20220128' },
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276003650110006580-20230112', value: 'wss://cardlink.service-health.de:8444/websocket/80276003650110006580-20230112' },
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276883580000040142-20201102', value: 'wss://cardlink.service-health.de:8444/websocket/80276883580000040142-20201102' },
    { label: 'ws://172.20.10.11:8766/websocket', value: 'ws://172.20.10.11:8766/websocket' },
  ];

  const handleConfirm = () => {
    if (!selectedBroker) {
      Alert.alert("Error", "Please select a WebSocket URL.");
      return;
    }

    setModalVisible(false);
    setIsLoading(true);
    setConnectionMessage('');
    setShowConnectionResultModal(false);
    setShowErrorModal(false);

    const ws = new WebSocket(selectedBroker);

    ws.onopen = () => {
      setConnectionMessage(`Connected to ${selectedBroker}`);
      setSocket(ws);
      setIsLoading(false);
      setShowConnectionResultModal(true);
    };

    ws.onmessage = (e) => {
      // Handle messages received from the server
    };

    ws.onerror = (e) => {
      setIsLoading(false);
      setShowErrorModal(true);
      setModalVisible(true);
    };

    ws.onclose = (e) => {
      setConnectionMessage('Connection closed');
      setSocket(null);
      setIsLoading(false);
      setShowErrorModal(true);
      setModalVisible(true);
    };
  };

  // Cleanup WebSocket connection when the component is unmounted
  useEffect(() => {
    return () => {
      if (socket) {
        socket.close();
      }
    };
  }, [socket]);

  return (
    <View style={styles.container}>
      {!isLoading && !showConnectionResultModal && !showErrorModal && (
        <>
          <Text style={styles.title}>Welcome to the CardLink Module</Text>
          <Button title="1. Choose WebSocket" onPress={() => setModalVisible(true)} />

          {/* Modal for selecting websocket URL */}
          <Modal
            transparent={true}
            visible={modalVisible}
            animationType="slide"
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Wählen Sie die zu verwendende Cardlink WebSocket-Verbindung:</Text>

                {/* Picker for websocket URL selection */}
                <Picker
                  selectedValue={selectedBroker}
                  style={styles.picker}
                  onValueChange={(itemValue) => setSelectedBroker(itemValue)}
                >
                  {brokers.map((broker) => (
                    <Picker.Item key={broker.value} label={broker.label} value={broker.value} />
                  ))}
                </Picker>

                <View style={styles.buttonContainer}>
                  <Button title="Confirm" onPress={handleConfirm} />
                </View>
              </View>
            </View>
          </Modal>
        </>
      )}

      {/* Loading Spinner Modal */}
      <Modal
        transparent={true}
        visible={isLoading}
        animationType="none"
        onRequestClose={() => {}}
      >
        <View style={styles.spinnerContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Connecting to WebSocket...</Text>
        </View>
      </Modal>

      {/* Connection Result Modal */}
      <Modal
        transparent={true}
        visible={showConnectionResultModal}
        animationType="slide"
        onRequestClose={() => setShowConnectionResultModal(false)}
      >
        <View style={styles.resultContainer}>
          <View style={styles.resultContent}>
            <Text style={styles.resultTitle}>{connectionMessage}</Text>
            <Button title="OK" onPress={() => {
              setShowConnectionResultModal(false);
              router.push('/nfc');
            }} />
          </View>
        </View>
      </Modal>

      {/* Connection Error Modal */}
      <Modal
        transparent={true}
        visible={showErrorModal}
        animationType="slide"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View style={styles.errorContainer}>
          <View style={styles.errorContent}>
            <Text style={styles.errorTitle}>Connection couldn't be established</Text>
            <Button title="Retry" onPress={() => {
              setShowErrorModal(false);
              setModalVisible(true);
            }} />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 10,
  },
  picker: {
    width: '100%',
    height: 50,
  },
  buttonContainer: {
    marginTop: 20,
  },
  spinnerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#fff',
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  resultContent: {
    width: '80%',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  resultTitle: {
    fontSize: 18,
    marginBottom: 10,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  errorContent: {
    width: '80%',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 18,
    marginBottom: 10,
    textAlign: 'center',
  },
});

export default HomeScreen;
