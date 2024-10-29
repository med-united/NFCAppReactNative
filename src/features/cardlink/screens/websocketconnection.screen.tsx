import React, { useState, useEffect } from 'react';
import { View, Text, Modal, StyleSheet, ScrollView, ActivityIndicator, Alert, TouchableWithoutFeedback } from 'react-native';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { useWebSocketContext } from '@features/cardlink/context';
import { Button } from '../../../shared/components';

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
    { label: 'ws://192.168.68.113:8766/websocket', value: 'ws://192.168.68.113:8766/websocket' },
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
    } else if (connectionMessage.length > 0) {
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
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.titleText}>SCHRITT 1</Text>
          <Text style={styles.subtitleTextBold}>Bitte wählen Sie eine WebSocket-URL aus.</Text>

          <Button
            title="WebSocket-URL-Auswahl"
            onPress={() => setModalVisible(true)}
            icon="connection"
          />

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
                    <Button
                      title="Bestätigen"
                      onPress={handleConfirm}
                      icon="check"
                    />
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
                <Text style={styles.spacing}>
                            {connectionMessage.map((item, index) => (
                                <Text key={index} style={item.style}>
                                    {item.text}
                                </Text>
                            ))}
                        </Text>
                <Button
                  title="OK"
                  onPress={() => {
                    setShowConnectionResultModal(false);
                    router.push('cardlink/phoneverification');
                  }}
                />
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
                <Text style={styles.spacing}>
                    {Array.isArray(connectionMessage) && connectionMessage.length > 0 ? (
                        connectionMessage.map((item, index) => (
                            <Text key={index} style={item.style}>
                                {item.text}
                            </Text>
                        ))
                    ) : (
                        <Text style={styles.errorText}>Keine Verbindung</Text>
                    )}
                </Text>
                <Button
                  title="Wiederholen"
                  onPress={handleRetry}
                  icon="refresh"
                />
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
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 18,
        marginBottom: 5,
        textAlign: 'left',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
    },
    modalContent: {
        width: '85%',
        padding: 20,
        backgroundColor: 'white',
        borderRadius: 10,
        alignItems: 'center',
    },
    picker: {
        width: '100%',
        height: 50,
        marginBottom: 20,
    },
    buttonContainer: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'flex-end',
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
    spacing: {
        marginBottom: 20,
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
