import React, { useState, useEffect, useMemo } from 'react';
import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import { Conversation, Guest, Message, Reservation } from '@/types/message';
import { trpc } from '@/lib/trpc';

// Extended conversation type with joined data
type ConversationWithJoins = Conversation & {
  guest?: Guest;
  reservation?: Reservation;
};

export const [ConversationsProvider, useConversations] = createContextHook(() => {
  const [messages, setMessages] = useState<Record<string, Message[]>>({});

  // Fetch raw data from Hostaway - keep these as raw server payloads
  const conversationsQuery = trpc.hostaway.conversations.list.useQuery({
    limit: 50,
    offset: 0,
  }, {
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: (failureCount, error) => {
      console.log(`🔄 Conversations query retry ${failureCount}:`, error);
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // NOTE: According to Hostaway API docs, there's no separate /guests endpoint
  // Guest data comes from reservation objects and conversation objects
  // We'll extract guest data from reservations instead
  const reservationsQuery = trpc.hostaway.reservations.list.useQuery({
    limit: 100, // Get more reservations to have better guest coverage
    offset: 0,
  }, {
    enabled: !!conversationsQuery.data?.conversations?.length,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      console.log(`🔄 Reservations query retry ${failureCount}:`, error);
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  console.log('📊 REACT QUERY DATA STATUS:', {
    conversations: {
      isLoading: conversationsQuery.isLoading,
      isError: conversationsQuery.isError,
      error: conversationsQuery.error,
      dataExists: !!conversationsQuery.data,
      conversationsCount: conversationsQuery.data?.conversations?.length || 0,
      firstConversation: conversationsQuery.data?.conversations?.[0],
    },
    reservations: {
      isLoading: reservationsQuery.isLoading,
      isError: reservationsQuery.isError,
      error: reservationsQuery.error,
      dataExists: !!reservationsQuery.data,
      reservationsCount: reservationsQuery.data?.reservations?.length || 0,
    }
  });

  // Raw data from queries
  const rawConversations = conversationsQuery.data?.conversations || [];
  const rawReservations = reservationsQuery.data?.reservations || [];

  console.log('🔍 RAW QUERY DATA:', {
    conversations: {
      data: conversationsQuery.data,
      firstConversation: conversationsQuery.data?.conversations?.[0],
      conversationGuestIds: conversationsQuery.data?.conversations?.slice(0, 5).map(c => ({
        id: c.id,
        guestId: c.guestId,
        guestIdType: typeof c.guestId,
        guestIdString: String(c.guestId),
        guestIdRaw: JSON.stringify(c.guestId),
      }))
    },
    reservations: {
      data: reservationsQuery.data,
      reservationsCount: reservationsQuery.data?.reservations?.length || 0,
      firstReservation: reservationsQuery.data?.reservations?.[0],
    }
  });

  console.log('🚦 QUERY ENABLE STATUS:', {
    conversationsData: !!conversationsQuery.data,
    conversationsLength: conversationsQuery.data?.conversations?.length,
    reservationsEnabled: !!conversationsQuery.data?.conversations?.length,
    reservationsCount: reservationsQuery.data?.reservations?.length,
  });

  // Create lookup maps using useMemo to prevent re-computation
  const guestMap = useMemo(() => {
    const map = new Map<string, Guest>();
    rawReservations.forEach(reservation => {
      // Extract guest data from reservation
      const guest = reservation.guest;
      if (guest) {
        const normalizedId = guest.id.toString().trim();
        console.log(`📌 Adding guest to map: key="${normalizedId}", guest="${guest.fullName}"`);
        if (normalizedId && normalizedId !== '0') {
          map.set(normalizedId, guest);
          // Also add without leading zeros for better matching
          const withoutZeros = normalizedId.replace(/^0+/, '') || '0';
          if (withoutZeros !== normalizedId && withoutZeros !== '0') {
            map.set(withoutZeros, guest);
          }
          // Add with leading zeros for different ID formats
          const withLeadingZeros = normalizedId.padStart(3, '0');
          if (withLeadingZeros !== normalizedId) {
            map.set(withLeadingZeros, guest);
          }
        }
      }
    });
    
    console.log('🗺️ GUEST MAP CREATED:', {
      size: map.size,
      keys: Array.from(map.keys()),
      hasKey14: map.has('14'),
      hasKey14AsNumber: map.has('14'),
      getKey14: map.get('14'),
    });
    
    console.log('🔑 GUEST MAP DETAILS:', {
      totalGuests: map.size,
      firstFiveKeys: Array.from(map.keys()).slice(0, 5),
      keysAsStrings: Array.from(map.keys()).slice(0, 5).map(k => ({
        key: k,
        type: typeof k,
        stringValue: String(k),
        length: String(k).length
      }))
    });
    
    return map;
  }, [rawReservations]);

  const reservationMap = useMemo(() => {
    const map = new Map<string, Reservation>();
    rawReservations.forEach(reservation => {
      const normalizedId = reservation.id.toString().trim();
      if (normalizedId && normalizedId !== '0') {
        map.set(normalizedId, reservation);
        // Also add without leading zeros for better matching
        const withoutZeros = normalizedId.replace(/^0+/, '') || '0';
        if (withoutZeros !== normalizedId && withoutZeros !== '0') {
          map.set(withoutZeros, reservation);
        }
        // Add with leading zeros for different ID formats
        const withLeadingZeros = normalizedId.padStart(3, '0');
        if (withLeadingZeros !== normalizedId) {
          map.set(withLeadingZeros, reservation);
        }
      }
    });
    return map;
  }, [rawReservations]);

  // Join data using useMemo - this is the key fix for infinite loops
  const conversations: ConversationWithJoins[] = useMemo(() => {
    const joinedConversations = rawConversations.map((c, index) => {
      // Try multiple lookup strategies to find the guest
      let guest = guestMap.get(c.guestId);
      if (!guest && c.guestId) {
        // Try string conversion
        guest = guestMap.get(String(c.guestId));
      }
      if (!guest && c.guestId) {
        // Try trimmed string
        guest = guestMap.get(String(c.guestId).trim());
      }
      if (!guest && c.guestId) {
        // Try normalized ID (remove leading zeros)
        const normalizedId = String(c.guestId).trim().replace(/^0+/, '') || '0';
        guest = guestMap.get(normalizedId);
      }
      if (!guest && c.guestId) {
        // Try with leading zeros
        const withZeros = String(c.guestId).trim().padStart(3, '0');
        guest = guestMap.get(withZeros);
      }
      
      // Try multiple lookup strategies to find the reservation
      let reservation = c.reservationId ? reservationMap.get(c.reservationId) : undefined;
      if (!reservation && c.reservationId) {
        // Try string conversion
        reservation = reservationMap.get(String(c.reservationId));
      }
      if (!reservation && c.reservationId) {
        // Try trimmed string
        reservation = reservationMap.get(String(c.reservationId).trim());
      }
      if (!reservation && c.reservationId) {
        // Try normalized ID (remove leading zeros)
        const normalizedId = String(c.reservationId).trim().replace(/^0+/, '') || '0';
        reservation = reservationMap.get(normalizedId);
      }
      if (!reservation && c.reservationId) {
        // Try with leading zeros
        const withZeros = String(c.reservationId).trim().padStart(3, '0');
        reservation = reservationMap.get(withZeros);
      }
      
      if (index < 3) {
        const normalizedGuestId = c.guestId?.toString().trim();
        console.log(`🔗 JOINING CONVERSATION ${index}:`, {
          conversation: {
            id: c.id,
            guestId: c.guestId,
            guestIdRaw: JSON.stringify(c.guestId),
            guestIdNormalized: normalizedGuestId,
            guestName: c.guestName,
            lastMessage: c.lastMessage,
          },
          lookupAttempts: {
            originalGuestId: c.guestId,
            originalType: typeof c.guestId,
            normalizedId: normalizedGuestId,
            directLookup: guestMap.has(c.guestId),
            stringLookup: guestMap.has(String(c.guestId)),
            normalizedLookup: normalizedGuestId ? guestMap.has(normalizedGuestId) : false,
            trimmedLookup: guestMap.has(String(c.guestId).trim()),
            withZerosLookup: guestMap.has(String(c.guestId).trim().padStart(3, '0')),
            availableKeys: Array.from(guestMap.keys()).slice(0, 10),
            keyComparison: Array.from(guestMap.keys()).slice(0, 5).map(key => ({
              mapKey: key,
              mapKeyType: typeof key,
              conversationKey: String(c.guestId),
              conversationKeyType: typeof c.guestId,
              exactMatch: key === String(c.guestId),
              trimmedMatch: key === String(c.guestId).trim(),
              normalizedMatch: key === String(c.guestId).trim().replace(/^0+/, '') || '0',
              withZerosMatch: key === String(c.guestId).trim().padStart(3, '0'),
            })),
          },
          foundGuest: {
            exists: !!guest,
            fullName: guest?.fullName,
            id: guest?.id,
          },
          foundReservation: {
            exists: !!reservation,
            id: reservation?.id,
            checkIn: reservation?.checkIn,
          },
          finalGuestName: guest?.fullName ?? c.guestName ?? 'Guest',
        });
      }
      
      return {
        ...c,
        guest,
        reservation,
        // Override guestName with actual guest data if available
        guestName: guest?.fullName ?? c.guestName ?? 'Guest',
      };
    });
    
    // Sort by last message timestamp (most recent first)
    return joinedConversations.sort((a, b) => {
      const dateA = new Date(a.lastMessageTimestamp || a.lastMessageDate || a.updatedAt);
      const dateB = new Date(b.lastMessageTimestamp || b.lastMessageDate || b.updatedAt);
      return dateB.getTime() - dateA.getTime();
    });
  }, [rawConversations, guestMap, reservationMap]);

  // Debug logging when data changes
  useEffect(() => {
    if (rawConversations.length > 0) {
      console.log('✅ Data loaded:', {
        conversations: rawConversations.length,
        reservations: rawReservations.length,
        joinedConversations: conversations.length
      });
      
      // Log first few conversations with join results
      const debugData = conversations.slice(0, 3).map(c => ({
        id: c.id,
        originalGuestName: rawConversations.find(rc => rc.id === c.id)?.guestName,
        joinedGuestName: c.guestName,
        hasGuest: !!c.guest,
        hasReservation: !!c.reservation,
        lastMessage: c.lastMessage
      }));
      console.log('🔗 Join results:', debugData);
    }
  }, [rawConversations.length, rawReservations.length, conversations.length]);

  // Mark conversation as read - this only affects local messages state
  const markConversationAsRead = (conversationId: string) => {
    setMessages(prev => {
      const conversationMessages = prev[conversationId] || [];
      const updatedMessages = conversationMessages.map(msg => ({
        ...msg,
        isRead: true
      }));
      
      return {
        ...prev,
        [conversationId]: updatedMessages
      };
    });
  };

  // Add a new message to a conversation - this only affects local messages state
  const addMessage = (conversationId: string, message: Message) => {
    setMessages(prev => {
      const conversationMessages = prev[conversationId] || [];
      return {
        ...prev,
        [conversationId]: [...conversationMessages, message]
      };
    });
  };

  return {
    conversations,
    // Legacy compatibility - convert maps back to objects
    guests: Object.fromEntries(guestMap),
    reservations: Object.fromEntries(reservationMap),
    messages,
    isLoading: conversationsQuery.isLoading || reservationsQuery.isLoading,
    isInitialized: !conversationsQuery.isLoading && !reservationsQuery.isLoading && conversations.length > 0,
    hasError: conversationsQuery.error || reservationsQuery.error,
    errors: {
      conversations: conversationsQuery.error,
      reservations: reservationsQuery.error,
    },
    markConversationAsRead,
    addMessage,
    refetch: async () => {
      console.log('🔄 Refetching all data...');
      try {
        const results = await Promise.allSettled([
          conversationsQuery.refetch(),
          reservationsQuery.refetch()
        ]);
        
        const failures = results.filter(result => result.status === 'rejected');
        if (failures.length > 0) {
          console.warn('⚠️ Some refetch operations failed:', failures);
        }
        
        return results;
      } catch (error) {
        console.error('❌ Error during refetch:', error);
        throw error;
      }
    },
  };
});

// Utility hook to get guest data for a conversation - now simplified since data is pre-joined
export const useGuestForConversation = (conversation: ConversationWithJoins) => {
  return React.useMemo(() => {
    return conversation.guest || null;
  }, [conversation.guest]);
};

// Hook to get a specific conversation with related data
export const useConversation = (conversationId: string) => {
  const { 
    conversations, 
    messages, 
    markConversationAsRead,
    addMessage 
  } = useConversations();
  
  // Parse ID once and validate
  const parsedId = React.useMemo(() => {
    const id = conversationId ? parseInt(conversationId) : 1; // Use 1 as fallback instead of 0
    return !isNaN(id) && id > 0 ? id : 1;
  }, [conversationId]);
  
  const isValidId = conversationId && parseInt(conversationId) > 0;
  
  // Always call hooks with consistent parameters - NEVER conditionally
  const messagesQuery = trpc.hostaway.conversations.messages.useQuery(
    {
      conversationId: parsedId,
      limit: 50,
      offset: 0,
    },
    {
      enabled: !!isValidId, // Only enable when we have a valid ID
      retry: false,
    }
  );

  const sendMessageMutation = trpc.hostaway.conversations.sendMessage.useMutation({
    onSuccess: () => {
      if (isValidId) {
        messagesQuery.refetch();
      }
    },
  });
  
  // Memoize derived data to prevent unnecessary re-renders - now simplified since data is pre-joined
  const derivedData = React.useMemo(() => {
    const conversation = conversations.find(c => c.id === conversationId) || null;
    const conversationMessages = messagesQuery.data?.messages || messages[conversationId] || [];
    
    return {
      conversation,
      guest: conversation?.guest || null,
      reservation: conversation?.reservation || null,
      messages: conversationMessages,
    };
  }, [conversations, messages, conversationId, messagesQuery.data]);
  
  const sendMessage = React.useCallback(async (messageContent: string) => {
    if (!isValidId) {
      throw new Error('Invalid conversation ID');
    }
    
    return sendMessageMutation.mutateAsync({
      conversationId: parsedId,
      message: messageContent,
    });
  }, [isValidId, parsedId, sendMessageMutation]);
  
  const markAsRead = React.useCallback(() => {
    if (conversationId) {
      markConversationAsRead(conversationId);
    }
  }, [conversationId, markConversationAsRead]);
  
  const addMessageToConversation = React.useCallback((message: Message) => {
    if (conversationId) {
      addMessage(conversationId, message);
    }
  }, [conversationId, addMessage]);
  
  return {
    ...derivedData,
    isLoadingMessages: messagesQuery.isLoading,
    isSendingMessage: sendMessageMutation.isPending,
    markAsRead,
    addMessage: addMessageToConversation,
    sendMessage,
    refetchMessages: messagesQuery.refetch,
  };
};