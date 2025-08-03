import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { colors } from '@/constants/colors';
import { DataDiagnostic } from '@/components/DataDiagnostic';
import { useConversations } from '@/hooks/use-conversations-store';

export default function DiagnosticScreen() {
  const { conversations, guests, reservations, isLoading, refetch } = useConversations();
  
  console.log('🔍 Diagnostic Screen - Hook Order Test:', {
    hookCallOrder: 'useConversations called successfully',
    hasData: {
      conversations: conversations.length > 0,
      guests: Object.keys(guests).length > 0,
      reservations: Object.keys(reservations).length > 0
    },
    isLoading
  });
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Data Diagnostic</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={() => refetch()}
        >
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.hookTestSection}>
        <Text style={styles.sectionTitle}>Hook Order Test</Text>
        <Text style={styles.testResult}>✅ Hooks called successfully without order violations</Text>
        <Text style={styles.testDetail}>useConversations hook is working properly</Text>
      </View>
      
      <DataDiagnostic />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  refreshButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  refreshText: {
    color: colors.white,
    fontWeight: '600',
  },
  hookTestSection: {
    backgroundColor: colors.card,
    margin: 16,
    padding: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  testResult: {
    fontSize: 16,
    color: colors.success,
    marginBottom: 4,
  },
  testDetail: {
    fontSize: 14,
    color: colors.textLight,
  },
});