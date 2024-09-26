import React from 'react';
import { View, Button, Text, Link, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
//import { useRouter } from 'expo-router';
import { tokens } from "@shared/theme";

//import { WebSocketURLSelection } from "@features/cardlink/screens";

const PhoneVerificationScreen = () => {
//    const router = useRouter();

  return (
      <ScrollView contentContainerStyle={styles.container}>
    <View style={{ flex: 1, paddingTop: 20, alignItems: 'center' }}>
      <Text style={styles.titleText}>Step 2</Text>
      <Text style={styles.subtitleText}>Phone verification.</Text>
    </View>
      </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      backgroundColor: '#f5f5f5',
    },
    content: {
      alignItems: 'center',
      marginBottom: 40,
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

export { PhoneVerificationScreen };
