import React, { useState, useEffect } from 'react';
import { View, Text, Modal, StyleSheet, Alert, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';

const WebSocketConnectionScreen = () => {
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
      setConnectionMessage('Connection couldn’t be established.');
      setShowErrorModal(true);
    };

    ws.onclose = (e) => {
      setConnectionMessage('Connection closed');
      setSocket(null);
      setIsLoading(false);
      setShowErrorModal(true);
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
    <ScrollView contentContainerStyle={styles.container}>
      <View style={{ flex: 1, paddingTop: 20, alignItems: 'center' }}>
        <Text style={styles.titleText}>Step 1</Text>
        <Text style={styles.subtitleText}>Choose a WebSocket URL to proceed.</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.buttonText}>WebSocket URL Selection</Text>
        </TouchableOpacity>

        {/* Modal for selecting websocket URL */}
        <Modal
          transparent={true}
          visible={modalVisible}
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select a WebSocket Connection:</Text>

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
                <TouchableOpacity style={styles.modalButton} onPress={handleConfirm}>
                  <Text style={styles.modalButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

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
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setShowConnectionResultModal(false);
                  router.push('cardlink/phoneverification');
                }}
              >
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>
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
              <Text style={styles.errorTitle}>Connection couldn’t be established</Text>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setShowErrorModal(false);
                  setModalVisible(true);
                }}
              >
                <Text style={styles.modalButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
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
  modalButton: {
    backgroundColor: '#15A460',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  spinnerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Ensures dark background while loading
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

export { WebSocketConnectionScreen };
