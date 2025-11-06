'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi, CreateReceptionistRequest } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function AddReceptionistPage() {
  const router = useRouter();
  const [form, setForm] = useState<CreateReceptionistRequest>({
    name: '',
    number: '',
    username: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!form.name.trim()) return 'Name is required';
    if (!form.number.trim()) return 'Contact number is required';
    if (!form.username.trim()) return 'Username is required';
    if (!form.email.trim()) return 'Email is required';
    if (!form.password || form.password.length < 6) return 'Password must be at least 6 characters';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) return alert(err);

    setLoading(true);
    try {
      const payload: CreateReceptionistRequest = {
        name: form.name,
        number: form.number,
        username: form.username,
        email: form.email,
        password: form.password
      };

      const res = await adminApi.addReceptionist(payload);
      if (res.success) {
        alert('Receptionist created successfully');
        router.push('/dashboard');
      } else {
        alert(res.message || 'Failed to create receptionist');
      }
    } catch (error: any) {
      console.error('Add receptionist error:', error);
      alert(error.message || 'Unexpected error creating receptionist');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <Card className="p-6">
          <h1 className="text-2xl font-bold mb-4">Add Receptionist</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-sm text-gray-700">Full name *</span>
              <input name="name" value={form.name} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm text-gray-700">Contact number *</span>
                <input name="number" value={form.number} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700">Username *</span>
                <input name="username" value={form.username} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>
            </div>

            <label className="block">
              <span className="text-sm text-gray-700">Email *</span>
              <input name="email" value={form.email} onChange={handleChange} type="email" className="mt-1 block w-full rounded-md border px-3 py-2" />
            </label>

            <label className="block">
              <span className="text-sm text-gray-700">Password *</span>
              <input name="password" value={form.password} onChange={handleChange} type="password" className="mt-1 block w-full rounded-md border px-3 py-2" />
            </label>

            <div className="flex items-center justify-between mt-4">
              <div>
                <Button type="button" variant="outline" onClick={() => router.push('/dashboard')} className="mr-2">Cancel</Button>
                <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Receptionist'}</Button>
              </div>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
