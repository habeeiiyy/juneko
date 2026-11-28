import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import { Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return null;
  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/auth/token/', {
        username,
        password,
      });
      login(res.data);
      navigate('/');
    } catch (err) {
      setError('Invalid username or password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
      <div className="bg-softwhite p-8 rounded-2xl shadow-sm border border-cream w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif font-bold text-cocoa mb-2">Juneko</h1>
          <p className="text-warmgrey italic font-serif text-lg">A little world, just for us.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose/10 text-rose border border-rose/20 rounded-lg text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-cocoa mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 bg-ivory border border-cream rounded-lg focus:outline-none focus:border-sage focus:ring-1 focus:ring-sage transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-cocoa mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-ivory border border-cream rounded-lg focus:outline-none focus:border-sage focus:ring-1 focus:ring-sage transition-colors pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-warmgrey hover:text-cocoa"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-6 bg-sage hover:bg-sage/90 text-softwhite font-medium py-2.5 rounded-lg transition-colors disabled:opacity-70"
          >
            {isSubmitting ? 'Entering...' : 'Enter our world'}
          </button>
        </form>

        <p className="mt-8 text-center text-warmgrey text-xs font-serif">
          Made for Habeeb & Nazneen
        </p>
      </div>
    </div>
  );
}
