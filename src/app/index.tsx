import React from 'react';
import { ScrollView, StyleSheet, View, Text } from 'react-native';
import { Link } from 'expo-router';
import { tokens } from "@shared/theme";
import { Button } from '../shared/components';

const HomeScreen = () => {

  return (
      <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.contentTop}>
              <Text style={styles.titleText}>Sie möchten Rezepte mit der Gesundheitskarte einlösen?</Text>
            </View>
            <Link href="cardlink/websocketconnection" asChild>
              <Button
                    title="Rezept einlösen"
                    style={styles.button}
                    icon="receipt"
                  />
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
});

export default HomeScreen;
