'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Activity } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  // Dummy credentials (pre-filled for easy testing)
  const [email, setEmail] = useState('admin@tcams.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Dummy login - just check credentials and navigate
    setTimeout(() => {
      if (email === 'admin@tcams.com' && password === 'admin123') {
        // Success - navigate to dashboard
        router.push('/dashboard');
      } else {
        setError('Invalid credentials. Use admin@tcams.com / admin123');
        setLoading(false);
      }
    }, 500); // Small delay to show loading state
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600 p-3 rounded-lg mb-4">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">TCAMS Admin Portal</h1>
          <p className="text-gray-600 text-sm mt-2">Sign in to access the admin dashboard</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="admin@tcams.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-3">
            <p className="text-xs font-medium text-blue-800 mb-1">🔑 Demo Credentials</p>
            <p className="text-xs text-blue-700">Email: <span className="font-mono font-semibold">admin@tcams.com</span></p>
            <p className="text-xs text-blue-700">Password: <span className="font-mono font-semibold">admin123</span></p>
          </div>
          <p className="text-xs text-gray-500">
            Admin access only. Unauthorized access is prohibited.
          </p>
        </div>
      </Card>
    </div>
  );
}

