import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { trpc } from '@/lib/trpc';

export default function HostawayTestScreen() {
  const [testResults, setTestResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Test de connexion
  const testConnection = trpc.hostaway.test.useQuery(undefined, {
    enabled: false,
  });

  // Conversations
  const conversationsQuery = trpc.hostaway.conversations.list.useQuery(
    { limit: 10, offset: 0 },
    { enabled: false }
  );

  // Guests
  const guestsQuery = trpc.hostaway.guests.list.useQuery(
    { limit: 10, offset: 0 },
    { enabled: false }
  );

  // Réservations
  const reservationsQuery = trpc.hostaway.reservations.list.useQuery(
    { limit: 10, offset: 0 },
    { enabled: false }
  );

  const runAllTests = async () => {
    setLoading(true);
    setTestResults(null);

    try {
      console.log('🚀 Début des tests Hostaway...');

      // Test 1: Connexion
      console.log('Test 1: Connexion...');
      const connectionResult = await testConnection.refetch();
      
      if (!connectionResult.data?.success) {
        throw new Error(`Test de connexion échoué: ${connectionResult.data?.message}`);
      }

      // Test 2: Conversations
      console.log('Test 2: Conversations...');
      const conversationsResult = await conversationsQuery.refetch();
      
      // Test 3: Guests
      console.log('Test 3: Guests...');
      const guestsResult = await guestsQuery.refetch();
      
      // Test 4: Réservations
      console.log('Test 4: Réservations...');
      const reservationsResult = await reservationsQuery.refetch();

      const results = {
        connection: connectionResult.data,
        conversations: conversationsResult.data,
        guests: guestsResult.data,
        reservations: reservationsResult.data,
      };

      setTestResults(results);
      
      Alert.alert(
        'Tests Réussis ✅',
        `Connexion: ${results.connection?.success ? 'OK' : 'Échec'}\n` +
        `Conversations: ${results.conversations?.conversations?.length || 0}\n` +
        `Guests: ${results.guests?.guests?.length || 0}\n` +
        `Réservations: ${results.reservations?.reservations?.length || 0}`
      );

    } catch (error) {
      console.error('Erreur lors des tests:', error);
      Alert.alert(
        'Tests Échoués ❌',
        error instanceof Error ? error.message : 'Erreur inconnue'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Test Intégration Hostaway</Text>
          <Text style={styles.subtitle}>
            Testez la connexion et les fonctionnalités de l&apos;API Hostaway
          </Text>
        </View>

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={runAllTests}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? '⏳ Tests en cours...' : '🚀 Lancer tous les tests'}
          </Text>
        </TouchableOpacity>

        {testResults && (
          <View style={styles.results}>
            <Text style={styles.resultsTitle}>📊 Résultats des Tests</Text>
            
            {/* Test de connexion */}
            <View style={styles.testSection}>
              <Text style={styles.testTitle}>
                🔗 Connexion {testResults.connection?.success ? '✅' : '❌'}
              </Text>
              <Text style={styles.testDetail}>
                Account ID: {testResults.connection?.accountId}
              </Text>
              <Text style={styles.testDetail}>
                Message: {testResults.connection?.message}
              </Text>
              {testResults.connection?.totalConversations !== undefined && (
                <Text style={styles.testDetail}>
                  Conversations disponibles: {testResults.connection.totalConversations}
                </Text>
              )}
            </View>

            {/* Conversations */}
            <View style={styles.testSection}>
              <Text style={styles.testTitle}>
                💬 Conversations ({testResults.conversations?.conversations?.length || 0})
              </Text>
              {testResults.conversations?.conversations?.slice(0, 3).map((conv: any) => (
                <View key={conv.id} style={styles.itemCard}>
                  <Text style={styles.itemTitle}>{conv.guestName}</Text>
                  <Text style={styles.itemSubtitle}>{conv.platform} • {conv.listingName}</Text>
                  <Text style={styles.itemDetail} numberOfLines={2}>
                    {conv.lastMessage}
                  </Text>
                </View>
              ))}
            </View>

            {/* Guests */}
            <View style={styles.testSection}>
              <Text style={styles.testTitle}>
                👥 Guests ({testResults.guests?.guests?.length || 0})
              </Text>
              {testResults.guests?.guests?.slice(0, 3).map((guest: any) => (
                <View key={guest.id} style={styles.itemCard}>
                  <Text style={styles.itemTitle}>{guest.fullName}</Text>
                  <Text style={styles.itemSubtitle}>{guest.email}</Text>
                  <Text style={styles.itemDetail}>
                    {guest.nationality} • {guest.totalStays} séjours
                  </Text>
                </View>
              ))}
            </View>

            {/* Réservations */}
            <View style={styles.testSection}>
              <Text style={styles.testTitle}>
                🏠 Réservations ({testResults.reservations?.reservations?.length || 0})
              </Text>
              {testResults.reservations?.reservations?.slice(0, 3).map((res: any) => (
                <View key={res.id} style={styles.itemCard}>
                  <Text style={styles.itemTitle}>{res.platform}</Text>
                  <Text style={styles.itemSubtitle}>
                    {res.checkIn} → {res.checkOut}
                  </Text>
                  <Text style={styles.itemDetail}>
                    {res.guests.adults} adultes • {res.pricing.totalPrice} {res.pricing.currency}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.info}>
          <Text style={styles.infoTitle}>ℹ️ Configuration</Text>
          <Text style={styles.infoText}>
            Assurez-vous d&apos;avoir configuré les variables d&apos;environnement :
          </Text>
          <Text style={styles.infoCode}>HOSTAWAY_ACCOUNT_ID</Text>
          <Text style={styles.infoCode}>HOSTAWAY_API_KEY</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2d3436',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#636e72',
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#D63031',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  buttonDisabled: {
    backgroundColor: '#b2bec3',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  results: {
    marginBottom: 24,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2d3436',
    marginBottom: 16,
  },
  testSection: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  testTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3436',
    marginBottom: 8,
  },
  testDetail: {
    fontSize: 14,
    color: '#636e72',
    marginBottom: 4,
  },
  itemCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d3436',
    marginBottom: 4,
  },
  itemSubtitle: {
    fontSize: 12,
    color: '#636e72',
    marginBottom: 4,
  },
  itemDetail: {
    fontSize: 12,
    color: '#74b9ff',
  },
  info: {
    backgroundColor: '#e8f4f8',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#74b9ff',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3436',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#636e72',
    marginBottom: 8,
    lineHeight: 20,
  },
  infoCode: {
    fontSize: 12,
    fontFamily: 'monospace',
    backgroundColor: '#ddd',
    padding: 4,
    borderRadius: 4,
    marginBottom: 4,
  },
});