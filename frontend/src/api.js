import axios from 'axios';

// Set VITE_API_URL in Vercel (e.g. https://your-backend.onrender.com). No trailing slash.
const base = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');
const api = axios.create({ baseURL: base + '/api', timeout: 90000 }); // 90s: free hosts wake up slowly

export const errMsg = (e) => e.response?.data?.message || (e.code === 'ERR_NETWORK' ? 'Cannot reach the server. It may be starting up; try again in a minute.' : e.message);
export default api;
