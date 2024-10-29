import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert, TouchableWithoutFeedback } from 'react-native';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { useWebSocketContext } from '@features/cardlink/context';

const WebSocketConnectionScreen = () => {
  const router = useRouter();
  const { connect, connectionMessage, isConnected } = useWebSocketContext();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBroker, setSelectedBroker] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConnectionResultModal, setShowConnectionResultModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const brokers = [
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276883662000004801-20220128', value: 'wss://cardlink.service-health.de:8444/websocket/80276883662000004801-20220128' },
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276003650110006580-20230112', value: 'wss://cardlink.service-health.de:8444/websocket/80276003650110006580-20230112' },
    { label: 'wss://cardlink.service-health.de:8444/websocket/80276883580000040142-20201102', value: 'wss://cardlink.service-health.de:8444/websocket/80276883580000040142-20201102' },
    { label: 'ws://172.20.10.11:8766/websocket', value: 'ws://172.20.10.11:8766/websocket' },
    { label: 'ws://192.168.68.116:8766/websocket', value: 'ws://192.168.68.116:8766/websocket' },
  ];

  const handleConfirm = () => {
    if (!selectedBroker) {
      Alert.alert("Fehler", "Bitte wählen Sie eine WebSocket-URL aus.");
      return;
    }

    setModalVisible(false);
    setIsLoading(true);
    connect(selectedBroker);
  };

  useEffect(() => {
    if (isConnected) {
      setIsLoading(false);
      setShowConnectionResultModal(true);
    } else if (connectionMessage) {
      setIsLoading(false);
      setShowErrorModal(true);
    }
  }, [isConnected, connectionMessage]);

  const handleRetry = () => {
    setShowErrorModal(false);
    setModalVisible(true);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={{ flex: 1, paddingTop: 20, alignItems: 'center' }}>
        <Text style={styles.titleText}>SCHRITT 1</Text>
        <Text style={styles.subtitleTextBold}>Bitte wählen Sie eine WebSocket-URL aus.</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.buttonText}>WebSocket-URL-Auswahl</Text>
        </TouchableOpacity>

        {/* Modal for selecting websocket URL */}
        <Modal
          transparent={true}
          visible={modalVisible}
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Wählen Sie eine WebSocket-Verbindung:</Text>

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
                    <Text style={styles.modalButtonText}>Bestätigen</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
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
            <Text style={styles.loadingText}>Herstellen einer Verbindung mit WebSocket...</Text>
          </View>
        </Modal>

        {/* Connection Result Modal */}
        <Modal
          transparent={true}
          visible={showConnectionResultModal}
          animationType="slide"
          onRequestClose={() => {
            setShowConnectionResultModal(false);
            router.push('cardlink/phoneverification');
          }}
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
              <Text style={styles.errorTitle}>{connectionMessage}</Text>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleRetry}
              >
                <Text style={styles.modalButtonText}>Wiederholen</Text>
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
  subtitleTextBold: {
    fontSize: 16,
    fontWeight: 'bold',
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
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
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
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  modalButton: {
    backgroundColor: '#15A460',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    marginTop: 10,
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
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
