import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Dimensions } from 'react-native';
import { useRouter } from 'expo-router';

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
        <View style={styles.container}>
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

        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={canNumber.join('').length < 6}>
        <Text style={styles.buttonText}>Weiter</Text>
        </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 50,
        alignItems: 'center',
    },
    titleText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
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
        color: '#666',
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
        backgroundColor: '#15A460',
        paddingVertical: 10,
        paddingHorizontal: 30,
        borderRadius: 25,
        marginTop: 20,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
});

export { CanInsertionScreen };
