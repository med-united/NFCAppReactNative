import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Button, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { parseString } from 'react-native-xml2js';

const PrescriptionRetrieveScreen = () => {
    const route = useRoute();
    const router = useRouter();
    const { tokens, bundles } = route.params || {};

    const [parsedPrescriptions, setParsedPrescriptions] = useState([]);
    const [parsedBundles, setParsedBundles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            if (tokens) {
                await parseTokens(tokens);
            }
            if (bundles) {
                await parseBundles(bundles);
            }
            setLoading(false);
        };

        fetchData();
    }, [tokens, bundles]);

    const parseTokens = (tokensXml) => {
        return new Promise((resolve) => {
            parseString(tokensXml, (err, result) => {
                if (err) {
                    console.error('Error parsing tokens XML:', err);
                    resolve();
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
                    resolve();
                }
            });
        });
    };

    const parseBundles = (bundlesXml) => {
        return new Promise((resolve) => {
            const allMedications = [];
            const bundlesXmlArray = bundlesXml.split('</Bundle>').filter(bundle => bundle.trim() !== '');

            const cleanBundlesXmlArray = bundlesXmlArray.map(bundle => {
                const cleanedBundle = bundle.trim();
                if (!cleanedBundle.startsWith('<Bundle')) {
                    const bundleStartIndex = cleanedBundle.indexOf('<Bundle');
                    return cleanedBundle.substring(bundleStartIndex) + '</Bundle>';
                }
                return cleanedBundle + '</Bundle>';
            });

            const parsePromises = cleanBundlesXmlArray.map(bundleXml => {
                return new Promise((innerResolve) => {
                    parseString(bundleXml, (err, result) => {
                        if (err) {
                            console.error('Error parsing bundle XML:', err);
                            innerResolve();
                        } else {
                            const bundleData = { prescriptionId: '', medications: [] };

                            const identifier = result?.Bundle?.identifier?.find(id =>
                                id?.system?.[0]?.['$']?.value === "https://gematik.de/fhir/erp/NamingSystem/GEM_ERP_NS_PrescriptionId"
                            );
                            if (identifier) {
                                bundleData.prescriptionId = identifier?.value?.[0]?.['$']?.value || '';
                            }

                            const medications = result?.Bundle?.entry?.map((entry) => {
                                const resource = entry?.resource?.[0];
                                let medicationPzn = '', medicationText = '';

                                if (resource?.Medication) {
                                    const codeSection = resource.Medication[0]?.code?.[0];
                                    if (codeSection?.coding) {
                                        codeSection.coding.forEach((coding) => {
                                            if (coding?.system?.[0]?.['$']?.value === "http://fhir.de/CodeSystem/ifa/pzn") {
                                                medicationPzn = coding?.code?.[0]?.['$']?.value || '';
                                            }
                                        });
                                    }
                                    medicationText = codeSection?.text?.[0]?.['$']?.value || '';
                                }

                                return {
                                    medicationPzn: medicationPzn || '',
                                    medicationText: medicationText || '',
                                };
                            }).filter(med => med.medicationPzn || med.medicationText);

                            bundleData.medications = medications;

                            allMedications.push(bundleData);
                            innerResolve();
                        }
                    });
                });
            });

            Promise.all(parsePromises).then(() => {
                setParsedBundles(allMedications);
                resolve();
            });
        });
    };

    return (
        <ScrollView style={styles.container}>

            <Text style={styles.subtitle}>Prescriptions:</Text>
            {loading ? (
                <ActivityIndicator size="large" color="#0000ff" />
            ) : parsedPrescriptions.length > 0 ? (
                parsedPrescriptions.map((prescription, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.item}
                        onPress={() => router.push({
                            pathname: 'cardlink/prescriptiondetail',
                            params: { prescriptionId: prescription.id, bundles: JSON.stringify(parsedBundles) }
                        })}
                    >
                        <Text>ID: {prescription.id}</Text>
                        <Text>Access code: {prescription.accessCode}</Text>
                    </TouchableOpacity>
                ))
            ) : (
                <Text>No prescriptions available.</Text>
            )}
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
    bundleId: {
        fontWeight: 'bold',
    },
});

export { PrescriptionRetrieveScreen };
