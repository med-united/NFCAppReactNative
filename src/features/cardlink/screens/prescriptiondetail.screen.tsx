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
                    <Text>Prescription ID: {bundle.prescriptionId}</Text>
                    {bundle.medications.map((medication, medIndex) => (
                        <View key={medIndex} style={styles.medicationContainer}>
                            <Text>Medication PZN: {medication.medicationPzn}</Text>
                            <Text>Medication Name: {medication.medicationText}</Text>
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
        padding: 16,
    },
    bundleContainer: {
        marginBottom: 10,
        padding: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
    },
    medicationContainer: {
        marginTop: 5,
        padding: 5,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 5,
    },
});

export { PrescriptionDetailScreen };
