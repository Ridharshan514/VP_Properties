import { useState, useCallback } from 'react';

const STORAGE_KEY = 'vp-admin-sidebar-collapsed';

export function useSidebarState() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleSidebar = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors in restricted/private browser contexts
      }
      return next;
    });
  }, []);

  return { collapsed, toggleSidebar };
}
