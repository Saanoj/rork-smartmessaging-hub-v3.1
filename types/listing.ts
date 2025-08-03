export interface Listing {
  id: string;
  name: string;
  platform: 'airbnb' | 'booking' | 'vrbo' | 'direct';
  address: string;
  image?: string;
  active: boolean;
}

export interface Amenity {
  id: string;
  name: string;
  icon: string;
  listingIds: string[];
}

export interface Policy {
  id: string;
  listingId: string;
  checkInTime: string;
  checkOutTime: string;
  houseRules: string[];
  additionalInfo?: string;
}