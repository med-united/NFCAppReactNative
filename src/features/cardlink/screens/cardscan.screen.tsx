import React from 'react';
import { NativeModules, View, Text, Button, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';

const { CardlinkModule } = NativeModules;

console.log('CardlinkModule:', CardlinkModule);

const CardScanScreen = () => {
    const route = useRoute();
    const { canNumber } = route.params || { canNumber: '' };
    console.log('Received CAN Number:', canNumber);

    const handlePress = () => {
        if (CardlinkModule) {
            CardlinkModule.showToast('Message toast');
        } else {
        console.log('CardlinkModule is not available');
        }
    };

    return (
        <View style={styles.container}>
        <Text style={styles.titleText}>Card Scan Screen</Text>
        <Text style={styles.subtitleText}>Your CAN number is: {canNumber}</Text>
        <Button title="Show Native Toast" onPress={handlePress} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    titleText: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    subtitleText: {
        fontSize: 18,
        color: '#666',
    },
});

export { CardScanScreen };
