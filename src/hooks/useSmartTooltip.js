import { useState, useCallback } from 'react';

const PREFIX = 'echotrade_tooltip_';

export function useSmartTooltip(id) {
  const key = `${PREFIX}${id}`;
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(key) === 'true';
    } catch {
      return false;
    }
  });

  const onFirstInteraction = useCallback(() => {
    if (dismissed) return;
    setShow(true);
  }, [dismissed]);

  const dismiss = useCallback(() => {
    setShow(false);
    setDismissed(true);
    try {
      localStorage.setItem(key, 'true');
    } catch {}
  }, [key]);

  return { show: show && !dismissed, onFirstInteraction, dismiss };
}
