export function sanitizeString(str, maxLength = 10000) {
  if (typeof str !== 'string') return str;
  return str.trim().slice(0, maxLength);
}

export function sanitizeInteger(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const num = parseInt(value, 10);
  if (isNaN(num)) return null;
  return Math.max(min, Math.min(max, num));
}
