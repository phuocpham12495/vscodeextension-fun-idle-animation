/**
 * AI State Types - Định nghĩa các trạng thái và sự kiện của AI Agent
 * 
 * Các trạng thái này được sử dụng bởi AIStateMonitor để emit events
 * và AnimationManager để chọn animation phù hợp.
 */

/** Các trạng thái chính của AI Agent */
export enum AIState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  THINKING = 'THINKING',
  REFACTORING = 'REFACTORING',
  DEBUGGING = 'DEBUGGING',
  COMPLETED = 'COMPLETED',
}

/** Các loại sự kiện AI State */
export type AIStateEventType =
  | 'IDLE'
  | 'GENERATING_START'
  | 'GENERATING_END'
  | 'THINKING_START'
  | 'THINKING_END'
  | 'REFACTORING_START'
  | 'REFACTORING_END'
  | 'DEBUGGING_START'
  | 'DEBUGGING_END'
  | 'COMPLETED'
  | 'SLOW_RESPONSE'
  | 'FAST_RESPONSE'
  | 'USER_CLICK'
  | 'USER_DRAG';

/** Sự kiện AI State */
export interface AIStateEvent {
  type: AIStateEventType;
  timestamp: number;
  payload?: {
    duration?: number;
    x?: number;
    y?: number;
    tokensUsed?: number;
    [key: string]: unknown;
  };
}

/** Dữ liệu metrics của AI */
export interface AIDataPoint {
  timestamp: number;
  responseTime: number; // milliseconds
  tokensUsed?: number;
  state: AIState;
}

/** Cấu hình Animation Pack */
export interface AnimationPack {
  id: string;
  name: string;
  author: string;
  version: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    glow: string;
  };
  assets: {
    [key: string]: string | string[];
  };
  sounds?: {
    [key: string]: string;
  };
  progressMessages?: string[];
}

/** Cài đặt người dùng */
export interface UserSettings {
  enabled: boolean;
  currentThemeId: string;
  soundEnabled: boolean;
  soundVolume: number;
  petEnabled: boolean;
  miniScenesEnabled: boolean;
  progressBarEnabled: boolean;
  aiVisualizationEnabled: boolean;
  metricsEnabled: boolean;
}

/** Message giao tiếp Extension ↔ Webview */
export interface WebviewMessage {
  command: string;
  data?: unknown;
}

/** Message từ Extension → Webview */
export interface ExtensionToWebviewMessage extends WebviewMessage {
  command:
    | 'setState'
    | 'setTheme'
    | 'setSettings'
    | 'showMetrics'
    | 'showProgress'
    | 'playSound';
}

/** Message từ Webview → Extension */
export interface WebviewToExtensionMessage extends WebviewMessage {
  command:
    | 'userClick'
    | 'userDrag'
    | 'ready'
    | 'requestState'
    | 'soundToggle';
}
