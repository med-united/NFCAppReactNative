import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { tokens } from "@shared/theme";

const Loading = () => {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator color={tokens.color.primary} size="large" />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, display: "flex", justifyContent: "center" },
});

export { Loading };