import { useGlobalSearchParams, usePathname } from 'expo-router';
import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';

import { restoreScroll, scrollToAnchor, startEngine, stopEngine } from './engine';

const STORE = 'synagogue.scrollPositions';
const positions = new Map<string, number>();
let loaded = false;

/** Remember each route (including its filters); wait for asynchronously loaded content on return. */
export const ScrollProvider = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const route = pathname + '?' + JSON.stringify(params);
  const current = useRef('');
  useEffect(() => {
    startEngine();
    return stopEngine;
  }, []);
  useLayoutEffect(() => {
    if (!loaded) {
      try {
        for (const [k, v] of JSON.parse(sessionStorage.getItem(STORE) || '[]')) positions.set(k, v);
      } catch {
        /* private browsing */
      }
      loaded = true;
    }
    const previousRoute = current.current;
    current.current = route;
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    let restoring = true;
    let frame = 0;
    const target =
      positions.get(route) ?? (previousRoute.startsWith(pathname + '?') ? window.scrollY : 0);
    const started = performance.now();
    const restore = () => {
      if (!restoring) return;
      // News return links locate a card once its pages have loaded. Let that explicit destination win.
      if (pathname === '/news' && typeof params.from === 'string' && params.from) {
        restoring = false;
        return;
      }
      if (location.hash) {
        if (scrollToAnchor(location.hash)) {
          restoring = false;
          return;
        }
      } else {
        restoreScroll(target);
        if (Math.abs(window.scrollY - target) < 2 && performance.now() - started > 350) {
          restoring = false;
          return;
        }
      }
      if (performance.now() - started < 5000) frame = requestAnimationFrame(restore);
      else restoring = false;
    };
    frame = requestAnimationFrame(restore);
    const cancel = () => {
      restoring = false;
      cancelAnimationFrame(frame);
    };
    const save = () => {
      if (!restoring) positions.set(route, window.scrollY);
      try {
        sessionStorage.setItem(STORE, JSON.stringify([...positions].slice(-60)));
      } catch {
        /* private browsing */
      }
    };
    const scroll = () => {
      if (!restoring) positions.set(route, window.scrollY);
    };
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('pagehide', save);
    document.addEventListener('click', save, true);
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', cancel);
    return () => {
      save();
      cancel();
      history.scrollRestoration = previousRestoration;
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('click', save, true);
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', cancel);
    };
  }, [route, pathname, params.from]);
  return <>{children}</>;
};
