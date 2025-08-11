declare module 'redux-persist-cookie-storage' {
  import { Storage } from 'redux-persist';

  export class CookieStorage implements Storage {
    constructor(cookies: any, config?: any);
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: any): Promise<void>;
    removeItem(key: string): Promise<void>;
  }
}
