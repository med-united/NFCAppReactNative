import React from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { Loading } from "@shared/components";
import { tokens } from "@shared/theme";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { router, Slot } from "expo-router";

const AppLayout = () => {
    return (
        <SafeAreaProvider style={styles.root}>
            <View style={styles.header}>
            <View style={styles.titleContainer}>
            <TouchableOpacity
                style={styles.headerActions}
                onPress={() => router.canGoBack() && router.back()}
            >
            {router.canGoBack() && (
                <MaterialCommunityIcons
                    name="chevron-left-circle"
                    size={28}
                    color="white"
                />
            )}
            <Text style={styles.headerText}>NFCAppReactNative</Text>
            </TouchableOpacity>
        </View>
        </View>
      <View style={styles.slotContainer}>
        <Slot />
      </View>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: tokens.spacing.xxl,
    paddingTop: 48,
    flexDirection: "row",
    backgroundColor: tokens.color.primary,
  },
  titleContainer: {
    display: "flex",
    gap: tokens.spacing.xl,
    flexDirection: "row",
  },
  headerActions: {
    display: "flex",
    gap: tokens.spacing.m,
    flexDirection: "row",
  },
  logoutButton: {
    padding: tokens.spacing.m,
  },
  headerText: {
    color: tokens.color.white,
    fontSize: tokens.font.size.l,
    fontWeight: "bold",
  },
  slotContainer: {
    display: "flex",
    flex: 1,
    padding: tokens.spacing.xl,
  },
});

export default AppLayout;
