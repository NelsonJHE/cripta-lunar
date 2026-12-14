/** Tipos mínimos de Google Identity Services (lo único que usa la app). */
interface GisTokenResponse { access_token?: string; expires_in?: number; error?: string; error_description?: string }
interface GisTokenClient { requestAccessToken(opts?: { prompt?: string }): void }

interface Window {
  google?: {
    accounts: {
      oauth2: {
        initTokenClient(c: {
          client_id: string;
          scope: string;
          callback: (r: GisTokenResponse) => void;
          error_callback?: (e: { type: string; message?: string }) => void;
        }): GisTokenClient;
      };
      id: {
        initialize(c: { client_id: string; callback: (r: { credential: string }) => void; auto_select?: boolean }): void;
        renderButton(el: HTMLElement, o: Record<string, unknown>): void;
        disableAutoSelect(): void;
      };
    };
  };
}
