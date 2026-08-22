export interface CityPreset {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  heroImage: string;
  currency: string;
  estimatedDailyBudget: number;
  popularCategories: string[];
  weatherDefault: {
    tempC: number;
    condition: string;
    icon: string;
    rainProbability: number;
    uvIndex: number;
    airQuality: string;
    sunsetTime: string;
    goldenHour: string;
    advice: string;
  };
}

export const POPULAR_CITIES: CityPreset[] = [
  {
    id: 'kathmandu',
    name: 'Kathmandu',
    country: 'Nepal',
    lat: 27.7172,
    lng: 85.324,
    heroImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1000&q=80',
    currency: 'NPR',
    estimatedDailyBudget: 45,
    popularCategories: ['Temples', 'Heritage', 'Himalayan Views', 'Monasteries', 'Street Food'],
    weatherDefault: {
      tempC: 22,
      condition: 'Sunny & Clear',
      icon: 'sun',
      rainProbability: 5,
      uvIndex: 6,
      airQuality: 'Moderate (65 AQI)',
      sunsetTime: "05:48 PM",
      goldenHour: "05:00 PM - 05:45 PM",
      advice: 'Ideal morning light for photography around Boudhanath & Swayambhunath.'
    }
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    lat: 35.6762,
    lng: 139.6503,
    heroImage: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1000&q=80',
    currency: 'JPY',
    estimatedDailyBudget: 120,
    popularCategories: ['Anime', 'Ramen', 'Futuristic', 'Shrines', 'Shopping'],
    weatherDefault: {
      tempC: 18,
      condition: 'Partly Cloudy',
      icon: 'cloud-sun',
      rainProbability: 15,
      uvIndex: 4,
      airQuality: 'Good (28 AQI)',
      sunsetTime: "06:15 PM",
      goldenHour: "05:30 PM - 06:10 PM",
      advice: 'Mild temperatures. Great day for exploring Shibuya and Asakusa on foot.'
    }
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    lat: 48.8566,
    lng: 2.3522,
    heroImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1000&q=80',
    currency: 'EUR',
    estimatedDailyBudget: 150,
    popularCategories: ['Art', 'Eiffel Tower', 'Cafes', 'History', 'Fashion'],
    weatherDefault: {
      tempC: 20,
      condition: 'Clear Sky',
      icon: 'sun',
      rainProbability: 10,
      uvIndex: 5,
      airQuality: 'Good (35 AQI)',
      sunsetTime: "08:30 PM",
      goldenHour: "07:45 PM - 08:25 PM",
      advice: 'Sunset view over Montmartre will be magnificent tonight.'
    }
  },
  {
    id: 'rome',
    name: 'Rome',
    country: 'Italy',
    lat: 41.9028,
    lng: 12.4964,
    heroImage: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1000&q=80',
    currency: 'EUR',
    estimatedDailyBudget: 110,
    popularCategories: ['Colosseum', 'Pasta', 'Ancient Ruins', 'Vatican', 'Gelato'],
    weatherDefault: {
      tempC: 25,
      condition: 'Sunny',
      icon: 'sun',
      rainProbability: 0,
      uvIndex: 7,
      airQuality: 'Good (40 AQI)',
      sunsetTime: "07:40 PM",
      goldenHour: "06:55 PM - 07:35 PM",
      advice: 'Stay hydrated when touring the Roman Forum.'
    }
  },
  {
    id: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    lat: -8.4095,
    lng: 115.1889,
    heroImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1000&q=80',
    currency: 'IDR',
    estimatedDailyBudget: 60,
    popularCategories: ['Beaches', 'Temples', 'Surfing', 'Rice Terraces', 'Waterfalls'],
    weatherDefault: {
      tempC: 29,
      condition: 'Tropical Sunshine',
      icon: 'sun',
      rainProbability: 20,
      uvIndex: 9,
      airQuality: 'Very Good (18 AQI)',
      sunsetTime: "06:12 PM",
      goldenHour: "05:25 PM - 06:10 PM",
      advice: 'High UV index. Apply SPF 50+ sunscreen when visiting Uluwatu.'
    }
  }
];
