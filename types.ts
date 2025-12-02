export enum AppStep {
  CONFIG = 'CONFIG',
  DESIGN = 'DESIGN',
  PERMISSIONS = 'PERMISSIONS',
  BUILD = 'BUILD',
  RESULT = 'RESULT'
}

export interface AppConfig {
  url: string;
  appName: string;
  packageName: string;
  version: string;
  iconUrl: string | null;
  splashUrl: string | null;
  orientation: 'portrait' | 'landscape' | 'sensor';
  // New Viewport settings
  enableZoom: boolean;
  fitToScreen: boolean;
  permissions: {
    camera: boolean;
    microphone: boolean;
    location: boolean;
    storage: boolean;
    internet: boolean;
  };
}

export interface GeneratedCode {
  manifest: string;
  mainActivity: string;
  gradle: string;
}

export interface BuildLog {
  id: string;
  message: string;
  status: 'pending' | 'running' | 'success' | 'error';
}