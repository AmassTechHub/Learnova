export type StudyMode = "guided" | "practice" | "hybrid";

export interface Course {
  id: string;
  title: string;
  slides: number;
  lastStudied: string;
}

export interface SearchHit {
  page: number;
  preview: string;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}
