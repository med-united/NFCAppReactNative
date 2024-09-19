import React from 'react';
import { View, Text, Button } from 'react-native';
import { useRouter } from 'expo-router';

const NfcScreen = () => {
  const router = useRouter();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>NFC Scanner Screen</Text>
      <Button title="Go Back Home" onPress={() => router.push('/')} />
    </View>
  );
};

export default NfcScreen;
