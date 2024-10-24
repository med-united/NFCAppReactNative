import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Button } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { parseString } from 'react-native-xml2js';

const PrescriptionRetrieveScreen = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const { tokens, bundles } = route.params || {};

    const [parsedPrescriptions, setParsedPrescriptions] = useState([]);
    const [parsedBundles, setParsedBundles] = useState([]);

    useEffect(() => {
        if (tokens) {
            parseTokens(tokens);
        }
        if (bundles) {
            parseBundles(bundles);
        }
    }, [tokens, bundles]);

    const parseTokens = (tokensXml) => {
        parseString(tokensXml, (err, result) => {
            if (err) {
                console.error('Error parsing tokens XML:', err);
            } else {
                const prescriptions = result?.Bundle?.entry?.map((entry) => {
                    const taskResource = entry?.resource?.[0]?.Task?.[0];

                    const id = taskResource?.id?.[0]?.['$']?.value;

                    let accessCode;

                    if (taskResource?.identifier) {
                        taskResource.identifier.forEach((identifier) => {
                            const systemUrl = identifier?.system?.[0]?.['$']?.value;
                            if (systemUrl === "https://gematik.de/fhir/erp/NamingSystem/GEM_ERP_NS_AccessCode") {
                                accessCode = identifier?.value?.[0]?.['$']?.value;
                            }
                        });
                    }

                    return {
                        id,
                        accessCode,
                    };
                });
                setParsedPrescriptions(prescriptions || []);
            }
        });
    };

    const parseBundles = (bundlesXml) => {
        const allCompositions = [];

        const bundlesXmlArray = Array.isArray(bundlesXml) ? bundlesXml : [bundlesXml];

        bundlesXmlArray.forEach((bundleXml) => {
            parseString(bundleXml, (err, result) => {
                if (err) {
                    console.error('Error parsing bundle XML:', err);
                } else {
                    const compositions = result?.Bundle?.entry?.map((entry) => {
                        const resources = entry?.resource;

                        let compositionId;
                        resources.forEach((resource) => {
                            if (resource?.Composition) {
                                compositionId = resource.Composition[0]?.id?.[0]?.['$']?.value;
                            }
                        });

                        return {
                            compositionId,
                        };
                    }).filter(comp => comp.compositionId);

                    allCompositions.push(...compositions);
                }
            });
        });

        setParsedBundles(allCompositions);
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Prescription Retrieve Screen</Text>

            <Text style={styles.subtitle}>Prescriptions:</Text>
            {parsedPrescriptions.length > 0 ? (
                parsedPrescriptions.map((prescription, index) => (
                    <View key={index} style={styles.item}>
                        <Text>ID: {prescription.id}</Text>
                        <Text>Access code: {prescription.accessCode}</Text>
                    </View>
                ))
            ) : (
                <Text>No prescriptions available.</Text>
            )}

            <Text style={styles.subtitle}>Bundles:</Text>
            {parsedBundles.length > 0 ? (
                parsedBundles.map((bundle, index) => (
                    <View key={index} style={styles.item}>
                        <Text>Composition ID: {bundle.compositionId}</Text>
                    </View>
                ))
            ) : (
                <Text>No bundles available.</Text>
            )}

            <Button
                title="Go to Prescription Redeem"
                onPress={() => navigation.navigate('PrescriptionRedeemScreen', { prescriptions: parsedPrescriptions, bundles: parsedBundles })}
            />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f0f0',
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'center',
        marginBottom: 16,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 8,
        marginTop: 16,
        color: '#555',
    },
    item: {
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 8,
        marginVertical: 5,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
});

export { PrescriptionRetrieveScreen };
