import { Event, Booking, Expense, JournalEntry, PlanningItem, Member, CategoryType, WeatherForecast } from '../types';

// Default Mock Data (Initial State)
const DEFAULT_MEMBERS: Member[] = [
  { id: '1', name: '愛麗絲', avatarUrl: 'https://picsum.photos/200?random=1' },
  { id: '2', name: '傑克', avatarUrl: 'https://picsum.photos/200?random=2' },
  { id: '3', name: '查理', avatarUrl: 'https://picsum.photos/200?random=3' },
];

const DEFAULT_EVENTS: Event[] = [
  { id: '1', title: '抵達 & 飯店 Check-in', startTime: '10:00', location: '成田機場 / 上野', category: CategoryType.TRANSPORT, date: '2023-11-15', notes: '記得領取 JR Pass, 第二航廈' },
  { id: '2', title: '午餐: 拉麵一條街', startTime: '13:00', location: '東京車站', category: CategoryType.FOOD, date: '2023-11-15' },
  { id: '3', title: '參拜淺草寺', startTime: '15:30', location: '淺草雷門', category: CategoryType.SIGHTSEEING, date: '2023-11-15' },
  { id: '4', title: 'TeamLabs Planets 展覽', startTime: '10:00', location: '豐洲', category: CategoryType.ACTIVITY, date: '2023-11-16' },
];

const DEFAULT_BOOKINGS: Booking[] = [
  { id: '1', type: 'FLIGHT', title: '飛往東京', referenceCode: 'JL-721', details: { from: 'TPE', to: 'NRT', depart: '08:00', arrive: '12:00', seat: '42A' }, isLocked: false },
  { id: '2', type: 'HOTEL', title: '美滿如家飯店 上野', referenceCode: 'BK-99281', details: { checkIn: '2023-11-15', checkOut: '2023-11-20', address: '東京都台東區上野', price: 150000 }, isLocked: true },
];

const DEFAULT_EXPENSES: Expense[] = [
  { id: '1', amount: 5000, currency: 'JPY', category: CategoryType.TRANSPORT, payerId: '1', description: 'Skyliner 車票', date: '2023-11-15' },
  { id: '2', amount: 3500, currency: 'JPY', category: CategoryType.FOOD, payerId: '2', description: '拉麵午餐', date: '2023-11-15' },
];

const DEFAULT_JOURNAL: JournalEntry[] = [
  { id: '1', content: '終於抵達東京了！天氣超級好，雖然有點冷，但空氣很清新。機場的飯糰意外地好吃！', authorId: '1', date: '2023-11-15T14:00:00Z', imageUrls: ['https://picsum.photos/400/300?random=10'] },
];

const DEFAULT_PLANNING: PlanningItem[] = [
  { id: '1', text: '購買網卡 /漫遊', isCompleted: true, type: 'TODO' },
  { id: '2', text: '帶行動電源', isCompleted: false, type: 'PACKING' },
  { id: '3', text: '買抹茶口味 KitKat', isCompleted: false, type: 'SHOPPING' },
];

// Storage Keys
const STORAGE_KEYS = {
  MEMBERS: 'tabi_members_v1',
  EVENTS: 'tabi_events_v1',
  BOOKINGS: 'tabi_bookings_v1',
  EXPENSES: 'tabi_expenses_v1',
  JOURNAL: 'tabi_journal_v1',
  PLANNING: 'tabi_planning_v1'
};

// Helper to load data
const loadData = <T>(key: string, defaultData: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultData;
  } catch (e) {
    console.error(`Error loading ${key}`, e);
    return defaultData;
  }
};

