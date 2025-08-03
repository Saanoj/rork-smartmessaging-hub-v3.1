import { Conversation, Platform } from '@/types/message';

export const mockConversations: Conversation[] = [
  {
    id: '1',
    platform: 'airbnb',
    guestId: '1',
    reservationId: '1',
    lastMessage: 'Hi, I was wondering if early check-in would be possible?',
    lastMessageTimestamp: '2025-07-25T14:30:00Z',
    unreadCount: 2,
  },
  {
    id: '2',
    platform: 'booking',
    guestId: '2',
    reservationId: '2',
    lastMessage: 'What\'s the best way to get to the property from the airport?',
    lastMessageTimestamp: '2025-07-25T10:15:00Z',
    unreadCount: 0,
  },
  {
    id: '3',
    platform: 'airbnb',
    guestId: '3',
    reservationId: '3',
    lastMessage: 'Thank you for the information! Looking forward to our stay.',
    lastMessageTimestamp: '2025-07-24T18:45:00Z',
    unreadCount: 0,
  },
  {
    id: '4',
    platform: 'booking',
    guestId: '4',
    reservationId: '4',
    lastMessage: 'Is there parking available at the property?',
    lastMessageTimestamp: '2025-07-24T09:20:00Z',
    unreadCount: 1,
  },
  {
    id: '5',
    platform: 'airbnb',
    guestId: '5',
    reservationId: '5',
    lastMessage: 'Do you have recommendations for local restaurants?',
    lastMessageTimestamp: '2025-07-23T16:10:00Z',
    unreadCount: 0,
  },
];