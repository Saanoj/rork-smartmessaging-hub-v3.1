import { Listing } from '@/types/listing';

export const mockListings: Listing[] = [
  {
    id: '1',
    name: 'Cozy Downtown Apartment',
    platform: 'airbnb',
    address: '123 Main St, New York, NY',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    active: true,
  },
  {
    id: '2',
    name: 'Beachfront Villa',
    platform: 'booking',
    address: '456 Ocean Dr, Miami, FL',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    active: true,
  },
  {
    id: '3',
    name: 'Mountain Cabin',
    platform: 'airbnb',
    address: '789 Pine Rd, Aspen, CO',
    image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    active: true,
  },
];