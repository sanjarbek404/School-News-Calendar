import { SchoolEvent, User, Role } from '../types';

const USERS_KEY = 'school_users';
const EVENTS_KEY = 'school_events';
const CURRENT_USER_KEY = 'school_current_user';

// Default holidays for Uzbekistan
const DEFAULT_HOLIDAYS: SchoolEvent[] = [
  {
    id: 'holiday-new-year',
    title: 'Yangi Yil Bayrami',
    description: 'Yangi yil munosabati bilan dam olish kuni',
    date: `${new Date().getFullYear()}-01-01`,
    time: '00:00',
    type: 'holiday',
    createdBy: 'system',
  },
  {
    id: 'holiday-womens-day',
    title: 'Xalqaro Xotin-qizlar Kuni',
    description: '8-mart bayrami',
    date: `${new Date().getFullYear()}-03-08`,
    time: '00:00',
    type: 'holiday',
    createdBy: 'system',
  },
  {
    id: 'holiday-navruz',
    title: "Navro'z Bayrami",
    description: "Navro'z umumxalq bayrami",
    date: `${new Date().getFullYear()}-03-21`,
    time: '00:00',
    type: 'holiday',
    createdBy: 'system',
  },
  {
    id: 'holiday-memory-day',
    title: 'Xotira va Qadrlash Kuni',
    description: '9-may Xotira va qadrlash kuni',
    date: `${new Date().getFullYear()}-05-09`,
    time: '00:00',
    type: 'holiday',
    createdBy: 'system',
  },
  {
    id: 'holiday-independence',
    title: 'Mustaqillik Kuni',
    description: "O'zbekiston Respublikasi Mustaqillik kuni",
    date: `${new Date().getFullYear()}-09-01`,
    time: '00:00',
    type: 'holiday',
    createdBy: 'system',
  },
  {
    id: 'holiday-teachers-day',
    title: "O'qituvchilar va Murabbiylar Kuni",
    description: '1-oktyabr bayrami',
    date: `${new Date().getFullYear()}-10-01`,
    time: '00:00',
    type: 'holiday',
    createdBy: 'system',
  },
  {
    id: 'holiday-constitution',
    title: 'Konstitutsiya Kuni',
    description: "O'zbekiston Respublikasi Konstitutsiyasi qabul qilingan kun",
    date: `${new Date().getFullYear()}-12-08`,
    time: '00:00',
    type: 'holiday',
    createdBy: 'system',
  },
];

// Initialize default admin if no users exist
export const initStorage = () => {
  const users = getUsers();
  if (users.length === 0) {
    const defaultAdmin: User = {
      id: 'admin-1',
      username: 'admin',
      passwordHash: 'admin123', // Simple plain text for demo
      name: "Maktab Ma'muriyati",
      role: 'admin',
    };
    saveUsers([defaultAdmin]);
  }

  const events = getEvents();
  if (events.length === 0) {
    saveEvents(DEFAULT_HOLIDAYS);
  }
};

export const getUsers = (): User[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getEvents = (): SchoolEvent[] => {
  const data = localStorage.getItem(EVENTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveEvents = (events: SchoolEvent[]) => {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
};

export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
};

export const setCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};
