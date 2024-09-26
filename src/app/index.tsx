import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, Button, Text } from 'react-native';
import { Link } from 'expo-router';
import { tokens } from "@shared/theme";

const HomeScreen = () => {

  return (
      <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.contentTop}>
              <Text style={styles.titleText}>Would you like to redeem prescriptions from a health card?</Text>
            </View>
            <Link href="cardlink/websocketconnection" asChild>
              <TouchableOpacity style={styles.button}>
                <Text style={styles.buttonText}>Prescription Redeem</Text>
              </TouchableOpacity>
            </Link>
          </ScrollView>
  );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    contentTop: {
        alignItems: 'center',
        paddingTop: 20,
        marginBottom: 20,
    },
    titleText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    button: {
        backgroundColor: '#15A460',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 3,
    },
    buttonText: {
      color: '#fff',
      fontSize: 18,
      fontWeight: '600',
      textAlign: 'center',
    },
});

export default HomeScreen;