// Helper to save data
const saveData = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving ${key}`, e);
  }
};

// Initialize State
let members = loadData(STORAGE_KEYS.MEMBERS, DEFAULT_MEMBERS);
let events = loadData(STORAGE_KEYS.EVENTS, DEFAULT_EVENTS);
let bookings = loadData(STORAGE_KEYS.BOOKINGS, DEFAULT_BOOKINGS);
let expenses = loadData(STORAGE_KEYS.EXPENSES, DEFAULT_EXPENSES);
let journal = loadData(STORAGE_KEYS.JOURNAL, DEFAULT_JOURNAL);
let planning = loadData(STORAGE_KEYS.PLANNING, DEFAULT_PLANNING);

export const dataService = {
  getMembers: async () => members,
  getEvents: async () => events,
  getBookings: async () => bookings,
  getExpenses: async () => expenses,
  getJournal: async () => journal,
  getPlanning: async () => planning,
  
  // Weather Service using Open-Meteo API (No persistence needed for API data)
  getWeather: async (date: string): Promise<WeatherForecast> => {
    try {
      const lat = 35.6895;
      const long = 139.6917;
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,windspeed_10m_max&timezone=Asia%2FTokyo`
      );
      
      if (!response.ok) throw new Error("API Error");

      const data = await response.json();
      const index = data.daily.time.findIndex((t: string) => t === date);
      
      if (index === -1) throw new Error('Date not in forecast range');

      const code = data.daily.weathercode[index];
      let condition: WeatherForecast['condition'] = 'Sunny';
      if (code <= 1) condition = 'Sunny';
      else if (code <= 3) condition = 'Cloudy';
      else if (code >= 51 && code <= 67) condition = 'Rainy';
      else if (code >= 80 && code <= 82) condition = 'Rainy';
      else if (code >= 71) condition = 'Snowy';
      else condition = 'Cloudy';

      return {
        condition,
        tempHigh: Math.round(data.daily.temperature_2m_max[index]),
        tempLow: Math.round(data.daily.temperature_2m_min[index]),
        precipitationChance: data.daily.precipitation_probability_max[index],
        sunrise: data.daily.sunrise[index].split('T')[1],
        sunset: data.daily.sunset[index].split('T')[1],
        windSpeed: data.daily.windspeed_10m_max[index]
      };

    } catch (e) {
      console.warn("Weather API fetch failed, falling back to mock.", e);
      const hash = date.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const conditions: WeatherForecast['condition'][] = ['Sunny', 'Cloudy', 'Rainy', 'Sunny'];
      const condition = conditions[hash % conditions.length];
      
      return {
        condition,
        tempHigh: 15 + (hash % 8),
        tempLow: 8 + (hash % 5),
        precipitationChance: condition === 'Rainy' ? 60 + (hash % 40) : (hash % 20),
        sunrise: '06:15',
        sunset: '16:45',
        windSpeed: 10 + (hash % 10)
      };
    }
  },

  // Mutations with Persistence
  addEvent: async (event: Event) => { 
    events = [...events, event];
    saveData(STORAGE_KEYS.EVENTS, events);
    return event; 
  },
  updateEvent: async (updatedEvent: Event) => {
    events = events.map(e => e.id === updatedEvent.id ? updatedEvent : e);
    saveData(STORAGE_KEYS.EVENTS, events);
    return updatedEvent;
  },
  deleteEvent: async (id: string) => {
    events = events.filter(e => e.id !== id);
    saveData(STORAGE_KEYS.EVENTS, events);
  },
  addBooking: async (booking: Booking) => { 
    bookings = [...bookings, booking];
    saveData(STORAGE_KEYS.BOOKINGS, bookings);
    return booking; 
  },
  addExpense: async (expense: Expense) => { 
    expenses = [...expenses, expense];
    saveData(STORAGE_KEYS.EXPENSES, expenses);
    return expense; 
  },
  addJournal: async (entry: JournalEntry) => { 
    journal = [entry, ...journal];
    saveData(STORAGE_KEYS.JOURNAL, journal);
    return entry; 
  },
  addPlanningItem: async (item: PlanningItem) => { 
    planning = [...planning, item];
    saveData(STORAGE_KEYS.PLANNING, planning);
    return item; 
  },
  togglePlanningItem: async (id: string) => {
    planning = planning.map(i => i.id === id ? { ...i, isCompleted: !i.isCompleted } : i);
    saveData(STORAGE_KEYS.PLANNING, planning);
    return planning.find(i => i.id === id);
  },
  addMember: async (member: Member) => { 
    members = [...members, member];
    saveData(STORAGE_KEYS.MEMBERS, members);
    return member; 
  }
};