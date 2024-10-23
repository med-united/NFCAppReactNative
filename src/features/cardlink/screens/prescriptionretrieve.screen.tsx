import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';

const PrescriptionRetrieveScreen = () => {
    const route = useRoute();
    const { tokens, bundles } = route.params || {};

    useEffect(() => {
        try {
            console.log('Tokens:', tokens);
            console.log('Bundles:', bundles);

        } catch (error) {
            console.error('Error parsing tokens or bundles:', error);
        }
    }, [tokens, bundles]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Prescription Retrieve Screen</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
});

export { PrescriptionRetrieveScreen };
