
export enum CategoryType {
  SIGHTSEEING = 'Sightseeing',
  FOOD = 'Food',
  TRANSPORT = 'Transport',
  STAY = 'Accommodation',
  ACTIVITY = 'Activity',
  OTHER = 'Other'
}

export interface Member {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface Event {
  id: string;
  title: string;
  startTime: string; // HH:mm
  endTime?: string;
  location: string;
  category: CategoryType;
  date: string; // YYYY-MM-DD
  notes?: string;
  photos?: string[];
}

export interface Booking {
  id: string;
  type: 'FLIGHT' | 'HOTEL' | 'CAR' | 'TICKET';
  title: string;
  referenceCode: string; // Booking ID
  details: any; // Flexible for different types
  files?: string[];
  isLocked?: boolean;
}

export interface Expense {
  id: string;
  amount: number;
  currency: string;
  category: CategoryType;
  payerId: string;
  description: string;
  date: string;
}

export interface JournalEntry {
  id: string;
  content: string;
  authorId: string;
  date: string; // ISO
  imageUrls: string[];
}

export interface PlanningItem {
  id: string;
  text: string;
  isCompleted: boolean;
  assigneeId?: string;
  type: 'TODO' | 'SHOPPING' | 'PACKING';
}

export interface WeatherForecast {
  condition: 'Sunny' | 'Cloudy' | 'Rainy' | 'Snowy';
  tempHigh: number;
  tempLow: number;
  precipitationChance: number;
  sunrise?: string;
  sunset?: string;
  windSpeed?: number;
}

export type Tab = 'schedule' | 'bookings' | 'expense' | 'journal' | 'planning' | 'members';