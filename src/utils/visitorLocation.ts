const SESSION_STORAGE_KEY = 'elon_visitor_location_cache_v1';

let memoryCachedLocation: string | null = null;
let inFlightLookup: Promise<string> | null = null;

const getBrowserTimezoneAndLocale = (): string => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const lang = typeof navigator !== 'undefined' ? navigator.language : '';
    if (tz && lang) return `${tz} (${lang})`;
    if (tz) return tz;
    if (lang) return lang;
  } catch {
    // Ignore Intl errors in restricted environments
  }
  return 'Region Unknown';
};

export const getCachedVisitorLocation = (): string | null => {
  if (memoryCachedLocation) return memoryCachedLocation;
  try {
    const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (saved) {
      memoryCachedLocation = saved;
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
};

const saveCachedLocation = (locationLine: string): void => {
  memoryCachedLocation = locationLine;
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, locationLine);
  } catch {
    // Ignore storage access errors
  }
};

export const resolveVisitorLocationString = (): Promise<string> => {
  if (inFlightLookup) {
    return inFlightLookup;
  }

  inFlightLookup = new Promise<string>((resolve) => {
    const tzInfo = getBrowserTimezoneAndLocale();

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      const cached = getCachedVisitorLocation();
      const fallback = cached || `Location: Geolocation unsupported · ${tzInfo}`;
      resolve(fallback);
      inFlightLookup = null;
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        const accuracy = Math.round(position.coords.accuracy);
        const formatted = `Location: Lat ${lat}, Lng ${lng} (±${accuracy}m) · ${tzInfo}`;
        saveCachedLocation(formatted);
        resolve(formatted);
        inFlightLookup = null;
      },
      (error) => {
        const cached = getCachedVisitorLocation();
        if (cached && cached.includes('Lat ')) {
          resolve(cached);
          inFlightLookup = null;
          return;
        }
        const reason =
          error.code === error.PERMISSION_DENIED
            ? 'Permission denied'
            : error.code === error.TIMEOUT
            ? 'Timed out'
            : 'Unavailable';
        const fallback = `Location: ${reason} · ${tzInfo}`;
        resolve(fallback);
        inFlightLookup = null;
      },
      {
        enableHighAccuracy: true,
        timeout: 3500,
        maximumAge: 120000,
      }
    );
  });

  return inFlightLookup;
};

export const appendVisitorLocation = (messageBody: string, locationLine: string): string => {
  const trimmedBody = messageBody.trimEnd();
  if (!locationLine.trim()) return trimmedBody;
  if (trimmedBody.includes('\nLocation: ') || trimmedBody.startsWith('Location: ')) {
    return trimmedBody;
  }
  return `${trimmedBody}\n\n${locationLine}`;
};
