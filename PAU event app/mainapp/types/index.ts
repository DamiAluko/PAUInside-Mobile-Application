
export interface User {
  id: string;
  email: string;
  schoolId: string;
  name: string;
  department: string;
  level: string;
  bio?: string;
  interests: string[];
  profileImage?: string;
}

export interface Event {
  id: string;
  name: string;
  description: string;
  organizerId: string;
  organizerName: string;
  date: string;
  time: string;
  location: string;
  category: EventCategory;
  tags: string[];
  coverImage: string;
  price: number;
  isFree: boolean;
  totalSeats: number;
  remainingSeats: number;
  refreshments?: string;
  createdAt: string;
  trending?: boolean;
}

export type EventCategory = 
  | 'Academic'
  | 'Cultural'
  | 'Entertainment'
  | 'Sports'
  | 'Tech'
  | 'Party'
  | 'Workshop'
  | 'Conference';

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  registeredAt: string;
  qrCode: string;
  attended: boolean;
  feedback?: string;
  rating?: number;
}

export interface Organizer {
  id: string;
  name: string;
  email: string;
  department: string;
  eventsCreated: string[];
}
