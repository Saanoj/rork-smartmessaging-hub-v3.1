import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Platform } from '@/types/message';
import { colors } from '@/constants/colors';

interface PlatformBadgeProps {
  platform: Platform;
  size?: 'small' | 'medium' | 'large';
}

export const PlatformBadge: React.FC<PlatformBadgeProps> = ({ 
  platform, 
  size = 'medium' 
}) => {
  const getPlatformColor = (platform: Platform) => {
    switch (platform) {
      case 'airbnb':
        return colors.platformAirbnb;
      case 'booking':
        return colors.platformBooking;
      case 'vrbo':
        return colors.platformVrbo;
      case 'direct':
        return colors.platformDirect;
      default:
        return colors.platformBooking;
    }
  };
  
  const getPlatformLabel = (platform: Platform) => {
    switch (platform) {
      case 'airbnb':
        return 'Airbnb';
      case 'booking':
        return 'Booking';
      case 'vrbo':
        return 'Vrbo';
      case 'direct':
        return 'Direct';
      default:
        return platform;
    }
  };
  
  const badgeColor = getPlatformColor(platform);
  
  const sizeStyles = {
    small: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      fontSize: 10,
    },
    medium: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      fontSize: 12,
    },
    large: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      fontSize: 14,
    },
  };
  
  return (
    <View 
      style={[
        styles.badge, 
        { backgroundColor: badgeColor },
        { 
          paddingHorizontal: sizeStyles[size].paddingHorizontal,
          paddingVertical: sizeStyles[size].paddingVertical,
          borderRadius: sizeStyles[size].borderRadius,
        }
      ]}
      testID="platform-badge"
    >
      <Text style={[styles.text, { fontSize: sizeStyles[size].fontSize }]}>
        {getPlatformLabel(platform)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
  text: {
    color: colors.white,
    fontWeight: '600',
  },
});