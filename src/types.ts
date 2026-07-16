export interface DocumentItem {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  isBuiltIn: boolean;
  readingTime?: number; // precalculated or calculated on the fly
}

export interface TocItem {
  id: string;
  text: string;
  level: number; // 1 for h1, 2 for h2, 3 for h3
}

export type ThemeMode = 'light' | 'dark' | 'system';
