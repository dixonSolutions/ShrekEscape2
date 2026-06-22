// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
  namespace App {}

  interface Window {
    YaGames?: {
      init: () => Promise<unknown>;
    };
    createUnityInstance?: (
      canvas: HTMLCanvasElement,
      config: UnityConfig,
      onProgress?: (progress: number) => void
    ) => Promise<UnityInstance>;
  }

  interface UnityConfig {
    dataUrl: string;
    frameworkUrl: string;
    codeUrl: string;
    streamingAssetsUrl: string;
    companyName: string;
    productName: string;
    productVersion: string;
  }

  interface UnityInstance {
    Quit: () => Promise<void>;
    SendMessage: (objectName: string, methodName: string, value?: string) => void;
  }
}

export {};
