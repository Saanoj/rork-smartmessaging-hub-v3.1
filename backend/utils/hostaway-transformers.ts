import { 
  Message, 
  Conversation, 
  Guest, 
  Reservation,
  Platform 
} from '../../types/message';
import { Listing } from '../../types/listing';
import { 
  HostawayMessage, 
  HostawayConversation, 
  HostawayGuest, 
  HostawayReservation,
  HostawayListing
} from '../types/hostaway';
import { nilToUndef, normalizeId } from './normalize';

/**
 * Mappe les IDs de canaux Hostaway vers les noms de plateformes
 */
const CHANNEL_MAPPING: Record<number, Platform> = {
  1: 'airbnb',
  2: 'booking',
  3: 'vrbo',
  4: 'direct',
  // Ajouter d'autres mappings selon vos besoins
};

/**
 * Transforme une conversation Hostaway vers le format interne
 */
export function transformConversation(hostawayConv: HostawayConversation): Conversation {
  // Use the most recent timestamp available from Hostaway conversation data
  const lastMessageDate = hostawayConv.updatedOn || hostawayConv.insertedOn || new Date().toISOString();
  
  // Create a proper timestamp for display - ensure it's a valid ISO string
  let formattedTimestamp: string;
  try {
    const date = new Date(lastMessageDate);
    if (isNaN(date.getTime())) {
      formattedTimestamp = new Date().toISOString();
    } else {
      formattedTimestamp = date.toISOString();
    }
  } catch (error) {
    console.warn('Invalid date in conversation:', lastMessageDate);
    formattedTimestamp = new Date().toISOString();
  }
  
  // Normalize IDs consistently - this is critical for data joining
  const normalizedGuestId = normalizeId(hostawayConv.guestId);
  const normalizedReservationId = normalizeId(hostawayConv.reservationId);
  const normalizedListingId = normalizeId(hostawayConv.listingId);
  
  // Debug logging for first few conversations only
  if (parseInt(normalizeId(hostawayConv.id)) <= 3) {
    console.log('🔄 Transforming conversation:', {
      id: hostawayConv.id,
      guestId: hostawayConv.guestId,
      guestIdNormalized: normalizedGuestId,
      reservationId: hostawayConv.reservationId,
      reservationIdNormalized: normalizedReservationId,
      guestName: hostawayConv.guestName,
      lastMessage: hostawayConv.lastMessage,
      updatedOn: hostawayConv.updatedOn,
      insertedOn: hostawayConv.insertedOn,
      finalTimestamp: formattedTimestamp,
      timestampSource: hostawayConv.updatedOn ? 'updatedOn' : hostawayConv.insertedOn ? 'insertedOn' : 'current'
    });
  }
  
  const result = {
    id: normalizeId(hostawayConv.id),
    guestId: normalizedGuestId,
    guestName: nilToUndef(hostawayConv.guestName) ?? 'Guest',
    listingId: normalizedListingId,
    listingName: hostawayConv.listingName || '',
    reservationId: normalizedReservationId,
    platform: CHANNEL_MAPPING[hostawayConv.channelId] || CHANNEL_MAPPING[hostawayConv.channelName as any] || (hostawayConv.channelName?.toLowerCase() as Platform) || 'direct',
    lastMessage: nilToUndef(hostawayConv.lastMessage) || 'No messages yet',
    lastMessageDate: formattedTimestamp,
    lastMessageTimestamp: formattedTimestamp,
    unreadCount: hostawayConv.unreadCount || 0,
    status: mapConversationStatus(hostawayConv.status),
    createdAt: hostawayConv.insertedOn || new Date().toISOString(),
    updatedAt: hostawayConv.updatedOn || new Date().toISOString(),
  };

  if (parseInt(String(hostawayConv.id)) <= 3) {
    console.log('🔄 TRANSFORMER OUTPUT:', {
      input: {
        id: hostawayConv.id,
        guestId: hostawayConv.guestId,
        guestName: hostawayConv.guestName,
        lastMessage: hostawayConv.lastMessage,
      },
      output: {
        id: result.id,
        guestId: result.guestId,
        guestName: result.guestName,
        lastMessage: result.lastMessage,
      },
      idNormalization: {
        originalGuestId: hostawayConv.guestId,
        normalizedGuestId: result.guestId,
        originalReservationId: hostawayConv.reservationId,
        normalizedReservationId: result.reservationId,
      },
      nilToUndefWorking: {
        guestNameWasNull: hostawayConv.guestName === null,
        guestNameIsUndefined: result.guestName === undefined,
        lastMessageWasNull: hostawayConv.lastMessage === null,
        lastMessageIsUndefined: result.lastMessage === undefined,
      }
    });
  }
  
  return result;
}

