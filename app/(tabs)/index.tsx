import React, { useCallback } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator, RefreshControl, Text } from 'react-native';
import { useConversations } from '@/hooks/use-conversations-store';
import { ConversationItem } from '@/components/ConversationItem';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { colors } from '@/constants/colors';
import { Conversation, Guest, Reservation } from '@/types/message';

// Data validation helpers
const validateConversation = (conversation: any): conversation is Conversation => {
  return (
    conversation &&
    typeof conversation.id === 'string' &&
    typeof conversation.guestId !== 'undefined' &&
    typeof conversation.reservationId !== 'undefined'
  );
};



// Extended conversation type with joined data
type ConversationWithJoins = Conversation & {
  guest?: Guest;
  reservation?: Reservation;
};

// Wrapper component - now simplified since data is pre-joined
interface ConversationItemWrapperProps {
  conversation: ConversationWithJoins;
}

const ConversationItemWrapper: React.FC<ConversationItemWrapperProps> = ({
  conversation,
}) => {
  return (
    <ConversationItem
      conversation={conversation}
      guest={conversation.guest}
      reservation={conversation.reservation}
    />
  );
};

export default function InboxScreen() {
  const { conversations, isLoading, hasError, errors, refetch } = useConversations();
  
  // Validate and filter data - now simplified since data is pre-joined
  const validConversations = React.useMemo(() => {
    return conversations.filter(validateConversation);
  }, [conversations]);
  
  console.log('🎨 UI RENDERING DATA:', {
    conversationsCount: conversations.length,
    isLoading,
    hasError,
    firstThreeConversations: conversations.slice(0, 3).map(c => ({
      id: c.id,
      guestName: c.guestName,
      lastMessage: c.lastMessage,
      hasGuest: !!(c as any).guest,
      guestFullName: (c as any).guest?.fullName,
    }))
  });
  
  const handleRefresh = useCallback(() => {
    console.log('🔄 Manual refresh triggered');
    refetch();
  }, [refetch]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  
  if (hasError && validConversations.length === 0) {
    return (
      <ErrorBoundary>
        <EmptyState
          title="Unable to Load Messages"
          message={`Failed to connect to the server. ${errors.conversations?.message || 'Please check your connection and try again.'}`}
        />
      </ErrorBoundary>
    );
  }

  if (validConversations.length === 0) {
    return (
      <EmptyState
        title="No Messages Yet"
        message="When guests message you, their conversations will appear here."
      />
    );
  }

  return (
    <View style={styles.container} testID="inbox-screen">
      <FlatList
        data={validConversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          return (
            <ErrorBoundary
              fallback={({ error, retry }) => (
                <View style={styles.errorItem}>
                  <Text style={styles.errorText}>Failed to load conversation</Text>
                  <Text style={styles.errorSubtext}>{error?.message}</Text>
                </View>
              )}
            >
              <ConversationItemWrapper
                conversation={item as ConversationWithJoins}
              />
            </ErrorBoundary>
          );
        }}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    </View>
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
  listContent: {
    flexGrow: 1,
  },
  errorItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  errorText: {
    fontSize: 14,
    color: colors.secondary,
    fontWeight: '500',
  },
  errorSubtext: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 4,
  },
});