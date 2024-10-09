import React, { useState, useEffect } from 'react';
import { View, Button, Alert, Text, SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeModules } from 'react-native';
import { CardScanModal } from '@features/cardlink/screens/cardscan.modal';

const { CardlinkModule } = NativeModules;

const CardScanScreen = () => {
    const route = useRoute();
    const { canNumber } = route.params || { canNumber: '' };

    const [loading, setLoading] = useState(false);
    const [scanResult, setScanResult] = useState('');
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        console.log('Received CAN Number:', canNumber);
    }, [canNumber]);

    const startNFCScan = () => {
        setLoading(true);
        setScanResult('');
        setModalVisible(true);

        CardlinkModule.startCardInsertionActivity()
            .then((nfcTag) => {
                setLoading(false);
                const successMessage = `NFC Tag scanned: ${nfcTag}`;
                setScanResult(successMessage);
                Alert.alert("Success", successMessage);
                setModalVisible(false);
            })
            .catch((error) => {
                setLoading(false);
                const errorMessage = `NFC scan failed: ${error.message}`;
                setScanResult(errorMessage);
                Alert.alert("Error", errorMessage);
                setModalVisible(false);
            });
    };

    return (
        <SafeAreaView style={{ flex: 1 }}>
            {!modalVisible && (
                <ScrollView contentContainerStyle={styles.container}>
                    <View style={{ alignItems: 'center' }}>
                        <Text style={styles.titleText}>NFC Card Scanner</Text>
                        <Text style={styles.subtitleText}>Your CAN number is: {canNumber}</Text>

                        <View style={styles.buttonContainer}>
                            <Button title="Start NFC Scan" onPress={startNFCScan} />
                        </View>
                    </View>
                </ScrollView>
            )}

            <CardScanModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                loading={loading}
                scanResult={scanResult}
            />
        </SafeAreaView>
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
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    buttonContainer: {
        marginBottom: 20,
    },
});

export { CardScanScreen };
