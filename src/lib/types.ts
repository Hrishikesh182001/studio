export interface User {
  id: string;
  name: string;
  email: string;
}

export type LoginCredentials = {
  email: string;
  password?: string;
};

export type SignUpCredentials = {
  email: string;
  password?: string;
  name?: string;
};

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: number;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}
