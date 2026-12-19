import { useGlobalSearchParams, usePathname } from 'expo-router';
import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';

import { stripBase } from '@/config/demo';

import { restoreScroll, scrollToAnchor, startEngine, stopEngine } from './engine';

const STORE = 'synagogue.scrollPositions.v2';
const positions = new Map<string, number>();
let loaded = false;

// Language and a news return anchor do not create a different reading position.
const positionKey = (pathname: string, params: Record<string, string | string[] | undefined>) =>
  pathname +
  '?' +
  JSON.stringify(
    Object.entries(params)
      .filter(([key]) => key !== 'lang' && key !== 'from')
      .sort(([a], [b]) => a.localeCompare(b))
  );

/** Keep reading positions across links, browser history and late-loading page content. */
export const ScrollProvider = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const route = positionKey(pathname, params);
  const from = params.from;
  const current = useRef('');
  useEffect(() => {
    startEngine();
    return stopEngine;
  }, []);
  useLayoutEffect(() => {
    if (!loaded) {
      try {
        for (const [k, v] of JSON.parse(sessionStorage.getItem(STORE) || '[]')) {
          if (typeof k === 'string' && Number.isFinite(v) && v >= 0) positions.set(k, v);
        }
      } catch {
        /* private browsing */
      }
      loaded = true;
    }
    const previousRoute = current.current;
    current.current = route;
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const routePath = pathname.replace(/\/+$/, '') || '/';
    const target =
      positions.get(route) ?? (previousRoute.startsWith(pathname + '?') ? window.scrollY : 0);
    let placing = true;
    let followingLayout = true;
    let frame = 0;
    let releaseFrame = 0;
    const persist = () => {
      try {
        sessionStorage.setItem(STORE, JSON.stringify([...positions].slice(-60)));
      } catch {
        /* private browsing */
      }
    };
    const cancel = () => {
      followingLayout = false;
      placing = false;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(releaseFrame);
    };
    const restore = () => {
      frame = 0;
      if (!followingLayout) return;
      if (pathname === '/news' && typeof from === 'string' && from) {
        cancel();
        return;
      }
      if (location.hash) {
        if (scrollToAnchor(location.hash)) cancel();
        return;
      }
      placing = true;
      restoreScroll(target);
      // Preserve the intended target even if the new page is temporarily shorter.
      positions.set(route, target);
      cancelAnimationFrame(releaseFrame);
      releaseFrame = requestAnimationFrame(() => {
        placing = false;
      });
    };
    const schedule = () => {
      if (followingLayout && !frame) frame = requestAnimationFrame(restore);
    };
    const resize = new ResizeObserver(schedule);
    const main = document.querySelector('.shell__main');
    if (main) resize.observe(main);
    const header = document.querySelector('.hdr');
    if (header) resize.observe(header);
    schedule();
    const timeout = window.setTimeout(() => {
      followingLayout = false;
      resize.disconnect();
    }, 5000);
    const record = () => {
      // An outgoing page may shrink after the URL changes. Never save that clamp as its position.
      const visiblePath = stripBase(decodeURI(location.pathname)).replace(/\/+$/, '') || '/';
      if (!placing && visiblePath === routePath) positions.set(route, window.scrollY);
    };
    const save = () => {
      record();
      persist();
    };
    const click = () => {
      save();
      cancel();
    };
    const key = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key))
        cancel();
    };
    window.addEventListener('scroll', record, { passive: true });
    window.addEventListener('pagehide', save);
    document.addEventListener('click', click, true);
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', key);
    return () => {
      // Readings are captured before navigation and on scroll, not from the replacement DOM.
      persist();
      cancel();
      resize.disconnect();
      clearTimeout(timeout);
      history.scrollRestoration = previousRestoration;
      window.removeEventListener('scroll', record);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('click', click, true);
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', key);
    };
  }, [route, pathname, from]);
  return <>{children}</>;
};
