import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Button, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { parseString } from 'react-native-xml2js';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 

const PrescriptionRetrieveScreen = () => {
    const route = useRoute();
    const router = useRouter();
    const { tokens, bundles } = route.params || {};

    const [parsedPrescriptions, setParsedPrescriptions] = useState([]);
    const [parsedBundles, setParsedBundles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPrescriptions, setSelectedPrescriptions] = useState([]);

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

    const toggleSelectPrescription = (prescriptionId) => {
        setSelectedPrescriptions((prevSelected) => {
            if (prevSelected.includes(prescriptionId)) {
                return prevSelected.filter((id) => id !== prescriptionId);
            } else {
                return [...prevSelected, prescriptionId];
            }
        });
    };

    const redeemPrescriptions = () => {
        const message =
            selectedPrescriptions.length === 1
                ? 'Ein Rezept erfolgreich eingelöst.'
                : `${selectedPrescriptions.length} Rezepte erfolgreich eingelöst.`;
    
        Alert.alert(
            'Rezepte einlösen',
            message,
            [
                {
                    text: 'OK',
                    onPress: () => {
                        const remainingPrescriptions = parsedPrescriptions.filter(
                            (prescription) => !selectedPrescriptions.includes(prescription.id)
                        );
                        setParsedPrescriptions(remainingPrescriptions);
                        setSelectedPrescriptions([]);
                    },
                },
            ]
        );
    };    

    const navigateToDetails = (prescriptionId) => {
        router.push({
            pathname: 'cardlink/prescriptiondetail',
            params: { prescriptionId, bundles: JSON.stringify(parsedBundles) },
        });
    };
    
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
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <Text style={styles.title}>E-Rezepte</Text>
            {loading ? (
                <ActivityIndicator size="large" color="#007bff" style={styles.loadingIndicator} />
            ) : parsedPrescriptions.length > 0 ? (
                parsedPrescriptions.map((prescription, index) => (
                    <View key={index} style={styles.item}>
                        <View style={styles.prescriptionContainer}>
                            {/* Checkbox */}
                            <TouchableOpacity
                                onPress={() => toggleSelectPrescription(prescription.id)}
                                style={[
                                    styles.checkbox,
                                    selectedPrescriptions.includes(prescription.id) && styles.checkboxChecked,
                                ]}
                            >
                                {selectedPrescriptions.includes(prescription.id) && (
                                    <Text style={styles.checkmark}>✓</Text>
                                )}
                            </TouchableOpacity>

                            <View style={styles.prescriptionTextContainer}>
                                <Text style={styles.prescriptionId}>{prescription.id}</Text>
                                <Text style={styles.prescriptionAccessCode}>{prescription.accessCode}</Text>

                                {/* Icon Button */}
                                <TouchableOpacity
                                    onPress={() => navigateToDetails(prescription.id)}
                                    style={styles.infoButton}
                                >
                                    <MaterialCommunityIcons
                                        name="information"
                                        size={24}
                                        color="#15A460"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                ))
            ) : (
                <Text style={styles.noPrescriptionsText}>Keine Rezepte verfügbar.</Text>
            )}

            {selectedPrescriptions.length > 0 && (
                <TouchableOpacity
                    style={styles.redeemButton}
                    onPress={redeemPrescriptions}
                >
                    <Text style={styles.redeemButtonText}>Einlösen</Text>
                </TouchableOpacity>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9f9f9',
    },
    contentContainer: {
        padding: 16,
        paddingBottom: 30,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
        textAlign: 'center',
        marginBottom: 8,
    },
    item: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginVertical: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
        position: 'relative',
    },
    prescriptionContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    checkbox: {
        position: 'absolute',
        top: 1,
        left: 0,
        width: 30,
        height: 30,
        borderWidth: 2,
        borderRadius: 6,
        borderColor: '#15A460',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: {
        backgroundColor: '#15A460',
    },
    checkmark: {
        color: '#fff',
        fontSize: 18,
    },
    prescriptionTextContainer: {
        flex: 1,
        marginLeft: 40,
    },
    prescriptionId: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    prescriptionAccessCode: {
        fontSize: 16,
        color: 'gray',
        marginVertical: 2,
    },
    infoButton: {
        alignSelf: 'flex-end',
        marginTop: 0,
    },
    noPrescriptionsText: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
        marginVertical: 20,
    },
    redeemButton: {
        backgroundColor: '#15A460',
        padding: 15,
        borderRadius: 10,
        marginTop: 20,
        marginHorizontal: 50,
        alignItems: 'center',
    },
    redeemButtonText: {
        fontSize: 18,
        color: '#fff',
        fontWeight: '600',
    },
    loadingIndicator: {
        marginTop: 50,
    },
});

export { PrescriptionRetrieveScreen };
