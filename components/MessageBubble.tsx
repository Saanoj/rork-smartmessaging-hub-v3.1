import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { format } from 'date-fns';
import { colors } from '@/constants/colors';
import { Message } from '@/types/message';

interface MessageBubbleProps {
  message: Message;
  isLastInGroup: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, 
  isLastInGroup 
}) => {
  const isFromGuest = message.isFromGuest;
  const isAIGenerated = message.aiGenerated;
  
  return (
    <View 
      style={[
        styles.container,
        isFromGuest ? styles.guestContainer : styles.hostContainer,
      ]}
      testID="message-bubble"
    >
      <View 
        style={[
          styles.bubble,
          isFromGuest ? styles.guestBubble : styles.hostBubble,
          isAIGenerated && styles.aiBubble,
        ]}
      >
        <Text style={styles.messageText}>{message.content}</Text>
      </View>
      
      {isLastInGroup && (
        <View style={[
          styles.timeContainer,
          isFromGuest ? styles.guestTimeContainer : styles.hostTimeContainer
        ]}>
          {isAIGenerated && (
            <Text style={styles.aiTag}>AI Generated</Text>
          )}
          <Text style={styles.timeText}>
            {format(new Date(message.timestamp), 'HH:mm')}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 2,
    maxWidth: '80%',
  },
  guestContainer: {
    alignSelf: 'flex-start',
  },
  hostContainer: {
    alignSelf: 'flex-end',
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  guestBubble: {
    backgroundColor: colors.card,
    borderBottomLeftRadius: 4,
  },
  hostBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: colors.primaryLight,
  },
  messageText: {
    fontSize: 15,
    color: colors.text,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  guestTimeContainer: {
    justifyContent: 'flex-start',
  },
  hostTimeContainer: {
    justifyContent: 'flex-end',
  },
  timeText: {
    fontSize: 12,
    color: colors.textLight,
  },
  aiTag: {
    fontSize: 10,
    color: colors.primary,
    marginRight: 6,
    fontWeight: '500',
  },
});