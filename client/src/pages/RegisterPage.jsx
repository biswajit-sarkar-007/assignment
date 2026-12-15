import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContextValue';
import { useToast } from '../context/toastContextValue';
import Spinner from '../components/Spinner';

export default function RegisterPage() {
  const { user, token, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (token && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Name is required';
    else if (name.trim().length > 100) nextErrors.name = 'Name max 100 characters';

    if (!shopName.trim()) nextErrors.shopName = 'Shop name is required';
    else if (shopName.trim().length > 120) nextErrors.shopName = 'Shop name max 120 characters';

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Valid email is required';
    }
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        shopName: shopName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      toast.success('Account created! Welcome to StockSmart.');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0e11] px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-[#2b3139] bg-[#1e2329] p-6 sm:p-8">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/logo.svg" alt="StockSmart logo" className="h-9 w-9" />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#FCD535]">STOCKSMART</h1>
            <p className="text-xs text-[#707a8a]">Inventory &amp; Sales Tracker</p>
          </div>
        </Link>

        <h2 className="mt-6 text-2xl font-bold text-white">Create Shop Account</h2>
        <p className="mt-1 text-sm text-[#929aa5]">
          Start tracking weighted-average stock value and GST-inclusive sales.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-[#f6465d]">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
              Shop Name
            </label>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Sharma Electronics & Stationery"
              className="min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
            />
            {errors.shopName && (
              <p className="mt-1 text-xs text-[#f6465d]">{errors.shopName}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@shop.com"
              className="min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-[#f6465d]">{errors.email}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
              Password (min 8 chars)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#f6465d]">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b] disabled:bg-[#3a3a1f] disabled:text-[#707a8a]"
          >
            {submitting && <Spinner size="sm" />}
            Sign Up
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#929aa5]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#FCD535] hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
