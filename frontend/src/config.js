export const isClient = () => typeof window !== 'undefined';

export const BACKEND_URL = isClient()
  ? (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001')
  : (process.env.BACKEND_URL || 'http://localhost:3001');
