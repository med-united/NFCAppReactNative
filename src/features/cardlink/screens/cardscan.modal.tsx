import React from 'react';
import { Modal, View, ActivityIndicator, StyleSheet, Text, Button } from 'react-native';

const CardScanModal = ({ visible, onClose, loading, scanResult }) => {
    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.modalContainer}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#0000ff" />
                        <Text style={styles.loadingText}>Looking for card...</Text>
                    </View>
                ) : (
                    <View style={styles.resultContainer}>
                        <Text style={styles.scanResultText}>{scanResult}</Text>
                        <Button title="Close" onPress={onClose} />
                    </View>
                )}
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    loadingContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        elevation: 5,
        width: '80%',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 18,
        color: '#000',
    },
    resultContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        elevation: 5,
        width: '80%',
    },
    scanResultText: {
        fontSize: 20,
        marginBottom: 20,
        color: '#000',
    },
});

export { CardScanModal };
