import { Message } from '@/types/message';

export const mockMessages: Record<string, Message[]> = {
  '1': [
    {
      id: '101',
      platform: 'airbnb',
      guestId: '1',
      reservationId: '1',
      content: 'Hello! I\'m excited about my upcoming stay at your place.',
      timestamp: '2025-07-24T10:30:00Z',
      isFromGuest: true,
      isRead: true,
    },
    {
      id: '102',
      platform: 'airbnb',
      guestId: '1',
      reservationId: '1',
      content: 'Welcome! We\'re looking forward to hosting you. Let me know if you have any questions before your arrival.',
      timestamp: '2025-07-24T11:15:00Z',
      isFromGuest: false,
      isRead: true,
    },
    {
      id: '103',
      platform: 'airbnb',
      guestId: '1',
      reservationId: '1',
      content: 'Hi, I was wondering if early check-in would be possible?',
      timestamp: '2025-07-25T14:30:00Z',
      isFromGuest: true,
      isRead: false,
    },
  ],
  '2': [
    {
      id: '201',
      platform: 'booking',
      guestId: '2',
      reservationId: '2',
      content: 'Hello, I\'ve booked your property for next week.',
      timestamp: '2025-07-25T09:45:00Z',
      isFromGuest: true,
      isRead: true,
    },
    {
      id: '202',
      platform: 'booking',
      guestId: '2',
      reservationId: '2',
      content: 'What\'s the best way to get to the property from the airport?',
      timestamp: '2025-07-25T10:15:00Z',
      isFromGuest: true,
      isRead: true,
    },
  ],
};