import { useState } from 'react';
import api, { errMsg } from '../api';
import Admin from './Admin.jsx';

export default function AdminAccess() {
  const [authenticated, setAuthenticated] = useState(
    sessionStorage.getItem('adminAccess') === 'true'
  );

  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/admin-access/verify', { passkey });

      sessionStorage.setItem('adminAccess', 'true');
      setAuthenticated(true);
      setPasskey('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminAccess');
    setAuthenticated(false);
  };

  if (authenticated) {
    return (
      <>
        <div className="mb-4 flex justify-end">
          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        <Admin />
      </>
    );
  }

  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl border bg-white p-8 shadow-sm">
      <h2 className="text-2xl font-bold text-ink">
        Admin Access
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        Enter your passkey to access the administration dashboard.
      </p>

      <form onSubmit={handleLogin} className="mt-6 space-y-4">
        <input
          type="password"
          value={passkey}
          onChange={(e) => setPasskey(e.target.value)}
          placeholder="Enter admin passkey"
          required
          className="w-full rounded-lg border px-4 py-3 outline-none focus:border-gray-500"
        />

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !passkey}
          className="w-full rounded-lg bg-ink px-4 py-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Verifying...' : 'Access Dashboard'}
        </button>
      </form>
    </div>
  );
}