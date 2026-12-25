import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../lib/api';

// Generate or get session ID
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

export const usePageTracking = () => {
  const location = useLocation();
  const startTimeRef = useRef(Date.now());
  const previousPathRef = useRef('');

  useEffect(() => {
    // Track page view when route changes
    const trackPageView = async () => {
      const currentPath = location.pathname + location.search;
      
      // Don't track admin pages
      if (currentPath.startsWith('/admin')) {
        return;
      }

      // Calculate time spent on previous page
      const duration = previousPathRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : 0;

      // Track the page view
      try {
        await api.post('/analytics/track', {
          page: currentPath,
          referrer: document.referrer || '',
          sessionId: getSessionId(),
          duration,
        });
      } catch (error) {
        // Silent fail - don't disrupt user experience
        console.debug('Analytics tracking failed:', error);
      }

      // Update refs
      startTimeRef.current = Date.now();
      previousPathRef.current = currentPath;
    };

    trackPageView();
  }, [location]);
};
