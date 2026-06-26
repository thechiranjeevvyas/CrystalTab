import { useState, useEffect, useCallback } from 'react';

/**
 * A custom hook to sync React state with Chrome Extension local storage.
 * Falls back to local storage inside standard developer browser environments.
 * Listens to storage change events to enable instant reactive sync across widgets.
 */
export function useChromeStorage<T>(
  key: string,
  initialValue: T
): [T, (val: T | ((prev: T) => T)) => void, boolean] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load data from storage on mount
  useEffect(() => {
    let active = true;

    const loadData = () => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(key, (result: any) => {
          if (active) {
            if (result && result[key] !== undefined) {
              setStoredValue(result[key] as T);
            } else {
              chrome.storage.local.set({ [key]: initialValue });
            }
            setIsLoading(false);
          }
        });
      } else {
        const localVal = localStorage.getItem(`chrome_mock_${key}`);
        if (localVal !== null && active) {
          try {
            setStoredValue(JSON.parse(localVal));
          } catch {
            setStoredValue(initialValue);
          }
        } else if (active) {
          localStorage.setItem(`chrome_mock_${key}`, JSON.stringify(initialValue));
          setStoredValue(initialValue);
        }
        setIsLoading(false);
      }
    };

    loadData();

    // Listen to changes in Chrome Storage (for extensions)
    const handleChromeStorageChange = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      if (areaName === 'local' && changes[key] && active) {
        setStoredValue(changes[key].newValue as T);
      }
    };

    // Listen to changes via custom event (for local browser fallback mock)
    const handleMockStorageChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.key === key && active) {
        setStoredValue(customEvent.detail.newValue as T);
      }
    };

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.onChanged.addListener(handleChromeStorageChange);
    }
    
    window.addEventListener('mock_storage_changed', handleMockStorageChange);

    return () => {
      active = false;
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.onChanged.removeListener(handleChromeStorageChange);
      }
      window.removeEventListener('mock_storage_changed', handleMockStorageChange);
    };
  }, [key, initialValue]);

  // Update value callback
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const newValue = value instanceof Function ? value(prev) : value;
        
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
          // This will trigger onChanged listener automatically in Chrome
          chrome.storage.local.set({ [key]: newValue });
        } else {
          localStorage.setItem(`chrome_mock_${key}`, JSON.stringify(newValue));
          // Dispatch custom event to notify other instances of this hook in dev mode
          window.dispatchEvent(
            new CustomEvent('mock_storage_changed', {
              detail: { key, newValue },
            })
          );
        }
        
        return newValue;
      });
    },
    [key]
  );

  return [storedValue, setValue, isLoading];
}
export default useChromeStorage;
