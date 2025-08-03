import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { format } from 'date-fns';
import { colors } from '@/constants/colors';
import { Guest, Platform } from '@/types/message';
import { Reservation } from '@/types/message';
import { PlatformBadge } from './PlatformBadge';

interface ReservationDetailsProps {
  guest: Guest;
  reservation: Reservation;
  platform: Platform;
}

export const ReservationDetails: React.FC<ReservationDetailsProps> = ({
  guest,
  reservation,
  platform,
}) => {
  return (
    <View style={styles.container} testID="reservation-details">
      <View style={styles.header}>
        <Text style={styles.title}>Reservation Details</Text>
        <PlatformBadge platform={platform} size="medium" />
      </View>
      
      <View style={styles.infoContainer}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Guest:</Text>
          <Text style={styles.value}>{guest.firstName} {guest.lastName}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Check-in:</Text>
          <Text style={styles.value}>{format(new Date(reservation.checkIn), 'EEEE, MMM d, yyyy')}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Check-out:</Text>
          <Text style={styles.value}>{format(new Date(reservation.checkOut), 'EEEE, MMM d, yyyy')}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Guests:</Text>
          <Text style={styles.value}>
            {typeof (reservation as any).guests === 'number' 
              ? (reservation as any).guests 
              : `${reservation.guests.adults + reservation.guests.children + reservation.guests.infants}`}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Property:</Text>
          <Text style={styles.value}>{(reservation as any).listingName || 'Property'}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  infoContainer: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
  },
  label: {
    width: 80,
    fontSize: 14,
    color: colors.textLight,
  },
  value: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
});