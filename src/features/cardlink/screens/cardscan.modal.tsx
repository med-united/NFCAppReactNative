import React from 'react';
import { Modal, View, ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Button } from '../../../shared/components';

const CardScanModal = ({ visible, onClose, loading, scanResult }) => {
    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
            >
                <View style={styles.modalContainer}>
                    {loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#0000ff" />
                            <Text style={styles.loadingText}>Kartenscan...</Text>
                        </View>
                    ) : (
                        <View style={styles.resultContainer}>
                            <Text style={styles.scanResultText}>{scanResult}</Text>
                            <Button
                              title="Siehe Rezepte"
                              onPress={onClose}
                              icon='eye'
                            />
                        </View>
                    )}
                </View>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        width: '80%',
        elevation: 5,
    },
    loadingContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 18,
        color: '#000',
    },
    resultContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanResultText: {
        fontSize: 18,
        marginBottom: 20,
        color: '#000',
    },
});

export { CardScanModal };
