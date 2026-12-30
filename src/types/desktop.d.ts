export interface VyraDesktopInitResult {
  ok: boolean;
  canceled: boolean;
  dir?: string;
  written?: string[];
  skipped?: string[];
  error?: string;
}

export interface VyraDesktopSaveResult {
  ok: boolean;
  canceled: boolean;
  path?: string;
}

export interface VyraDesktopOpenResult {
  ok: boolean;
  canceled: boolean;
  path?: string;
  content?: string;
}

export interface VyraDesktopBridge {
  isDesktop: boolean;
  platform: string;
  appVersion: string;
  initWorkspaceNative: (
    configJson: string,
    projectName: string,
  ) => Promise<VyraDesktopInitResult>;
  saveFileNative: (
    defaultFilename: string,
    content: string,
  ) => Promise<VyraDesktopSaveResult>;
  openConfigNative: () => Promise<VyraDesktopOpenResult>;
  revealPath: (targetPath: string) => Promise<{ ok: boolean }>;
}

declare global {
  interface Window {
    vyraDesktop?: VyraDesktopBridge;
  }
}

export {};
