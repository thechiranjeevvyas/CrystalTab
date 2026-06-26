// Mock Chrome Extension API for local browser development fallback
const isChromeExtension = typeof window !== 'undefined' && 
  window.chrome !== undefined && 
  window.chrome.storage !== undefined;

if (!isChromeExtension) {
  console.log('[ChromeMock] Injection initialized. Extension APIs are running in mock fallback mode.');


  const storageMock = {
    get: (
      keys: string | string[] | Record<string, any> | null,
      callback?: (items: Record<string, any>) => void
    ): Promise<Record<string, any>> | void => {
      const result: Record<string, any> = {};
      
      const fetchKey = (key: string) => {
        const val = localStorage.getItem(`chrome_mock_${key}`);
        result[key] = val ? JSON.parse(val) : undefined;
      };

      if (typeof keys === 'string') {
        fetchKey(keys);
      } else if (Array.isArray(keys)) {
        keys.forEach(fetchKey);
      } else if (keys && typeof keys === 'object') {
        Object.keys(keys).forEach((key) => {
          const val = localStorage.getItem(`chrome_mock_${key}`);
          result[key] = val ? JSON.parse(val) : keys[key];
        });
      } else {
        // Get all mock items
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('chrome_mock_')) {
            const cleanKey = key.replace('chrome_mock_', '');
            const val = localStorage.getItem(key);
            if (val) result[cleanKey] = JSON.parse(val);
          }
        }
      }

      if (callback) {
        callback(result);
      }
      return Promise.resolve(result);
    },

    set: (
      items: Record<string, any>,
      callback?: () => void
    ): Promise<void> | void => {
      Object.entries(items).forEach(([key, val]) => {
        localStorage.setItem(`chrome_mock_${key}`, JSON.stringify(val));
      });
      if (callback) {
        callback();
      }
      return Promise.resolve();
    },
    
    remove: (
      keys: string | string[],
      callback?: () => void
    ): Promise<void> | void => {
      const deleteKey = (key: string) => {
        localStorage.removeItem(`chrome_mock_${key}`);
      };
      if (typeof keys === 'string') {
        deleteKey(keys);
      } else if (Array.isArray(keys)) {
        keys.forEach(deleteKey);
      }
      if (callback) {
        callback();
      }
      return Promise.resolve();
    },

    clear: (callback?: () => void): Promise<void> | void => {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith('chrome_mock_')) {
          localStorage.removeItem(key);
        }
      }
      if (callback) {
        callback();
      }
      return Promise.resolve();
    }
  };

  const topSitesMock = {
    get: (callback: (sites: { title: string; url: string }[]) => void): void => {
      const mockSites = [
        { title: 'Google', url: 'https://www.google.com' },
        { title: 'YouTube', url: 'https://www.youtube.com' },
        { title: 'GitHub', url: 'https://www.github.com' },
        { title: 'Gmail', url: 'https://mail.google.com' },
        { title: 'ChatGPT', url: 'https://chatgpt.com' },
        { title: 'Claude', url: 'https://claude.ai' },
        { title: 'Gemini', url: 'https://gemini.google.com' },
        { title: 'Spotify', url: 'https://open.spotify.com' },
      ];
      callback(mockSites);
    }
  };

  // Inject mocks onto window object
  (window as any).chrome = {
    ...(window as any).chrome,
    storage: {
      local: storageMock,
      sync: storageMock, // Fallback
      onChanged: {
        addListener: () => {},
        removeListener: () => {},
        hasListener: () => false
      }
    },
    topSites: topSitesMock
  };
}

export const isDev = !isChromeExtension;
