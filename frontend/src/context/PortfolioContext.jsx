import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { io } from 'socket.io-client';
import api, { API_BASE_URL } from '../services/api';

const CACHE_STORAGE_KEY = 'portfolio_data_cache';

const DEFAULT_DATA = {
  profile: null,
  projects: [],
  timeline: [],
  skills: [],
};

const SECTION_ENDPOINTS = {
  profile: '/api/profile',
  projects: '/api/projects',
  timeline: '/api/timeline',
  skills: '/api/skills',
};

const readCachedPortfolio = () => {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    return {
      profile: parsed.profile ?? null,
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : [],
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
    };
  } catch {
    return null;
  }
};

const writeCachedPortfolio = (payload) => {
  try {
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

const fetchSectionData = async (section) => {
  const endpoint = SECTION_ENDPOINTS[section];
  try {
    const response = await api.get(endpoint);
    return response.data;
  } catch (err) {
    // Profile is a singleton that returns 404 before initial setup
    if (section === 'profile' && err?.response?.status === 404) {
      return null;
    }
    throw err;
  }
};

const fetchAllSections = async (fallbackData) => {
  const sections = Object.keys(SECTION_ENDPOINTS);
  const results = await Promise.allSettled(
    sections.map((key) => fetchSectionData(key))
  );

  const nextData = { ...fallbackData };
  let firstError = null;
  let anySuccess = false;

  results.forEach((result, index) => {
    const key = sections[index];
    if (result.status === 'fulfilled') {
      nextData[key] = result.value;
      anySuccess = true;
    } else if (!firstError) {
      firstError = result.reason;
    }
  });

  return { nextData, firstError, anySuccess };
};

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [state, setState] = useState(() => {
    const cached = readCachedPortfolio();
    return {
      data: cached || DEFAULT_DATA,
      loading: cached === null,
      error: null,
    };
  });

  const dataRef = useRef(state.data);
  useEffect(() => {
    dataRef.current = state.data;
  }, [state.data]);

  const refreshSection = useCallback(async (section) => {
    if (!SECTION_ENDPOINTS[section]) {
      return null;
    }

    try {
      const sectionPayload = await fetchSectionData(section);
      setState((prev) => {
        const nextData = {
          ...prev.data,
          [section]: sectionPayload,
        };
        writeCachedPortfolio(nextData);
        return {
          ...prev,
          data: nextData,
          error: null,
        };
      });
      return sectionPayload;
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        `Failed to refresh ${section}.`;
      setState((prev) => ({
        ...prev,
        error: message,
      }));
      return null;
    }
  }, []);

  const refreshPortfolio = useCallback(
    async (section) => {
      if (section && SECTION_ENDPOINTS[section]) {
        return refreshSection(section);
      }

      const { nextData, firstError, anySuccess } = await fetchAllSections(
        dataRef.current
      );

      if (anySuccess) {
        writeCachedPortfolio(nextData);
      }

      const errorMessage = firstError
        ? firstError?.response?.data?.message ||
          firstError?.message ||
          'Failed to load portfolio data.'
        : null;

      setState((prev) => ({
        data: anySuccess ? nextData : prev.data,
        loading: false,
        error: errorMessage,
      }));

      return nextData;
    },
    [refreshSection]
  );

  // Initial parallel fetch (silently hydrates cached state if present)
  useEffect(() => {
    let isMounted = true;

    fetchAllSections(dataRef.current).then(
      ({ nextData, firstError, anySuccess }) => {
        if (!isMounted) return;

        if (anySuccess) {
          writeCachedPortfolio(nextData);
        }

        const errorMessage = firstError
          ? firstError?.response?.data?.message ||
            firstError?.message ||
            'Failed to load portfolio data.'
          : null;

        setState((prev) => ({
          data: anySuccess ? nextData : prev.data,
          loading: false,
          error: errorMessage,
        }));
      }
    );

    return () => {
      isMounted = false;
    };
  }, []);

  // Real-time Socket.IO sync
  useEffect(() => {
    const socket = io(API_BASE_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    const handlePortfolioUpdated = (payload) => {
      const section = payload?.section;
      if (section && SECTION_ENDPOINTS[section]) {
        refreshSection(section);
      } else {
        refreshPortfolio();
      }
    };

    socket.on('portfolio_updated', handlePortfolioUpdated);

    return () => {
      socket.off('portfolio_updated', handlePortfolioUpdated);
      socket.disconnect();
    };
  }, [refreshPortfolio, refreshSection]);

  const value = useMemo(
    () => ({
      data: state.data,
      loading: state.loading,
      error: state.error,
      refreshPortfolio,
    }),
    [state.data, state.loading, state.error, refreshPortfolio]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}

export default PortfolioContext;
