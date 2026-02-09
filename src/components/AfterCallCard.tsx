import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export interface AfterCallInfo {
  number: string;
  category: string;
}

interface AfterCallCardProps {
  info: AfterCallInfo | null;
}

export function AfterCallCard({ info }: AfterCallCardProps) {
  if (!info) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.warningTitle}>⚠️ Possible Fraud Call Detected</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Number:</Text>
        <Text style={styles.value}>{info.number}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Category:</Text>
        <Text style={styles.value}>{info.category}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#E65100',
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#BF360C',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    color: '#5D4037',
    fontWeight: '500',
    width: 80,
  },
  value: {
    fontSize: 14,
    color: '#3E2723',
    flex: 1,
  },
});
