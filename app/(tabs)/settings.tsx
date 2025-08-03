import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Switch, Image } from 'react-native';
import { ChevronRight, User, Home, MessageSquare, Settings as SettingsIcon } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { mockListings } from '@/mocks/listings';

export default function SettingsScreen() {
  const [aiMode, setAiMode] = React.useState<'off' | 'validation' | 'autopilot'>('validation');
  
  const renderAIModeSetting = () => {
    return (
      <View style={styles.aiModeContainer}>
        <Text style={styles.aiModeTitle}>AI Assistant Mode</Text>
        
        <TouchableOpacity 
          style={[
            styles.aiModeOption,
            aiMode === 'off' && styles.aiModeSelected
          ]}
          onPress={() => setAiMode('off')}
        >
          <Text style={styles.aiModeLabel}>Off</Text>
          <Text style={styles.aiModeDescription}>AI suggestions disabled</Text>
          {aiMode === 'off' && (
            <View style={styles.aiModeSelectedIndicator} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.aiModeOption,
            aiMode === 'validation' && styles.aiModeSelected
          ]}
          onPress={() => setAiMode('validation')}
        >
          <Text style={styles.aiModeLabel}>Validation</Text>
          <Text style={styles.aiModeDescription}>Review AI responses before sending</Text>
          {aiMode === 'validation' && (
            <View style={styles.aiModeSelectedIndicator} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.aiModeOption,
            aiMode === 'autopilot' && styles.aiModeSelected
          ]}
          onPress={() => setAiMode('autopilot')}
        >
          <Text style={styles.aiModeLabel}>Autopilot</Text>
          <Text style={styles.aiModeDescription}>Automatically respond to common questions</Text>
          {aiMode === 'autopilot' && (
            <View style={styles.aiModeSelectedIndicator} />
          )}
        </TouchableOpacity>
      </View>
    );
  };
  
  return (
    <ScrollView style={styles.container} testID="settings-screen">
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <TouchableOpacity style={styles.menuItem}>
          <User size={20} color={colors.primary} />
          <Text style={styles.menuItemText}>Profile</Text>
          <ChevronRight size={20} color={colors.textLight} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <MessageSquare size={20} color={colors.primary} />
          <Text style={styles.menuItemText}>Notification Preferences</Text>
          <ChevronRight size={20} color={colors.textLight} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <SettingsIcon size={20} color={colors.primary} />
          <Text style={styles.menuItemText}>App Settings</Text>
          <ChevronRight size={20} color={colors.textLight} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>AI Assistant</Text>
        {renderAIModeSetting()}
      </View>
      
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Properties</Text>
          <TouchableOpacity>
            <Text style={styles.addButton}>+ Add New</Text>
          </TouchableOpacity>
        </View>
        
        {mockListings.map((listing) => (
          <TouchableOpacity key={listing.id} style={styles.listingItem}>
            {listing.image ? (
              <Image source={{ uri: listing.image }} style={styles.listingImage} />
            ) : (
              <View style={styles.listingImagePlaceholder}>
                <Home size={24} color={colors.primary} />
              </View>
            )}
            
            <View style={styles.listingInfo}>
              <Text style={styles.listingName}>{listing.name}</Text>
              <Text style={styles.listingAddress}>{listing.address}</Text>
              <View style={styles.listingPlatformContainer}>
                <View style={[
                  styles.platformIndicator,
                  { backgroundColor: listing.platform === 'airbnb' ? colors.platformAirbnb : colors.platformBooking }
                ]} />
                <Text style={styles.listingPlatform}>
                  {listing.platform === 'airbnb' ? 'Airbnb' : 'Booking.com'}
                </Text>
              </View>
            </View>
            
            <View style={styles.listingActions}>
              <Switch
                value={listing.active}
                trackColor={{ false: colors.inactive, true: colors.primaryLight }}
                thumbColor={listing.active ? colors.primary : colors.white}
              />
              <ChevronRight size={20} color={colors.textLight} style={styles.chevron} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginVertical: 12,
  },
  addButton: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuItemText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: colors.text,
  },
  aiModeContainer: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
  },
  aiModeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  aiModeOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    position: 'relative',
  },
  aiModeSelected: {
    backgroundColor: colors.primaryLight + '30',
  },
  aiModeSelectedIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.primary,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  aiModeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  aiModeDescription: {
    fontSize: 14,
    color: colors.textLight,
  },
  listingItem: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  listingImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
  listingImagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: colors.primaryLight + '40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listingInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  listingName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  listingAddress: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 6,
  },
  listingPlatformContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  platformIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  listingPlatform: {
    fontSize: 12,
    color: colors.textLight,
  },
  listingActions: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  chevron: {
    marginTop: 8,
  },
});