/**
 * Transforme un message Hostaway vers le format interne
 */
export function transformMessage(
  hostawayMsg: HostawayMessage, 
  platform: Platform = 'direct'
): Message {
  // Safely convert to string with null checks - ensure consistent ID format
  const safeToString = (value: any): string => {
    if (value === null || value === undefined) {
      return '0';
    }
    // Convert to string and trim any whitespace
    const stringValue = String(value).trim();
    // Ensure we return a valid ID (non-empty string)
    return stringValue || '0';
  };

  const isFromGuest = hostawayMsg.isIncoming;
  const sentAt = hostawayMsg.date || new Date().toISOString();
  
  return {
    id: safeToString(hostawayMsg.id),
    conversationId: safeToString(hostawayMsg.conversationId),
    content: hostawayMsg.body || '',
    sender: isFromGuest ? 'guest' : 'host',
    senderName: hostawayMsg.guestName || hostawayMsg.userName || 'Unknown',
    platform,
    status: hostawayMsg.status || 'sent',
    sentAt,
    createdAt: hostawayMsg.insertedOn || new Date().toISOString(),
    updatedAt: hostawayMsg.updatedOn || new Date().toISOString(),
    timestamp: sentAt,
    isFromGuest,
    metadata: {
      hostawayMessageId: hostawayMsg.id,
      reservationId: hostawayMsg.reservationId,
      attachments: hostawayMsg.attachments || [],
    },
  };
}

/**
 * Transforme un guest Hostaway vers le format interne
 */
export function transformGuest(hostawayGuest: HostawayGuest): Guest {
  const firstName = nilToUndef(hostawayGuest.firstName) || '';
  const lastName = nilToUndef(hostawayGuest.lastName) || '';
  const fullName = `${firstName} ${lastName}`.trim() || 'Guest';

  // Normalize ID consistently - this is critical for data joining
  const normalizedId = normalizeId(hostawayGuest.id);

  const result = {
    id: normalizedId,
    firstName,
    lastName,
    fullName,
    email: nilToUndef(hostawayGuest.email) || '',
    phone: nilToUndef(hostawayGuest.phone) || '',
    nationality: nilToUndef(hostawayGuest.nationality) || '',
    language: nilToUndef(hostawayGuest.preferredLanguage) || 'en',
    profilePictureUrl: nilToUndef(hostawayGuest.picture),
    avatar: nilToUndef(hostawayGuest.picture),
    verificationStatus: {
      email: hostawayGuest.isGuestVerifiedByEmail || false,
      phone: hostawayGuest.isGuestVerifiedByPhone || false,
      government: hostawayGuest.isGuestVerifiedByGovernmentId || false,
      platform: hostawayGuest.isGuestIdentityVerified || false,
    },
    totalStays: hostawayGuest.guestTrips || 0,
    averageRating: hostawayGuest.averageRating || 0,
    createdAt: hostawayGuest.created || new Date().toISOString(),
    updatedAt: hostawayGuest.updated || new Date().toISOString(),
    metadata: {
      stripeCustomerId: nilToUndef(hostawayGuest.stripeGuestId),
      recommendations: nilToUndef(hostawayGuest.guestRecommendations),
      work: nilToUndef(hostawayGuest.guestWork),
    },
  };

  console.log('🔄 TRANSFORMING GUEST:', {
    input: {
      id: hostawayGuest.id,
      idType: typeof hostawayGuest.id,
      firstName: hostawayGuest.firstName,
      lastName: hostawayGuest.lastName,
    },
    output: {
      id: result.id,
      idType: typeof result.id,
      fullName: result.fullName,
    },
    idNormalization: {
      originalId: hostawayGuest.id,
      normalizedId: result.id,
      originalType: typeof hostawayGuest.id,
      normalizedType: typeof result.id,
    }
  });

  return result;
}

