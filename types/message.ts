export type Platform = 'airbnb' | 'booking' | 'vrbo' | 'direct';

export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  nationality?: string;
  language: string;
  profilePictureUrl?: string;
  avatar?: string;
  verificationStatus: {
    email: boolean;
    phone: boolean;
    government: boolean;
    platform: boolean;
  };
  totalStays: number;
  averageRating: number;
  createdAt: string;
  updatedAt: string;
  metadata?: {
    stripeCustomerId?: string;
    recommendations?: string;
    work?: string;
    [key: string]: any;
  };
}

export interface Reservation {
  id: string;
  conversationId?: string;
  guestId: string;
  listingId: string;
  platform: Platform;
  platformReservationId: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  checkIn: string;
  checkOut: string;
  checkInTime?: string;
  checkOutTime?: string;
  guests: {
    adults: number;
    children: number;
    infants: number;
    pets: number;
  };
  pricing: {
    totalPrice: number;
    currency: string;
    isPaid: boolean;
    paymentStatus: string;
  };
  specialRequests?: string;
  hostNote?: string;
  createdAt: string;
  updatedAt: string;
  // Guest data for easier access
  guest?: Guest;
}

export interface Message {
  id: string;
  conversationId: string;
  content: string;
  sender: 'guest' | 'host';
  senderName: string;
  platform: Platform;
  status: 'sent' | 'failed' | 'paused' | 'scheduled';
  sentAt: string;
  createdAt: string;
  updatedAt: string;
  timestamp: string;
  isFromGuest: boolean;
  metadata?: {
    hostawayMessageId?: number;
    reservationId?: number;
    attachments?: string[];
    [key: string]: any;
  };
}

export interface Conversation {
  id: string;
  guestId: string;
  guestName: string;
  listingId: string;
  listingName: string;
  reservationId: string;
  platform: Platform;
  lastMessage: string;
  lastMessageDate: string;
  lastMessageTimestamp: string;
  unreadCount: number;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface AIResponseOptions {
  language: string;
  tone: string;
}

export type ToneOption = {
  id: string;
  label: string;
  description: string;
};

export type LanguageOption = {
  id: string;
  label: string;
  nativeName: string;
};