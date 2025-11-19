export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

export interface GachaResult {
  name: string;
  rarity: 3 | 4 | 5;
  type: 'weapon' | 'character';
}

export enum TerminalMode {
  IDLE = 'IDLE',
  ACTIVE = 'ACTIVE',
  OVERLOAD = 'OVERLOAD'
}