/**
 * Transforme une réservation Hostaway vers le format interne
 */
export function transformReservation(hostawayRes: HostawayReservation): Reservation {
  // Safely convert to string with null checks - ensure consistent ID format
  const safeToString = (value: any): string => {
    if (value === null || value === undefined) {
      return '0';
    }
    // Convert to string and trim any whitespace
    const stringValue = String(value).trim();
    // Ensure we return a valid ID (non-empty string)
    return stringValue || '0';
  };

  // Normalize IDs consistently - this is critical for data joining
  const normalizedId = normalizeId(hostawayRes.id);
  const normalizedGuestId = normalizeId(hostawayRes.guestId);
  const normalizedListingId = normalizeId(hostawayRes.listingId);
  const normalizedConversationId = hostawayRes.conversationId ? normalizeId(hostawayRes.conversationId) : undefined;

  // Extract guest data from reservation
  const guest: Guest | undefined = hostawayRes.guestFirstName || hostawayRes.guestLastName ? {
    id: normalizedGuestId,
    firstName: nilToUndef(hostawayRes.guestFirstName) || '',
    lastName: nilToUndef(hostawayRes.guestLastName) || '',
    fullName: `${nilToUndef(hostawayRes.guestFirstName) || ''} ${nilToUndef(hostawayRes.guestLastName) || ''}`.trim() || 'Guest',
    email: nilToUndef(hostawayRes.guestEmail) || '',
    phone: nilToUndef(hostawayRes.guestPhone) || '',
    nationality: nilToUndef(hostawayRes.guestCountry) || '',
    language: 'en', // Default language
    profilePictureUrl: nilToUndef(hostawayRes.guestPicture),
    avatar: nilToUndef(hostawayRes.guestPicture),
    verificationStatus: {
      email: false, // Not available in reservation data
      phone: false,
      government: false,
      platform: false,
    },
    totalStays: 0, // Not available in reservation data
    averageRating: 0, // Not available in reservation data
    createdAt: hostawayRes.insertedOn || new Date().toISOString(),
    updatedAt: hostawayRes.updatedOn || new Date().toISOString(),
    metadata: {
      externalAccountId: nilToUndef(hostawayRes.guestExternalAccountId),
      city: nilToUndef(hostawayRes.guestCity),
      country: nilToUndef(hostawayRes.guestCountry),
    },
  } : undefined;

  const result = {
    id: normalizedId,
    conversationId: normalizedConversationId,
    guestId: normalizedGuestId,
    listingId: normalizedListingId,
    platform: CHANNEL_MAPPING[hostawayRes.channelId] || 'direct',
    platformReservationId: hostawayRes.channelReservationId || normalizedId,
    status: mapReservationStatus(hostawayRes.status),
    checkIn: hostawayRes.arrivalDate,
    checkOut: hostawayRes.departureDate,
    checkInTime: hostawayRes.checkInTime,
    checkOutTime: hostawayRes.checkOutTime,
    guests: {
      adults: hostawayRes.numberOfGuests || 0,
      children: hostawayRes.numberOfChildren || 0,
      infants: hostawayRes.numberOfInfants || 0,
      pets: hostawayRes.numberOfPets || 0,
    },
    pricing: {
      totalPrice: parseFloat(hostawayRes.totalPrice || '0'),
      currency: hostawayRes.currency || 'EUR',
      isPaid: hostawayRes.isPaid || false,
      paymentStatus: hostawayRes.financeStatus || 'unpaid',
    },
    specialRequests: hostawayRes.guestNote || undefined,
    hostNote: hostawayRes.hostNote || undefined,
    createdAt: hostawayRes.insertedOn || new Date().toISOString(),
    updatedAt: hostawayRes.updatedOn || new Date().toISOString(),
    // Add guest data to reservation for easier access
    guest,
  };

  console.log('🔄 TRANSFORMING RESERVATION:', {
    input: {
      id: hostawayRes.id,
      guestId: hostawayRes.guestId,
      conversationId: hostawayRes.conversationId,
      guestFirstName: hostawayRes.guestFirstName,
      guestLastName: hostawayRes.guestLastName,
    },
    output: {
      id: result.id,
      guestId: result.guestId,
      conversationId: result.conversationId,
      hasGuest: !!result.guest,
    },
    idNormalization: {
      originalId: hostawayRes.id,
      normalizedId: result.id,
      originalGuestId: hostawayRes.guestId,
      normalizedGuestId: result.guestId,
      originalConversationId: hostawayRes.conversationId,
      normalizedConversationId: result.conversationId,
    }
  });

  return result;
}

