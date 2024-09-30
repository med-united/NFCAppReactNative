import { NativeModules, View, Text, Button } from 'react-native';

const { CardlinkModule } = NativeModules;

console.log('CardlinkModule:', CardlinkModule);

const CardScanScreen = () => {
  const handlePress = () => {
    if (CardlinkModule) {
      CardlinkModule.showToast('Message toast');
    } else {
      console.log('CardlinkModule is not available');
    }
  };

  return (
    <View>
      <Text>NFC Screen</Text>
      <Button title="Show Native Toast" onPress={handlePress} />
    </View>
  );
};

export { CardScanScreen };