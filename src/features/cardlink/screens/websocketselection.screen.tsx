import React from 'react';
import { View, Button, Text, Link, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { tokens } from "@shared/theme";

//import { WebSocketURLSelection } from "@shared/features/cardlink";

const WebSocketSelectionScreen = () => {
  return (
      <ScrollView contentContainerStyle={styles.container}>
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Testingggg</Text>
    </View>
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

export { WebSocketSelectionScreen };
