import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../api/client';
import AuthLayout from '../components/AuthLayout';

export default function Signup() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedUser = userName.trim();
    if (trimmedUser.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await signup({ userName: trimmedUser, password });
      showToast('Account created. Welcome to Daybook.', 'success');
      navigate('/');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Start your daybook"
      subtitle="A quiet place for today's page — create your account."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-moss-600 dark:text-moss-400 hover:underline">
            Log in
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
          <p className="mt-1 text-xs text-ink-faint dark:text-mist-soft/60">3–50 characters</p>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-faint dark:text-mist-soft/70">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-ink/15 dark:border-mist/15 bg-paper-dim dark:bg-night px-3.5 py-2.5 text-sm text-ink dark:text-mist placeholder:text-ink-faint/60 dark:placeholder:text-mist-soft/40 focus:border-moss-500 transition-colors"
          />
          <p className="mt-1 text-xs text-ink-faint dark:text-mist-soft/60">At least 6 characters</p>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-faint dark:text-mist-soft/70">
            Confirm password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-ink/15 dark:border-mist/15 bg-paper-dim dark:bg-night px-3.5 py-2.5 text-sm text-ink dark:text-mist placeholder:text-ink-faint/60 dark:placeholder:text-mist-soft/40 focus:border-moss-500 transition-colors"
          />
        </div>

        {error && <p className="text-sm text-rust-500">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-lg bg-moss-600 py-2.5 text-sm font-medium text-white hover:bg-moss-500 transition-colors disabled:opacity-60"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
