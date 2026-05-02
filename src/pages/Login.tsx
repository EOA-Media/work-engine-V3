import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { Zap, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login, authError } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  const displayError = authError || error;

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ backgroundColor: '#0B0F1A' }}
    >
      {/* Ambient background glow — balanced blue+purple */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(37,99,235,0.14) 0%, rgba(99,102,241,0.12) 50%, rgba(124,58,237,0.1) 100%, transparent 100%)',
        }}
      />

      <div className="w-full max-w-sm relative z-10 animate-fade-in">

        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{
              background: 'linear-gradient(135deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)',
              boxShadow: '0 0 40px rgba(99,102,241,0.5)',
            }}
          >
            <Zap size={26} className="text-white" />
          </div>
          <h1 className="text-white text-2xl font-bold tracking-tight">EOA Work Engine</h1>
          <p className="text-gray-500 text-sm mt-1">High-performance execution system</p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-7"
          style={{
            background: '#111827',
            border: '1px solid #1F2937',
            boxShadow: '0 24px 64px rgba(0,0,0,0.55)',
          }}
        >
          <h2 className="text-white text-lg font-semibold mb-1">Sign in</h2>
          <p className="text-gray-500 text-sm mb-6">Enter your credentials to access the engine</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-gray-400 text-xs font-medium uppercase tracking-wider block mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="text-gray-400 text-xs font-medium uppercase tracking-wider block mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            {displayError && (
              <div
                className="text-red-300 text-sm rounded-xl px-4 py-3"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
              >
                {displayError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 mt-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowRight size={15} className="ml-2" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-gray-700 text-xs text-center mt-6">
          Access restricted to authorized users only.
        </p>
      </div>
    </div>
  );
}
