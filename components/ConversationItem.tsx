import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import { format, isToday, isYesterday } from 'date-fns';
import { colors } from '@/constants/colors';
import { Conversation, Guest, Reservation } from '@/types/message';
import { PlatformBadge } from './PlatformBadge';

interface ConversationItemProps {
  conversation: Conversation;
  guest?: Guest;
  reservation?: Reservation;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  guest,
  reservation,
}) => {
  const formatTimestamp = React.useCallback((timestamp: string) => {
    if (!timestamp) return '';
    
    try {
      // Handle both ISO strings and other date formats
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) {
        console.warn('Invalid timestamp:', timestamp);
        return '';
      }
      
      if (isToday(date)) {
        return format(date, 'HH:mm');
      } else if (isYesterday(date)) {
        return 'Yesterday';
      } else {
        return format(date, 'MMM d');
      }
    } catch (error) {
      console.error('Error formatting timestamp:', timestamp, error);
      return '';
    }
  }, []);
  
  // Safely get guest display name with better fallbacks
  const guestDisplayName = React.useMemo(() => {
    // First try guest data if available
    if (guest) {
      // Try fullName first
      if (guest.fullName && guest.fullName.trim() && guest.fullName.trim() !== 'null') {
        return guest.fullName.trim();
      }
      
      // Try combining firstName and lastName
      const firstName = guest.firstName?.trim() || '';
      const lastName = guest.lastName?.trim() || '';
      const fullName = `${firstName} ${lastName}`.trim();
      if (fullName && fullName !== ' ') {
        return fullName;
      }
      
      // Try just firstName
      if (firstName) {
        return firstName;
      }
    }
    
    // Fallback to conversation guest name
    if (conversation.guestName && conversation.guestName.trim() && conversation.guestName.trim() !== 'null') {
      return conversation.guestName.trim();
    }
    
    // Final fallback with better formatting
    return `Guest #${conversation.guestId}`;
  }, [guest, conversation.guestName, conversation.guestId]);
  
  // Safely get avatar initials with better fallbacks
  const avatarInitials = React.useMemo(() => {
    // Try guest data first
    if (guest?.firstName && guest?.lastName) {
      return `${guest.firstName.charAt(0).toUpperCase()}${guest.lastName.charAt(0).toUpperCase()}`;
    }
    if (guest?.firstName && guest.firstName.length >= 2) {
      return `${guest.firstName.charAt(0).toUpperCase()}${guest.firstName.charAt(1).toUpperCase()}`;
    }
    if (guest?.firstName) {
      return `${guest.firstName.charAt(0).toUpperCase()}G`;
    }
    
    // Try conversation guest name
    if (conversation.guestName && conversation.guestName.trim()) {
      const nameParts = conversation.guestName.trim().split(' ').filter(part => part.length > 0);
      if (nameParts.length >= 2) {
        return `${nameParts[0].charAt(0).toUpperCase()}${nameParts[1].charAt(0).toUpperCase()}`;
      }
      if (nameParts.length === 1 && nameParts[0].length >= 2) {
        return `${nameParts[0].charAt(0).toUpperCase()}${nameParts[0].charAt(1).toUpperCase()}`;
      }
      if (nameParts.length === 1) {
        return `${nameParts[0].charAt(0).toUpperCase()}G`;
      }
    }
    
    // Final fallback using guest ID
    const guestIdStr = conversation.guestId.toString();
    if (guestIdStr.length >= 2) {
      return `${guestIdStr.charAt(0)}${guestIdStr.charAt(1)}`;
    }
    return `G${guestIdStr.charAt(0) || '0'}`;
  }, [guest, conversation.guestName, conversation.guestId]);
  
  // Format reservation dates safely with better error handling
  const reservationDates = React.useMemo(() => {
    if (!reservation) {
      return null;
    }
    
    const checkIn = reservation.checkIn;
    const checkOut = reservation.checkOut;
    
    if (!checkIn || !checkOut) {
      return null;
    }
    
    try {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);
      
      if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
        console.warn('Invalid reservation dates:', { checkIn, checkOut, reservationId: reservation.id });
        return null;
      }
      
      // Format dates
      const checkInFormatted = format(checkInDate, 'MMM d');
      const checkOutFormatted = format(checkOutDate, 'MMM d');
      
      // If same year, don't repeat it
      if (checkInDate.getFullYear() === checkOutDate.getFullYear()) {
        return `${checkInFormatted} - ${checkOutFormatted}`;
      } else {
        return `${format(checkInDate, 'MMM d, yyyy')} - ${format(checkOutDate, 'MMM d, yyyy')}`;
      }
    } catch (error) {
      console.error('Error formatting reservation dates:', error, { checkIn, checkOut });
      return null;
    }
  }, [reservation]);

  // Enhanced debug logging with data matching analysis
  React.useEffect(() => {
    if (parseInt(conversation.id) <= 3) {
      console.log('📋 ENHANCED ConversationItem data:', {
        conversationId: conversation.id,
        guestName: conversation.guestName,
        guestId: conversation.guestId,
        guestIdType: typeof conversation.guestId,
        reservationId: conversation.reservationId,
        reservationIdType: typeof conversation.reservationId,
        lastMessageTimestamp: conversation.lastMessageTimestamp,
        lastMessageDate: conversation.lastMessageDate,
        hasGuest: !!guest,
        hasReservation: !!reservation,
        guestDisplayName,
        avatarInitials,
        reservationDates,
        guestData: guest ? {
          id: guest.id,
          fullName: guest.fullName,
          firstName: guest.firstName,
          lastName: guest.lastName
        } : null,
        reservationData: reservation ? {
          id: reservation.id,
          checkIn: reservation.checkIn,
          checkOut: reservation.checkOut
        } : null
      });
    }
  }, [conversation, guest, reservation, guestDisplayName, avatarInitials, reservationDates]);

  const handlePress = () => {
    console.log('🔄 Navigating to conversation:', conversation.id);
    router.push(`/conversation?id=${conversation.id}`);
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        conversation.unreadCount > 0 && styles.unreadContainer,
      ]}
      onPress={handlePress}
      testID="conversation-item"
    >
      <View style={styles.avatarContainer}>
        {guest?.avatar || guest?.profilePictureUrl ? (
          <Image 
            source={{ uri: guest.avatar || guest.profilePictureUrl }} 
            style={styles.avatar}
            onError={() => console.warn('Failed to load avatar for guest:', guest?.id)}
          />
        ) : (
          <View style={[styles.avatar, styles.placeholderAvatar]}>
            <Text style={styles.placeholderText}>
              {avatarInitials}
            </Text>
          </View>
        )}
        {conversation.unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{conversation.unreadCount}</Text>
          </View>
        )}
      </View>
      
      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {guestDisplayName}
          </Text>
          <Text style={styles.time}>
            {formatTimestamp(conversation.lastMessageTimestamp || conversation.lastMessageDate)}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <PlatformBadge platform={conversation.platform} size="small" />
          {reservationDates && (
            <Text style={styles.dates} numberOfLines={1}>
              {reservationDates}
            </Text>
          )}
        </View>
        
        <Text style={[
          styles.message,
          conversation.unreadCount > 0 && styles.unreadMessage
        ]} numberOfLines={2}>
          {conversation.lastMessage || 'No messages yet'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  unreadContainer: {
    backgroundColor: colors.card,
  },
  avatarContainer: {
    marginRight: 12,
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  placeholderAvatar: {
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  badge: {
    position: 'absolute',
    right: -2,
    top: -2,
    backgroundColor: colors.secondary,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  time: {
    fontSize: 12,
    color: colors.textLight,
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  dates: {
    fontSize: 12,
    color: colors.textLight,
    marginLeft: 8,
  },
  message: {
    fontSize: 14,
    color: colors.textLight,
  },
  unreadMessage: {
    color: colors.text,
    fontWeight: '500',
  },
});