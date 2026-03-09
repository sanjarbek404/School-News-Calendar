export type Role = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  name: string;
  role: Role;
}

export type EventType = 'exam' | 'holiday' | 'meeting' | 'activity';

export interface SchoolEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  type: EventType;
  createdBy: string;
}
