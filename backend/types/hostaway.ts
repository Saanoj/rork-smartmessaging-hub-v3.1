// Types de base pour l'API Hostaway

export interface HostawayApiResponse<T> {
  status: 'success' | 'fail';
  result: T;
  message?: string;
  limit?: number;
  offset?: number;
  count?: number;
  page?: number;
  totalPages?: number;
}

export interface HostawayConversation {
  id: number;
  guestId: number;
  guestName: string;
  listingId: number;
  listingName: string;
  reservationId: number;
  channelId: number;
  channelName: string;
  lastMessage: string;
  unreadCount: number;
  status: string;
  insertedOn: string;
  updatedOn: string;
}

export interface HostawayMessage {
  id: number;
  conversationId: number;
  reservationId: number;
  body: string;
  status: 'sent' | 'failed' | 'paused' | 'scheduled';
  isIncoming: boolean;
  date: string;
  insertedOn: string;
  updatedOn: string;
  guestName?: string;
  userName?: string;
  attachments?: string[];
}

export interface HostawayReservation {
  id: number;
  listingId: number;
  channelId: number;
  channelReservationId: string;
  conversationId?: number;
  guestId: number;
  arrivalDate: string;
  departureDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  numberOfGuests: number;
  numberOfChildren?: number;
  numberOfInfants?: number;
  numberOfPets?: number;
  totalPrice: string;
  currency: string;
  status: string;
  financeStatus: string;
  isPaid: boolean;
  guestNote?: string;
  hostNote?: string;
  insertedOn: string;
  updatedOn: string;
  customFieldValues?: any[];
  reservationFees?: any[];
  reservationUnit?: any[];
  // Guest data embedded in reservation
  guestFirstName?: string;
  guestLastName?: string;
  guestEmail?: string;
  guestPhone?: string;
  guestPicture?: string;
  guestCity?: string;
  guestCountry?: string;
  guestExternalAccountId?: string;
}

export interface HostawayGuest {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  picture?: string;
  nationality?: string;
  preferredLanguage?: string;
  isGuestIdentityVerified?: boolean;
  isGuestVerifiedByEmail?: boolean;
  isGuestVerifiedByPhone?: boolean;
  isGuestVerifiedByGovernmentId?: boolean;
  stripeGuestId?: string;
  guestRecommendations?: string;
  guestTrips?: number;
  guestWork?: string;
  averageRating?: number;
  created: string;
  updated: string;
}

export interface HostawayListing {
  id: number;
  name: string;
  nickname?: string;
  picture?: string;
  address: string;
  city: string;
  country: string;
  countryCode: string;
  timezone: string;
  currency: string;
  accommodates: number;
  bedrooms: number;
  bathrooms: number;
  beds: number;
  propertyType: string;
  roomType: string;
  isActive: boolean;
  isInstantBookable: boolean;
  minimumStay: number;
  maximumStay: number;
  checkInTime: string;
  checkOutTime: string;
  basePrice: string;
  weeklyDiscount?: number;
  monthlyDiscount?: number;
  cleaningFee?: string;
  securityDeposit?: string;
  extraGuestFee?: string;
  description?: string;
  houseRules?: string;
  neighborhoodOverview?: string;
  transitInfo?: string;
  spaceDescription?: string;
  guestAccess?: string;
  interactionWithGuests?: string;
  otherThingsToNote?: string;
  amenities?: string[];
  created: string;
  updated: string;
}

export interface HostawayWebhook {
  id?: number;
  url: string;
  event: string;
  isActive: boolean;
  login?: string;
  password?: string;
  recipientEmail?: string;
}