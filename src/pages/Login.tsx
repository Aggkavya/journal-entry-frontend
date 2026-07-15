import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../api/client';
import AuthLayout from '../components/AuthLayout';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!userName.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    setLoading(true);
    try {
      await login({ userName: userName.trim(), password });
      showToast('Welcome back.', 'success');
      navigate('/');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to pick up where you left off."
      footer={
        <>
          New to Daybook?{' '}
          <Link to="/signup" className="font-medium text-moss-600 dark:text-moss-400 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-faint dark:text-mist-soft/70">
            Username
          </label>
          <input
            autoFocus
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="yourname"
            className="w-full rounded-lg border border-ink/15 dark:border-mist/15 bg-paper-dim dark:bg-night px-3.5 py-2.5 text-sm text-ink dark:text-mist placeholder:text-ink-faint/60 dark:placeholder:text-mist-soft/40 focus:border-moss-500 transition-colors"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-faint dark:text-mist-soft/70">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-ink/15 dark:border-mist/15 bg-paper-dim dark:bg-night px-3.5 py-2.5 pr-10 text-sm text-ink dark:text-mist placeholder:text-ink-faint/60 dark:placeholder:text-mist-soft/40 focus:border-moss-500 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-faint dark:text-mist-soft/70 hover:text-moss-600 dark:hover:text-moss-400"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-rust-500">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-lg bg-moss-600 py-2.5 text-sm font-medium text-white hover:bg-moss-500 transition-colors disabled:opacity-60"
        >
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}
