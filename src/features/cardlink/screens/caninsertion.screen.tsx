import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, Image, Dimensions, KeyboardAvoidingView, ScrollView, TouchableWithoutFeedback, Keyboard, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../../shared/components';

const CanInsertionScreen = () => {
    const [canNumber, setCanNumber] = useState(['', '', '', '', '', '']);
    const inputs = useRef([]);
    const router = useRouter();
    const screenWidth = Dimensions.get('window').width;

    const handleInputChange = (text, index) => {
        const newCanNumber = [...canNumber];

        if (text) {
            newCanNumber[index] = text;
            if (index < 5) {
                inputs.current[index + 1].focus();
            }
        } else {
            if (index > 0 && canNumber[index] === '') {
                newCanNumber[index - 1] = '';
                inputs.current[index - 1].focus();
            }
        }

        setCanNumber(newCanNumber);

        if (newCanNumber.join('').length === 6) {
            handleSubmit();
        }
    };

    const handleSubmit = () => {
        const finalCanNumber = canNumber.join('');
        if (finalCanNumber.length === 6) {
            router.push({
                pathname: 'cardlink/cardscan',
                params: { canNumber: finalCanNumber },
            });
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.titleText}>SCHRITT 3</Text>
                    <Text style={styles.subtitleTextBold}>CAN-Nummer eingeben.</Text>

                    {/* CAN number image */}
                    <Image
                        source={require('../../../assets/gesundheitskarte.png')}
                        style={{
                            width: screenWidth * 0.9,
                            height: (screenWidth * 0.75) * (495 / 741),
                            marginBottom: 20,
                        }}
                        resizeMode="contain"
                    />

                    <Text style={styles.subtitleText}>Bitte geben Sie Ihre 6-stellige CAN-Nummer ein.</Text>

                    {/* CAN number input squares */}
                    <View style={styles.inputContainer}>
                        {canNumber.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={(input) => (inputs.current[index] = input)}
                                style={styles.input}
                                maxLength={1}
                                keyboardType="numeric"
                                value={digit}
                                onChangeText={(text) => handleInputChange(text, index)}
                                onKeyPress={({ nativeEvent }) => {
                                    if (nativeEvent.key === 'Backspace' && canNumber[index] === '') {
                                        handleInputChange('', index);
                                    }
                                }}
                            />
                        ))}
                    </View>

                    <Button
                        title="Weiter"
                        onPress={handleSubmit}
                        disabled={canNumber.join('').length < 6}
                        style={styles.button}
                        icon="arrow-right"
                    />
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingHorizontal: 20,
        padding: 20,
    },
    titleText: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitleText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    subtitleTextBold: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'gray',
        textAlign: 'center',
        marginBottom: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 20,
        paddingHorizontal: 5,
    },
    input: {
        flex: 1,
        height: 50,
        borderColor: '#000',
        borderWidth: 1,
        textAlign: 'center',
        fontSize: 24,
        marginHorizontal: 5,
    },
    button: {
        marginTop: 20,
    },
});

export { CanInsertionScreen };
