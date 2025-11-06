'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi, CreateDoctorRequest } from '@/lib/api'; // <-- named import fixed
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function AddDoctorPage() {
  const router = useRouter();
  const [form, setForm] = useState<CreateDoctorRequest>({
    name: '',
    specialization: '',
    qualification: '',
    experience_years: 0,
    city: '',
    phone_number: '',
    is_active: true,
    clinic_name: '',
    clinic_address: '',
    username: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const validate = () => {
    if (!(form.name || '').trim()) return 'Name is required';
    if (!(form.specialization || '').trim()) return 'Specialization is required';
    if (!(form.qualification || '').trim()) return 'Qualification is required';
    if (form.experience_years === undefined || Number.isNaN(form.experience_years)) return 'Valid experience years required';

    // Require either username OR email
    if (!((form.username || '').trim() || (form.email || '').trim())) {
      return 'Provide at least username or email for doctor login';
    }

    // Password optional, but if provided must be at least 6 chars
    const passLen = (form.password || '').length;
    if (passLen > 0 && passLen < 6) return 'Password (if provided) must be at least 6 characters';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) return alert(err);

    setLoading(true);
    try {
      const payload: CreateDoctorRequest = {
        name: form.name,
        specialization: form.specialization,
        qualification: form.qualification,
        experience_years: Number(form.experience_years),
        city: form.city || undefined,
        phone_number: form.phone_number || undefined,
        is_active: form.is_active,
        clinic_name: form.clinic_name || undefined,
        clinic_address: form.clinic_address || undefined,
        username: (form.username || undefined),
        email: (form.email || undefined),
        password: (form.password || undefined)
      };

      // Use named adminApi (fixed import above)
      const res = await adminApi.addDoctor(payload);
      if (res.success) {
        alert('Doctor created successfully');
        router.push('/dashboard'); // go back to dashboard
      } else {
        alert(res.message || 'Failed to create doctor');
      }
    } catch (error: any) {
      console.error('Add doctor error:', error);
      alert(error.message || 'Unexpected error creating doctor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <Card className="p-6">
          <h1 className="text-2xl font-bold mb-4">Add Doctor</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm text-gray-700">Full name *</span>
                <input name="name" value={form.name} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700">Specialization *</span>
                <input name="specialization" value={form.specialization} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700">Qualification *</span>
                <input name="qualification" value={form.qualification} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700">Experience (years) *</span>
                <input name="experience_years" type="number" min={0} value={form.experience_years} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm text-gray-700">City</span>
                <input name="city" value={form.city} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700">Phone</span>
                <input name="phone_number" value={form.phone_number} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>
            </div>

            <label className="block">
              <span className="text-sm text-gray-700">Clinic name</span>
              <input name="clinic_name" value={form.clinic_name} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
            </label>

            <label className="block">
              <span className="text-sm text-gray-700">Clinic address</span>
              <input name="clinic_address" value={form.clinic_address} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
            </label>

            <hr className="my-2" />

            <h2 className="text-lg font-semibold">Optional login credentials</h2>
            <p className="text-xs text-gray-500 mb-2">Provide username & password or email to allow the doctor to sign in. If you omit password, backend may generate one.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block">
                <span className="text-sm text-gray-700">Username</span>
                <input name="username" value={form.username || ''} onChange={handleChange} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700">Email</span>
                <input name="email" value={form.email || ''} onChange={handleChange} type="email" className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700">Password</span>
                <input name="password" value={form.password || ''} onChange={handleChange} type="password" className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>
            </div>

            <div className="flex items-center justify-between mt-4">
              <div>
                <Button type="button" variant="outline" onClick={() => router.push('/admin')} className="mr-2">Cancel</Button>
                <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Doctor'}</Button>
              </div>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
