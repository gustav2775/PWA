interface LaunchQueue {
  setConsumer(callback: (params: LaunchParams) => void | Promise<void>): void;
}

declare global {
  interface Window {
    launchQueue: LaunchQueue;
  }
}

export interface LaunchParams {
  files: FileSystemFileHandle[];
  targetURL?: string;
}
