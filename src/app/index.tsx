import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, Button, Text } from 'react-native';
import { Link } from 'expo-router';
import { tokens } from "@shared/theme";

const HomeScreen = () => {

  return (
      <ScrollView contentContainerStyle={styles.container}>
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Home Screen</Text>
    </View>
          <Link href="cardlink/websocketconnection" asChild>
                      <TouchableOpacity style={styles.button}>
                                <Text style={styles.buttonText}>Go to WebSocket Selection</Text>
                              </TouchableOpacity>
                    </Link>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    justifyContent: "space-between",
    flex: 1,
  },
  patientData: {
    gap: tokens.spacing.m,
  },
});

export default HomeScreen;
