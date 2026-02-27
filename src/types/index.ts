export interface TestResult {
  id: string;
  timestamp: number;
  testSize: number;
  ping: number;
  jitter: number;
  downloadSpeed: number;
  uploadSpeed: number;
  downloadPeak: number;
  uploadPeak: number;
}

export interface SpeedDataPoint {
  time: number;
  speed: number;
  progress: number;
  rawSpeed?: number;
}

export interface PingDataPoint {
  time: number;
  latency: number;
}

export type TestPhase = 'idle' | 'ping' | 'warmup' | 'download' | 'upload' | 'complete';

export type Theme = 'dark' | 'light';

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

export interface ThreadResult {
  loadedBytes: number;
  elapsed: number;
  speeds: number[];
}

export interface SpeedStats {
  average: number;
  peak: number;
  current: number;
}
