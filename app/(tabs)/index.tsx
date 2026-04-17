import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';

export default function DashboardScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.welcomeText}>Welcome to the Noise Pollution Map!</Text>

      <View style={styles.cardContainer}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Global Average Noise</Text>
          <Text style={styles.cardValue}>L2 (55-64 dB)</Text>
          <Text style={styles.cardSubtitle}>Moderate</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Local Noise Limit</Text>
          <Text style={styles.cardValue}>L3 (45-54 dB)</Text>
          <Text style={styles.cardSubtitle}>Quiet</Text>
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>About The Noise Zones</Text>
        <Text style={styles.infoText}>
          <Text style={{ color: '#e53e3e', fontWeight: 'bold' }}>Red Zone (L1):</Text> ≥ 65 dB - High noise pollution (e.g., motorways, heavy industry).
        </Text>
        <Text style={styles.infoText}>
          <Text style={{ color: '#d69e2e', fontWeight: 'bold' }}>Yellow Zone (L2):</Text> 55 - 64 dB - Moderate noise (e.g., primary roads, commercial zones).
        </Text>
        <Text style={styles.infoText}>
          <Text style={{ color: '#38a169', fontWeight: 'bold' }}>Green Zone (L3):</Text> 45 - 54 dB - Low noise (e.g., residential, minor roads).
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 20,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 20,
  },
  cardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    flex: 1,
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  infoBox: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 15,
  },
  infoText: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 10,
    lineHeight: 22,
  }
});
