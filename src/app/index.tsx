import React from 'react';
import { View, Text, Button } from 'react-native';
import { useRouter } from 'expo-router';

const HomeScreen = () => {
  const router = useRouter();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>Welcome to NFCAppExpo</Text>
      <Button title="Go to NFC Scanner" onPress={() => router.push('/nfc')} />
    </View>
  );
};

export default HomeScreen;
