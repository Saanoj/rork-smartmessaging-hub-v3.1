import React, { useEffect, useRef, useState } from 'react';
import { 
  StyleSheet, 
  View, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator
} from 'react-native';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { Send, Sparkles, ArrowLeft, User } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '@/constants/colors';
import { useConversation } from '@/hooks/use-conversations-store';
import { MessageBubble } from '@/components/MessageBubble';
import { ReservationDetails } from '@/components/ReservationDetails';
import { AIResponseGenerator } from '@/components/AIResponseGenerator';
import { useAIService } from '@/hooks/use-ai-service';
import { Message } from '@/types/message';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { 
    conversation, 
    guest, 
    reservation, 
    messages, 
    isLoadingMessages,
    isSendingMessage,
    markAsRead, 
    sendMessage
  } = useConversation(id || '');
  const { generateResponse } = useAIService();
  
  const [inputText, setInputText] = useState('');
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  
  const flatListRef = useRef<FlatList>(null);
  
  // Debug logging
  console.log('💬 Conversation Screen State:', {
    conversationId: id,
    hasConversation: !!conversation,
    hasGuest: !!guest,
    hasReservation: !!reservation,
    messagesCount: messages.length,
    isLoadingMessages,
    conversation: conversation ? {
      id: conversation.id,
      guestId: conversation.guestId,
      reservationId: conversation.reservationId,
      platform: conversation.platform
    } : null,
    guest: guest ? {
      id: guest.id,
      firstName: guest.firstName,
      lastName: guest.lastName
    } : null
  });
  
  useEffect(() => {
    if (conversation && conversation.unreadCount > 0) {
      markAsRead();
    }
  }, [conversation, markAsRead]);
  
  // Show loading if we don't have basic conversation data
  if (!conversation) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  
  // We can show the conversation even without guest/reservation data
  const displayGuest = guest || {
    id: conversation.guestId,
    firstName: conversation.guestName ? conversation.guestName.split(' ')[0] : 'Guest',
    lastName: conversation.guestName ? conversation.guestName.split(' ').slice(1).join(' ') : '',
    fullName: conversation.guestName || 'Guest',
    email: '',
    language: 'en',
    verificationStatus: {
      email: false,
      phone: false,
      government: false,
      platform: false,
    },
    totalStays: 0,
    averageRating: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  const displayReservation = reservation || {
    id: conversation.reservationId,
    guestId: conversation.guestId,
    listingId: conversation.listingId,
    platform: conversation.platform,
    platformReservationId: conversation.reservationId,
    status: 'confirmed' as const,
    checkIn: new Date().toISOString(),
    checkOut: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    guests: {
      adults: 2,
      children: 0,
      infants: 0,
      pets: 0,
    },
    pricing: {
      totalPrice: 0,
      currency: 'EUR',
      isPaid: false,
      paymentStatus: 'unpaid',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  // Show loading state for messages
  if (isLoadingMessages && messages.length === 0) {
    return (
      <>
        <Stack.Screen 
          options={{
            headerTitle: `${displayGuest.firstName} ${displayGuest.lastName}`,
            headerBackTitle: 'Inbox',
            headerTintColor: colors.primary,
          }} 
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </>
    );
  }
  
  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    
    const messageContent = inputText.trim();
    setInputText(''); // Clear input immediately for better UX
    
    try {
      await sendMessage(messageContent);
      
      // Scroll to bottom after sending
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 300);
      
      // Trigger haptic feedback
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      // Restore the input text if sending failed
      setInputText(messageContent);
      
      // Show error feedback
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    }
  };
  
  const handleAIGenerate = async (options: { language: string, tone: string }) => {
    // Get the last few messages for context
    const lastMessages = messages.slice(-3).map(msg => msg.content).join('\n');
    
    // Generate response
    const response = await generateResponse(options, lastMessages);
    return response;
  };
  
  const handleAcceptAIResponse = (response: string) => {
    setInputText(response);
    setShowAIGenerator(false);
    
    // Focus the input
    setTimeout(() => {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    }, 100);
  };
  
  // Group messages by sender to avoid showing avatar for consecutive messages
  const groupedMessages = messages.reduce((acc: Message[][], message, index) => {
    const lastGroup = acc[acc.length - 1];
    const isFromGuest = message.sender === 'guest';
    
    if (
      lastGroup && 
      lastGroup.length > 0 && 
      (lastGroup[0].sender === 'guest') === isFromGuest
    ) {
      lastGroup.push(message);
    } else {
      acc.push([message]);
    }
    
    return acc;
  }, []);
  
  return (
    <>
      <Stack.Screen 
        options={{
          headerTitle: `${displayGuest.firstName} ${displayGuest.lastName}`,
          headerBackTitle: 'Inbox',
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
          headerRight: () => (
            <TouchableOpacity 
              style={styles.guestDetailsButton}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                router.push({
                  pathname: '/guest-details',
                  params: { conversationId: id }
                });
              }}
            >
              <User size={24} color={colors.primary} />
            </TouchableOpacity>
          ),
        }} 
      />
      
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={groupedMessages}
          keyExtractor={(group, index) => `group-${index}`}
          ListHeaderComponent={
            <ReservationDetails 
              guest={displayGuest} 
              reservation={displayReservation} 
              platform={conversation.platform} 
            />
          }
          renderItem={({ item: group, index }) => (
            <View style={styles.messageGroup}>
              {group.map((message: Message, messageIndex: number) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isLastInGroup={messageIndex === group.length - 1}
                />
              ))}
            </View>
          )}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
          />
          
          <TouchableOpacity
            style={styles.aiButton}
            onPress={() => {
              setShowAIGenerator(true);
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
          >
            <Sparkles size={22} color={colors.primary} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!inputText.trim() || isSendingMessage) && styles.sendButtonDisabled
            ]}
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isSendingMessage}
          >
            {isSendingMessage ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Send size={20} color={colors.white} />
            )}
          </TouchableOpacity>
        </View>
        
        {showAIGenerator && (
          <AIResponseGenerator
            onGenerate={handleAIGenerate}
            onAccept={handleAcceptAIResponse}
            onCancel={() => setShowAIGenerator(false)}
          />
        )}
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    marginLeft: 8,
  },
  guestDetailsButton: {
    marginRight: 8,
  },
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  messageGroup: {
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    fontSize: 16,
  },
  aiButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.primaryLight,
  },
});