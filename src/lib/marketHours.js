const NYSE_TZ = 'America/New_York';

export function isMarketOpen() {
  const now = new Date();
  const ny = new Date(now.toLocaleString('en-US', { timeZone: NYSE_TZ }));
  const day = ny.getDay();
  const hours = ny.getHours();
  const mins = ny.getMinutes();
  const time = hours * 60 + mins;
  if (day === 0 || day === 6) return false;
  const open = 9 * 60 + 30;
  const close = 16 * 60;
  return time >= open && time < close;
}

export function getNextMarketOpen() {
  const now = new Date();
  const ny = new Date(now.toLocaleString('en-US', { timeZone: NYSE_TZ }));
  const day = ny.getDay();
  let daysUntilOpen = 0;
  if (day === 0) daysUntilOpen = 1;
  else if (day === 6) daysUntilOpen = 2;
  else {
    const hours = ny.getHours();
    const mins = ny.getMinutes();
    const time = hours * 60 + mins;
    if (time >= 16 * 60) daysUntilOpen = day === 5 ? 3 : 1;
    else if (time < 9 * 60 + 30) daysUntilOpen = 0;
  }
  const next = new Date(ny);
  next.setDate(next.getDate() + daysUntilOpen);
  next.setHours(9, 30, 0, 0);
  return next;
}