/**
 * Mappe les statuts de conversation Hostaway vers le format interne
 */
function mapConversationStatus(hostawayStatus?: string): Conversation['status'] {
  const statusMap: Record<string, Conversation['status']> = {
    'active': 'active',
    'closed': 'archived',
    'archived': 'archived',
    'inactive': 'archived',
  };

  return statusMap[hostawayStatus || ''] || 'active';
}

/**
 * Mappe les statuts de réservation Hostaway vers le format interne
 */
function mapReservationStatus(hostawayStatus: string): Reservation['status'] {
  const statusMap: Record<string, Reservation['status']> = {
    'new': 'confirmed',
    'modified': 'confirmed',
    'cancelled': 'cancelled',
    'cancelledByGuest': 'cancelled',
    'cancelledByHost': 'cancelled',
    'declined': 'cancelled',
    'expired': 'cancelled',
    'inquiry': 'pending',
    'awaitingPayment': 'pending',
    'pendingApproval': 'pending',
  };

  return statusMap[hostawayStatus] || 'pending';
}

/**
 * Transforme un listing Hostaway vers le format interne
 */
export function transformListing(hostawayListing: HostawayListing): Listing {
  // Determine platform based on common patterns or default to 'direct'
  const platform: 'airbnb' | 'booking' = 'airbnb'; // You might want to determine this from other data
  
  return {
    id: hostawayListing.id.toString(),
    name: hostawayListing.name || hostawayListing.nickname || 'Unnamed Property',
    platform,
    address: `${hostawayListing.address}, ${hostawayListing.city}, ${hostawayListing.country}`,
    image: hostawayListing.picture,
    active: hostawayListing.isActive,
  };
}

/**
 * Transforme les données de webhook pour les messages
 */
export function transformWebhookMessage(webhookData: any): Message {
  const { data } = webhookData;
  const isFromGuest = data.message?.isIncoming;
  const sentAt = data.message?.date || new Date().toISOString();
  
  return {
    id: data.messageId?.toString() || '',
    conversationId: data.conversationId?.toString() || '',
    content: data.message?.body || '',
    sender: isFromGuest ? 'guest' : 'host',
    senderName: data.guest?.name || 'Unknown',
    platform: CHANNEL_MAPPING[data.channelId] || 'direct',
    status: data.message?.status || 'sent',
    sentAt,
    createdAt: data.message?.insertedOn || new Date().toISOString(),
    updatedAt: data.message?.updatedOn || new Date().toISOString(),
    timestamp: sentAt, // Add timestamp property
    isFromGuest, // Add isFromGuest property
    metadata: {
      hostawayMessageId: data.messageId,
      reservationId: data.reservationId,
      listingId: data.listingId,
      guestId: data.guestId,
    },
  };
}