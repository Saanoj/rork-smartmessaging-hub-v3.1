import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import {
  ArrowLeft,
  Phone,
  Mail,
  MessageSquare,
  Copy,
  ExternalLink,
  Calendar,
  Users,
  Clock,
  Edit3,
  Save,
  X,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { colors } from '@/constants/colors';
import { useConversation } from '@/hooks/use-conversations-store';
import { PlatformBadge } from '@/components/PlatformBadge';

const countryFlags: Record<string, string> = {
  US: '🇺🇸',
  CN: '🇨🇳',
  ES: '🇪🇸',
  GB: '🇬🇧',
  FR: '🇫🇷',
  DE: '🇩🇪',
  IT: '🇮🇹',
  JP: '🇯🇵',
  BR: '🇧🇷',
  CA: '🇨🇦',
};

const languageNames: Record<string, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
  pt: 'Português',
  zh: '中文',
  ja: '日本語',
};

export default function GuestDetailsScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const { conversation, guest, reservation } = useConversation(conversationId || '');
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notesText, setNotesText] = useState(guest?.notes || '');

  if (!conversation || !guest || !reservation) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: '2-digit',
    });
  };

  const handleCopyToClipboard = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert('Copied', `${label} copied to clipboard`);
  };

  const handlePhoneCall = () => {
    if (guest.phone) {
      Linking.openURL(`tel:${guest.phone}`);
    }
  };

  const handleSendEmail = () => {
    if (guest.email) {
      Linking.openURL(`mailto:${guest.email}`);
    }
  };

  const handleWhatsApp = () => {
    if (guest.phone) {
      const phoneNumber = guest.phone.replace(/[^0-9]/g, '');
      Linking.openURL(`https://wa.me/${phoneNumber}`);
    }
  };

  const handleExternalLink = () => {
    if (reservation.externalUrl) {
      Linking.openURL(reservation.externalUrl);
    }
  };

  const handleSaveNotes = () => {
    setIsEditingNotes(false);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleCancelEdit = () => {
    setNotesText(guest?.notes || '');
    setIsEditingNotes(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return colors.success;
      case 'pending':
        return colors.warning;
      case 'cancelled':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: `${guest.firstName} ${guest.lastName}`,
          headerBackTitle: 'Chat',
          headerTintColor: colors.primary,
          headerLeft: () => (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                router.back();
              }}
            >
              <ArrowLeft size={24} color={colors.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Guest Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.profileHeader}>
            <Image source={{ uri: guest.avatar }} style={styles.avatar} />
            <View style={styles.profileInfo}>
              <Text style={styles.guestName}>
                {guest.firstName} {guest.lastName}
              </Text>
              <View style={styles.nationalityRow}>
                <Text style={styles.flag}>
                  {countryFlags[guest.nationality || 'US'] || '🌍'}
                </Text>
                <Text style={styles.nationality}>
                  {languageNames[guest.language || 'en'] || 'Unknown'}
                </Text>
              </View>
              <PlatformBadge platform={conversation.platform} />
            </View>
          </View>

          {/* Contact Information */}
          <View style={styles.contactSection}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            
            {guest.email && (
              <View style={styles.contactItem}>
                <Mail size={20} color={colors.textSecondary} />
                <Text style={styles.contactText}>{guest.email}</Text>
                <TouchableOpacity
                  onPress={() => handleCopyToClipboard(guest.email!, 'Email')}
                  style={styles.actionButton}
                >
                  <Copy size={16} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSendEmail} style={styles.actionButton}>
                  <Mail size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            {guest.phone && (
              <View style={styles.contactItem}>
                <Phone size={20} color={colors.textSecondary} />
                <Text style={styles.contactText}>{guest.phone}</Text>
                <TouchableOpacity
                  onPress={() => handleCopyToClipboard(guest.phone!, 'Phone')}
                  style={styles.actionButton}
                >
                  <Copy size={16} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleWhatsApp} style={styles.actionButton}>
                  <MessageSquare size={16} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handlePhoneCall} style={styles.actionButton}>
                  <Phone size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Reservation Details Section */}
        <View style={styles.reservationSection}>
          <Text style={styles.sectionTitle}>Reservation Details</Text>
          
          <View style={styles.reservationCard}>
            <View style={styles.reservationHeader}>
              <Text style={styles.listingName}>{reservation.listingName}</Text>
              <View style={styles.statusBadge}>
                <Text style={[styles.statusText, { color: getStatusColor(reservation.status || 'confirmed') }]}>
                  {reservation.status?.toUpperCase() || 'CONFIRMED'}
                </Text>
              </View>
            </View>
            
            <Text style={styles.listingType}>{reservation.listingType || 'Property'}</Text>
            
            {reservation.bookingDate && (
              <View style={styles.detailRow}>
                <Calendar size={16} color={colors.textSecondary} />
                <Text style={styles.detailText}>
                  Booked on {formatDate(reservation.bookingDate)}
                </Text>
              </View>
            )}

            <View style={styles.stayDetails}>
              <View style={styles.dateSection}>
                <View style={styles.dateItem}>
                  <View style={[styles.dateIndicator, { backgroundColor: colors.success }]} />
                  <Text style={styles.dateLabel}>Check-in</Text>
                  <Text style={styles.dateValue}>{formatDate(reservation.checkIn)}</Text>
                </View>
                
                <View style={styles.dateItem}>
                  <View style={[styles.dateIndicator, { backgroundColor: colors.error }]} />
                  <Text style={styles.dateLabel}>Check-out</Text>
                  <Text style={styles.dateValue}>{formatDate(reservation.checkOut)}</Text>
                </View>
              </View>

              <View style={styles.guestDetails}>
                <View style={styles.detailRow}>
                  <Users size={16} color={colors.textSecondary} />
                  <Text style={styles.detailText}>
                    {reservation.adults || reservation.guests} adults
                    {reservation.children ? `, ${reservation.children} children` : ''}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Clock size={16} color={colors.textSecondary} />
                  <Text style={styles.detailText}>
                    {reservation.totalNights || 0} nights
                  </Text>
                </View>
              </View>
            </View>

            {reservation.externalUrl && (
              <TouchableOpacity style={styles.externalLink} onPress={handleExternalLink}>
                <ExternalLink size={16} color={colors.primary} />
                <Text style={styles.externalLinkText}>
                  View on {conversation.platform === 'booking' ? 'Booking.com' : 'Airbnb'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Notes Section */}
        <View style={styles.notesSection}>
          <View style={styles.notesSectionHeader}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <TouchableOpacity
              onPress={() => {
                if (isEditingNotes) {
                  handleSaveNotes();
                } else {
                  setIsEditingNotes(true);
                }
              }}
              style={styles.editButton}
            >
              {isEditingNotes ? (
                <Save size={20} color={colors.primary} />
              ) : (
                <Edit3 size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
            {isEditingNotes && (
              <TouchableOpacity onPress={handleCancelEdit} style={styles.cancelButton}>
                <X size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
          
          {isEditingNotes ? (
            <TextInput
              style={styles.notesInput}
              value={notesText}
              onChangeText={setNotesText}
              placeholder="Add notes about this guest..."
              multiline
              textAlignVertical="top"
            />
          ) : (
            <View style={styles.notesDisplay}>
              <Text style={styles.notesText}>
                {guest.notes || 'No notes added yet.'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    marginLeft: 8,
  },
  profileSection: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  guestName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  nationalityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  flag: {
    fontSize: 20,
    marginRight: 8,
  },
  nationality: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  contactSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  contactText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  reservationSection: {
    marginBottom: 16,
  },
  reservationCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
  },
  reservationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  listingName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: colors.backgroundSecondary,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listingType: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 8,
  },
  stayDetails: {
    marginTop: 16,
  },
  dateSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateItem: {
    flex: 1,
    alignItems: 'center',
  },
  dateIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  dateLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  guestDetails: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  externalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 8,
  },
  externalLinkText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  notesSection: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  notesSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  editButton: {
    padding: 4,
  },
  cancelButton: {
    padding: 4,
    marginLeft: 8,
  },
  notesInput: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    minHeight: 100,
  },
  notesDisplay: {
    minHeight: 60,
    justifyContent: 'center',
  },
  notesText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 22,
  },
});