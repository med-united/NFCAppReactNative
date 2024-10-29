import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';

const PrescriptionDetailScreen = () => {
    const route = useRoute();
    const { prescriptionId, bundles } = route.params || {};

    let parsedBundles = [];
    if (typeof bundles === 'string') {
        console.log("Attempting to parse bundles as JSON...");
        try {
            console.log("Raw bundles string before parsing:", bundles);
            parsedBundles = JSON.parse(bundles);
            console.log("Parsed bundles successfully:", parsedBundles);
        } catch (error) {
            console.error("Error parsing bundles:", error);
        }
    } else if (Array.isArray(bundles)) {
        parsedBundles = bundles;
        console.log("Bundles is already an array:", parsedBundles);
    } else {
        console.warn("Bundles is neither a string nor an array:", bundles);
    }

    const filteredBundles = parsedBundles.filter(bundle => bundle.prescriptionId === prescriptionId);
    console.log("Filtered bundles:", filteredBundles);

    return (
        <ScrollView style={styles.container}>
            {filteredBundles.map((bundle, index) => (
                <View key={index} style={styles.bundleContainer}>
                    <Text style={styles.prescriptionIdText}>E-Rezept: {bundle.prescriptionId}</Text>
                    {bundle.medications.map((medication, medIndex) => (
                        <View key={medIndex} style={styles.medicationContainer}>
                            <Text style={styles.label}>PZN:</Text>
                            <Text style={styles.medicationText}>{medication.medicationPzn}</Text>
                            <Text style={styles.label}>Medikamente:</Text>
                            <Text style={styles.medicationText}>{medication.medicationText}</Text>
                        </View>
                    ))}
                </View>
            ))}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        paddingHorizontal: 16,
        paddingTop: 20,
    },
    bundleContainer: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    prescriptionIdText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        marginBottom: 10,
    },
    medicationContainer: {
        backgroundColor: '#f9fafb',
        padding: 10,
        borderRadius: 8,
        marginTop: 10,
        borderWidth: 1,
        borderColor: '#ececec',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#555',
        marginBottom: 2,
    },
    medicationText: {
        fontSize: 16,
        fontWeight: '400',
        color: '#333',
        marginBottom: 8,
    },
});

export { PrescriptionDetailScreen };
