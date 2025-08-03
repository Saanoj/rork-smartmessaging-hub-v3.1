import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useConversations } from '@/hooks/use-conversations-store';
import { colors } from '@/constants/colors';

export const DataDiagnostic: React.FC = () => {
  const { conversations, guests, reservations, isLoading, isInitialized } = useConversations();
  
  const stats = React.useMemo(() => {
    // Improved matching logic with fallbacks and invalid ID handling
    const findGuest = (guestId: string) => {
      const cleanId = guestId.toString().trim();
      
      // Skip invalid IDs
      if (!cleanId || cleanId === '0' || cleanId === 'null' || cleanId === 'undefined') {
        return null;
      }
      
      // Try multiple matching strategies
      const strategies = [
        cleanId,
        cleanId.replace(/^0+/, '') || '0',
        cleanId.padStart(3, '0'),
        cleanId.padStart(4, '0'),
        cleanId.padStart(5, '0'),
        cleanId.padStart(6, '0'),
        cleanId.padStart(7, '0'),
        cleanId.padStart(8, '0')
      ];
      
      for (const strategy of strategies) {
        if (guests[strategy]) {
          return guests[strategy];
        }
      }
      
      return null;
    };
    
    const findReservation = (reservationId: string) => {
      const cleanId = reservationId.toString().trim();
      
      // Skip invalid IDs
      if (!cleanId || cleanId === '0' || cleanId === 'null' || cleanId === 'undefined') {
        return null;
      }
      
      // Try multiple matching strategies
      const strategies = [
        cleanId,
        cleanId.replace(/^0+/, '') || '0',
        cleanId.padStart(3, '0'),
        cleanId.padStart(4, '0'),
        cleanId.padStart(5, '0'),
        cleanId.padStart(6, '0'),
        cleanId.padStart(7, '0'),
        cleanId.padStart(8, '0')
      ];
      
      for (const strategy of strategies) {
        if (reservations[strategy]) {
          return reservations[strategy];
        }
      }
      
      return null;
    };
    
    const guestMatches = conversations.filter(c => findGuest(c.guestId)).length;
    const reservationMatches = conversations.filter(c => findReservation(c.reservationId)).length;
    const bothMatches = conversations.filter(c => findGuest(c.guestId) && findReservation(c.reservationId)).length;
    
    return {
      conversations: conversations.length,
      guests: Object.keys(guests).length,
      reservations: Object.keys(reservations).length,
      guestMatches,
      reservationMatches,
      bothMatches,
      matchPercentage: conversations.length > 0 ? Math.round((bothMatches / conversations.length) * 100) : 0
    };
  }, [conversations, guests, reservations]);
  
  const sampleData = React.useMemo(() => {
    // Improved matching logic for sample data with invalid ID handling
    const findGuest = (guestId: string) => {
      const cleanId = guestId.toString().trim();
      
      // Skip invalid IDs
      if (!cleanId || cleanId === '0' || cleanId === 'null' || cleanId === 'undefined') {
        return null;
      }
      
      // Try multiple matching strategies
      const strategies = [
        cleanId,
        cleanId.replace(/^0+/, '') || '0',
        cleanId.padStart(3, '0'),
        cleanId.padStart(4, '0'),
        cleanId.padStart(5, '0'),
        cleanId.padStart(6, '0'),
        cleanId.padStart(7, '0'),
        cleanId.padStart(8, '0')
      ];
      
      for (const strategy of strategies) {
        if (guests[strategy]) {
          return guests[strategy];
        }
      }
      
      return null;
    };
    
    const findReservation = (reservationId: string) => {
      const cleanId = reservationId.toString().trim();
      
      // Skip invalid IDs
      if (!cleanId || cleanId === '0' || cleanId === 'null' || cleanId === 'undefined') {
        return null;
      }
      
      // Try multiple matching strategies
      const strategies = [
        cleanId,
        cleanId.replace(/^0+/, '') || '0',
        cleanId.padStart(3, '0'),
        cleanId.padStart(4, '0'),
        cleanId.padStart(5, '0'),
        cleanId.padStart(6, '0'),
        cleanId.padStart(7, '0'),
        cleanId.padStart(8, '0')
      ];
      
      for (const strategy of strategies) {
        if (reservations[strategy]) {
          return reservations[strategy];
        }
      }
      
      return null;
    };
    
    return conversations.slice(0, 5).map(c => {
      const guest = findGuest(c.guestId);
      const reservation = findReservation(c.reservationId);
      
      return {
        id: c.id,
        guestId: c.guestId,
        reservationId: c.reservationId,
        hasGuest: !!guest,
        hasReservation: !!reservation,
        guestName: guest?.fullName || c.guestName || (c.guestId === '0' ? 'No guest ID' : 'Guest not found'),
        checkIn: reservation?.checkIn || (c.reservationId === '0' ? 'No reservation ID' : 'Reservation not found'),
        platform: c.platform,
        lastMessage: c.lastMessage?.substring(0, 50) + (c.lastMessage?.length > 50 ? '...' : '')
      };
    });
  }, [conversations, guests, reservations]);
  
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Data Diagnostic</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status</Text>
        <Text style={styles.text}>Loading: {isLoading ? 'Yes' : 'No'}</Text>
        <Text style={styles.text}>Initialized: {isInitialized ? 'Yes' : 'No'}</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Counts</Text>
        <Text style={styles.text}>Conversations: {stats.conversations}</Text>
        <Text style={styles.text}>Guests: {stats.guests}</Text>
        <Text style={styles.text}>Reservations: {stats.reservations}</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Matching</Text>
        <Text style={styles.text}>Guest Matches: {stats.guestMatches}/{stats.conversations}</Text>
        <Text style={styles.text}>Reservation Matches: {stats.reservationMatches}/{stats.conversations}</Text>
        <Text style={styles.text}>Both Matches: {stats.bothMatches}/{stats.conversations}</Text>
        <Text style={styles.text}>Match Rate: {stats.matchPercentage}%</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sample Data</Text>
        {sampleData.map((item, index) => (
          <View key={item.id} style={styles.sampleItem}>
            <Text style={styles.sampleTitle}>Conversation {index + 1}</Text>
            <Text style={styles.sampleText}>ID: {item.id}</Text>
            <Text style={styles.sampleText}>Guest ID: {item.guestId}</Text>
            <Text style={styles.sampleText}>Reservation ID: {item.reservationId}</Text>
            <Text style={[styles.sampleText, item.hasGuest ? styles.success : styles.error]}>
              Guest: {item.hasGuest ? '✓' : '✗'} {item.guestName}
            </Text>
            <Text style={[styles.sampleText, item.hasReservation ? styles.success : styles.error]}>
              Reservation: {item.hasReservation ? '✓' : '✗'} {item.checkIn}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: colors.card,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  text: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },
  sampleItem: {
    marginBottom: 12,
    padding: 8,
    backgroundColor: colors.background,
    borderRadius: 4,
  },
  sampleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  sampleText: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 2,
  },
  success: {
    color: colors.primary,
  },
  error: {
    color: colors.secondary,
  },
});