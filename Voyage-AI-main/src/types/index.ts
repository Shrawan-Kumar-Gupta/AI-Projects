export type FoodPreference = 'Veg' | 'Non-Veg' | 'Vegan' | 'Halal' | 'Gluten-Free' | 'Any';

export type TravelStyle =
  | 'Adventure'
  | 'Photography'
  | 'Historical'
  | 'Nature'
  | 'Spiritual'
  | 'Romantic'
  | 'Nightlife'
  | 'Shopping'
  | 'Food Tour'
  | 'Luxury'
  | 'Backpacking'
  | 'Culture';

export type TransportMode =
  | 'Walking'
  | 'Bicycle'
  | 'Bus'
  | 'Metro'
  | 'Taxi'
  | 'Rental Bike'
  | 'Rental Car';

export type GroupType = 'Solo' | 'Couple' | 'Family' | 'Friends';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  age: number;
  nationality: string;
  languages: string[];
  preferredCurrency: string;
  foodPreference: FoodPreference;
  dietaryRestrictions: string[];
  budgetTier: 'Backpacker' | 'Budget' | 'Moderate' | 'Luxury';
  travelStyle: TravelStyle[];
  groupType: GroupType;
  hasChildren: boolean;
  hasSeniors: boolean;
  hasDisabled: boolean;
  hasPet: boolean;
  preferredTransport: TransportMode[];
  maxWalkingKm: number;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  passportNumber?: string;
  isLoggedIn: boolean;
}

export type CategoryType = 'hotel' | 'food' | 'attraction' | 'transport' | 'relax' | 'nightlife' | 'shopping';

export interface TripItem {
  id: string;
  time: string;
  endTime: string;
  title: string;
  category: CategoryType;
  lat: number;
  lng: number;
  locationName: string;
  description: string;
  spend: number;
  travelTimeMin: number;
  distanceKm: number;
  fare: number;
  crowdLevel: 'Low' | 'Medium' | 'High';
  photoSpot: string;
  bestTimeForPhoto: string;
  nearbyFoods: string[];
  recommendedStay: string;
  transportType: 'Walking' | 'Taxi' | 'Metro' | 'Bus' | 'Car' | 'Bicycle' | 'None';
  rating: number;
  openingHours: string;
  entryFee: string;
  safetyRating: number;
  image: string;
  completed?: boolean;
}

export interface DayWeather {
  tempC: number;
  condition: string;
  icon: string;
  rainProbability: number;
  uvIndex: number;
  airQuality: string;
  sunsetTime: string;
  goldenHour: string;
  advice: string;
}

export interface DayItinerary {
  dayNumber: number;
  date: string;
  title: string;
  summary: string;
  items: TripItem[];
  totalCost: number;
  weather: DayWeather;
}

export interface PackingItem {
  id: string;
  name: string;
  checked: boolean;
  essential: boolean;
}

export interface PackingCategory {
  name: string;
  items: PackingItem[];
}

export interface Expense {
  id: string;
  title: string;
  category: 'Hotel' | 'Transport' | 'Food' | 'Tickets' | 'Shopping' | 'Emergency' | 'Misc';
  amount: number;
  currency: string;
  date: string;
  notes: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  location: string;
  mood: '🤩 Overjoyed' | '😊 Peaceful' | '🏃 Energetic' | '😌 Relaxed' | '😴 Tired';
  photos: string[];
  audioNote?: boolean;
}

export interface MapPoi {
  id: string;
  name: string;
  type: 'attraction' | 'hotel' | 'cafe' | 'hospital' | 'police' | 'toilet' | 'atm' | 'fuel';
  lat: number;
  lng: number;
  distanceKm: number;
  address: string;
  rating?: number;
  phone?: string;
}

export interface TripPlan {
  id: string;
  title: string;
  destination: string;
  centerLat: number;
  centerLng: number;
  startDate: string;
  endDate: string;
  totalDays: number;
  totalBudget: number;
  spentAmount: number;
  currency: string;
  travelGroup: GroupType;
  travelStyle: TravelStyle[];
  days: DayItinerary[];
  routeOptimized: boolean;
  emergencyNumbers: {
    police: string;
    hospital: string;
    embassy: string;
    pharmacy: string;
  };
  packingList: PackingCategory[];
  expenses: Expense[];
  journal: JournalEntry[];
  nearbyPois: MapPoi[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  suggestedAction?: {
    type: 'REPLAN' | 'ADD_STOP' | 'REDUCE_BUDGET';
    payload?: any;
  };
}
