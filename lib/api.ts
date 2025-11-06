// /lib/api.ts
// Centralized API service for Admin Portal (TypeScript)

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api';
console.log('🔌 Admin API connecting to:', API_BASE_URL);

// ApiResponse generic
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
}

// Generic api call helper
async function apiCall<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const fullUrl = `${API_BASE_URL}${endpoint}`;

  try {
    console.log(`📡 ${options.method || 'GET'} ${fullUrl}`);

    const response = await fetch(fullUrl, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`❌ API Error (${response.status}):`, data);
      throw new Error(data.message || `API request failed with status ${response.status}`);
    }

    console.log('✅ Success', fullUrl);
    return data;
  } catch (error: any) {
    console.error('❌ API Call Failed:', error?.message || error);

    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      const helpfulError = new Error(
        `❌ Cannot connect to backend server at ${API_BASE_URL}\n\n` +
        `Please ensure:\n` +
        `1. Backend server is running (npm start in Backend folder)\n` +
        `2. Backend is running on ${API_BASE_URL.replace('/api', '')}\n` +
        `3. CORS is enabled in backend\n\n` +
        `Original error: ${error.message}`
      );
      throw helpfulError;
    }

    throw error;
  }
}

/* =========================
   USER API
   ========================= */

export interface User {
  user_id: string;
  first_name: string;
  last_name: string;
  username?: string;
  email: string;
  role: 'admin' | 'doctor' | 'patient' | 'receptionist';
  contact_number?: string;
  created_at: string;
  // Optional patient fields
  gender?: 'Male' | 'Female' | 'Other';
  date_of_birth?: string;
  blood_group?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  medical_history?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export const userApi = {
  login: (credentials: LoginRequest) =>
    apiCall<User>('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  logout: () =>
    apiCall<{ message: string }>('/users/logout', { method: 'POST' }),

  getCurrentUser: () =>
    apiCall<User>('/users/me'),

  getAllUsers: (role?: string) =>
    apiCall<User[]>(`/users${role ? `?role=${encodeURIComponent(role)}` : ''}`),

  getUserById: (id: string) =>
    apiCall<User>(`/users/${encodeURIComponent(id)}`),

  updateUser: (id: string, userData: Partial<User>) =>
    apiCall<User>(`/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    }),

  deleteUser: (id: string) =>
    apiCall<{ message: string }>(`/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getUserCountByRole: () =>
    apiCall<{ role: string; count: number }[]>('/users/count-by-role'),
};

/* =========================
   DOCTOR API
   ========================= */

export interface Doctor {
  doctor_id: string;
  user_id?: string;
  name: string;
  specialization: string;
  qualification: string;
  experience_years: number;
  city?: string;
  phone_number?: string;
  is_active: boolean;
  clinic_name?: string;
  clinic_address?: string;
  // optional credential fields (but client will prefer details-only creation)
  username?: string;
  email?: string;
}

export const doctorApi = {
  getAll: () => apiCall<Doctor[]>('/doctors'),
  getById: (id: string) => apiCall<Doctor>(`/doctors/${encodeURIComponent(id)}`),
  getBySpecialization: (specialization: string) =>
    apiCall<Doctor[]>(`/doctors/specialization/${encodeURIComponent(specialization)}`),
  getSpecializations: () => apiCall<string[]>('/doctors/specializations'),

  /**
   * Create doctor DETAILS ONLY (does NOT create a users row).
   * Backend endpoint expected: POST /doctors/details
   * Payload: doctor details (username/email/password optional but ignored by server if it shouldn't create users)
   *
   * If your backend uses a different route for creating doctor-details-only,
   * change the path below to match it.
   */
  create: (data: Partial<Doctor & { password?: string }>) =>
    apiCall<Doctor>('/doctors', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<Doctor>) =>
    apiCall<Doctor>(`/doctors/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiCall<{ message: string }>(`/doctors/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  countBySpecialization: () =>
    apiCall<{ specialization: string; count: number }[]>('/doctors/count-by-specialization'),
};

/* =========================
   APPOINTMENT API
   ========================= */

export interface Appointment {
  appointment_id: number;
  patient_id: string;
  doctor_id: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  remarks?: string;
  created_at: string;
  updated_at: string;
}

export const appointmentApi = {
  getAll: () => apiCall<Appointment[]>('/appointments'),
  getById: (id: number) => apiCall<Appointment>(`/appointments/${id}`),
  getByPatient: (patientId: string) => apiCall<Appointment[]>(`/appointments/patient/${encodeURIComponent(patientId)}`),
  getByDoctor: (doctorId: string) => apiCall<Appointment[]>(`/appointments/doctor/${encodeURIComponent(doctorId)}`),
  getUpcoming: () => apiCall<Appointment[]>('/appointments/upcoming'),
  create: (data: any) =>
    apiCall<Appointment>('/appointments', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    apiCall<Appointment>(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateStatus: (id: number, status: string) =>
    apiCall<Appointment>(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  delete: (id: number) =>
    apiCall<{ message: string }>(`/appointments/${id}`, { method: 'DELETE' }),
  getStatistics: () =>
    apiCall<{
      total: number;
      completed: number;
      pending: number;
      cancelled: number;
      confirmed: number;
    }>('/appointments/statistics'),
};

/* =========================
   PATIENT API
   ========================= */

export interface Patient {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  contact_number?: string;
  gender?: string;
  date_of_birth?: string;
  blood_group?: string;
  city?: string;
  state?: string;
  country?: string;
  medical_history?: string;
  created_at: string;
}

export const patientApi = {
  getAll: () => apiCall<Patient[]>('/patients'),
  getById: (id: string) => apiCall<Patient>(`/patients/${encodeURIComponent(id)}`),
  search: (query: string) => apiCall<Patient[]>(`/patients/search?query=${encodeURIComponent(query)}`),
  update: (id: string, data: Partial<Patient>) =>
    apiCall<Patient>(`/patients/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiCall<{ message: string }>(`/patients/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

/* =========================
   RECEPTIONIST API
   ========================= */

export interface Receptionist {
  id: string;
  name: string;
  number: string;
  username: string;
  email: string;
  created_at: string;
  updated_at: string;
}

/**
 * Receptionist API endpoints
 * Backend endpoint: POST /receptionist (creates receptionist)
 */
export const receptionistApi = {
  getAll: () => apiCall<Receptionist[]>('/receptionist'),
  getById: (id: string) => apiCall<Receptionist>(`/receptionist/${encodeURIComponent(id)}`),
  create: (data: Partial<Receptionist & { password?: string }>) =>
    apiCall<Receptionist>('/receptionist', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Receptionist>) =>
    apiCall<Receptionist>(`/receptionist/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiCall<{ message: string }>(`/receptionist/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

/* =========================
   PRESCRIPTION API
   ========================= */

export interface Prescription {
  prescription_id: string;
  appointment_id: number;
  doctor_id: string;
  patient_id: string;
  problem: string;
  doctor_notes: string;
  medicines: string;
  pdf_link?: string;
  created_at: string;
}

export const prescriptionApi = {
  getAll: () => apiCall<Prescription[]>('/prescriptions'),
  getById: (id: string) => apiCall<Prescription>(`/prescriptions/${encodeURIComponent(id)}`),
};

/* =========================
   MEDICAL RECORD API
   ========================= */

export interface MedicalRecord {
  record_id: number;
  patient_id: string;
  doctor_id?: string;
  report_name?: string;
  problem: string;
  status: 'Pending' | 'Ongoing' | 'Resolved' | 'Cancelled';
  description?: string;
  upload_date: string;
}

export const medicalRecordApi = {
  getAll: () => apiCall<MedicalRecord[]>('/medical-records'),
  getByPatient: (patientId: string) => apiCall<MedicalRecord[]>(`/medical-records/patient/${encodeURIComponent(patientId)}`),
  getById: (id: number) => apiCall<MedicalRecord>(`/medical-records/${id}`),
  create: (data: Partial<MedicalRecord & { report_name?: string }>) =>
    apiCall<MedicalRecord>('/medical-records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<MedicalRecord>) =>
    apiCall<MedicalRecord>(`/medical-records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => apiCall<{ message: string }>(`/medical-records/${id}`, { method: 'DELETE' }),
};

/* =========================
   ADMIN-SPECIFIC API
   ========================= */

/** Types for admin create endpoints */
export interface CreateDoctorRequest {
  user_id?: string;
  name: string;
  specialization: string;
  qualification: string;
  experience_years: number;
  city?: string;
  phone_number?: string;
  is_active?: boolean;
  clinic_name?: string;
  clinic_address?: string;
  username?: string;
  email?: string;
  password?: string;
}

export interface CreateReceptionistRequest {
  id?: string;
  name: string;
  number: string;
  username: string;
  email: string;
  password: string;
}

export const adminApi = {
  // Compose aggregate stats for dashboard
  getSystemStats: async () => {
    try {
      const [users, appointments, doctors, patients, receptionists] = await Promise.all([
        userApi.getAllUsers(),
        appointmentApi.getAll(),
        doctorApi.getAll(),
        patientApi.getAll(),
        receptionistApi.getAll(),
      ]);

      const activeDoctors = doctors.data?.filter(d => d.is_active) || [];
      const totalAppointments = appointments.data?.length || 0;
      const completedAppointments = appointments.data?.filter(a => a.status === 'completed').length || 0;
      const pendingAppointments = appointments.data?.filter(a => a.status === 'pending' || a.status === 'confirmed').length || 0;

      return {
        success: true,
        data: {
          totalUsers: users.data?.length || 0,
          totalAppointments,
          activeDoctors: activeDoctors.length,
          activePatients: patients.data?.length || 0,
          totalReceptionists: receptionists.data?.length || 0,
          completionRate: totalAppointments > 0 ? Math.round((completedAppointments / totalAppointments) * 100) : 0,
          pendingAppointments,
        }
      } as ApiResponse;
    } catch (error) {
      console.error('Error fetching system stats:', error);
      return { success: false, message: 'Failed to fetch system statistics', data: null };
    }
  },

  // Appointment stats by month (last 6 months)
  getAppointmentStatsByMonth: async () => {
    try {
      const response = await appointmentApi.getAll();
      if (!response.success || !response.data) return { success: false, data: [] } as ApiResponse;

      const appointments = response.data;
      const now = new Date();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

      const stats: any[] = [];
      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = monthNames[monthDate.getMonth()];
        const year = monthDate.getFullYear();
        const month = monthDate.getMonth();

        const monthAppointments = appointments.filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate.getFullYear() === year && aptDate.getMonth() === month;
        });

        stats.push({
          month: monthName,
          completed: monthAppointments.filter(a => a.status === 'completed').length,
          pending: monthAppointments.filter(a => a.status === 'pending' || a.status === 'confirmed').length,
          cancelled: monthAppointments.filter(a => a.status === 'cancelled').length,
        });
      }

      return { success: true, data: stats } as ApiResponse;
    } catch (error) {
      console.error('Error fetching appointment stats:', error);
      return { success: false, data: [] };
    }
  },

  // System growth (last 6 months)
  getSystemGrowth: async () => {
    try {
      const [users, appointments] = await Promise.all([userApi.getAllUsers(), appointmentApi.getAll()]);
      if (!users.success || !appointments.success) return { success: false, data: [] } as ApiResponse;

      const now = new Date();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const growthData: any[] = [];

      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = monthNames[monthDate.getMonth()];

        const usersUpToMonth = users.data?.filter(u => new Date(u.created_at) <= new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0)).length || 0;
        const appointmentsUpToMonth = appointments.data?.filter(apt => new Date(apt.date) <= new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0)).length || 0;

        growthData.push({ month: monthName, users: usersUpToMonth, appointments: appointmentsUpToMonth });
      }

      return { success: true, data: growthData } as ApiResponse;
    } catch (error) {
      console.error('Error fetching system growth:', error);
      return { success: false, data: [] };
    }
  },

  // Doctor comparison (top doctors)
  getDoctorComparison: async () => {
    try {
      const [doctors, appointments] = await Promise.all([doctorApi.getAll(), appointmentApi.getAll()]);
      if (!doctors.success || !appointments.success) return { success: false, data: [] } as ApiResponse;

      const doctorStats = doctors.data?.map(doctor => {
        const doctorAppointments = appointments.data?.filter(apt => apt.doctor_id === doctor.doctor_id) || [];
        const uniquePatients = new Set(doctorAppointments.map(apt => apt.patient_id));
        return { name: doctor.name, appointments: doctorAppointments.length, patients: uniquePatients.size };
      }).sort((a, b) => b.appointments - a.appointments).slice(0, 5) || [];

      return { success: true, data: doctorStats } as ApiResponse;
    } catch (error) {
      console.error('Error fetching doctor comparison:', error);
      return { success: false, data: [] };
    }
  },

  // Department (specialization) comparison
  getDepartmentComparison: async () => {
    try {
      const [doctors, appointments] = await Promise.all([doctorApi.getAll(), appointmentApi.getAll()]);
      if (!doctors.success || !appointments.success) return { success: false, data: [] } as ApiResponse;

      const departmentMap = new Map<string, { doctors: number; appointments: number }>();

      doctors.data?.forEach(doctor => {
        const dept = doctor.specialization || 'General';
        if (!departmentMap.has(dept)) departmentMap.set(dept, { doctors: 0, appointments: 0 });
        const stats = departmentMap.get(dept)!;
        stats.doctors += 1;
        const doctorApts = appointments.data?.filter(apt => apt.doctor_id === doctor.doctor_id).length || 0;
        stats.appointments += doctorApts;
      });

      const departmentStats = Array.from(departmentMap.entries()).map(([name, stats]) => ({
        name,
        appointments: stats.appointments,
        doctors: stats.doctors,
      })).sort((a, b) => b.appointments - a.appointments);

      return { success: true, data: departmentStats } as ApiResponse;
    } catch (error) {
      console.error('Error fetching department comparison:', error);
      return { success: false, data: [] };
    }
  },

  // Hospital performance (mocked)
  getHospitalPerformance: async () => {
    try {
      const appointments = await appointmentApi.getAll();
      const hospitalData = [
        { name: 'Apollo Hospital', patients: 0, satisfaction: 4.8 },
        { name: 'Fortis Hospital', patients: 0, satisfaction: 4.6 },
        { name: 'Manipal Hospital', patients: 0, satisfaction: 4.7 },
        { name: 'Max Hospital', patients: 0, satisfaction: 4.5 },
      ];

      if (appointments.success && appointments.data) {
        const totalApts = appointments.data.length;
        hospitalData[0].patients = Math.floor(totalApts * 0.35);
        hospitalData[1].patients = Math.floor(totalApts * 0.30);
        hospitalData[2].patients = Math.floor(totalApts * 0.25);
        hospitalData[3].patients = Math.floor(totalApts * 0.10);
      }

      return { success: true, data: hospitalData } as ApiResponse;
    } catch (error) {
      console.error('Error fetching hospital performance:', error);
      return { success: false, data: [] };
    }
  },

  // Hospital comparison (mocked)
  getHospitalComparison: async () => {
    try {
      const appointments = await appointmentApi.getAll();
      const hospitalComparison = [
        { name: 'Apollo Hospital', appointments: 0, revenue: 0 },
        { name: 'Fortis Hospital', appointments: 0, revenue: 0 },
        { name: 'Manipal Hospital', appointments: 0, revenue: 0 },
        { name: 'Max Hospital', appointments: 0, revenue: 0 },
      ];

      if (appointments.success && appointments.data) {
        const totalApts = appointments.data.length;
        hospitalComparison[0].appointments = Math.floor(totalApts * 0.35);
        hospitalComparison[1].appointments = Math.floor(totalApts * 0.30);
        hospitalComparison[2].appointments = Math.floor(totalApts * 0.25);
        hospitalComparison[3].appointments = Math.floor(totalApts * 0.10);

        hospitalComparison.forEach(h => { h.revenue = h.appointments * 3; });
      }

      return { success: true, data: hospitalComparison } as ApiResponse;
    } catch (error) {
      console.error('Error fetching hospital comparison:', error);
      return { success: false, data: [] };
    }
  },

  // User distribution
  getUserDistribution: async () => {
    try {
      const [doctors, patients, receptionists] = await Promise.all([
        doctorApi.getAll(),
        patientApi.getAll(),
        receptionistApi.getAll(),
      ]);

      return {
        success: true,
        data: [
          { name: 'Patients', value: patients.data?.length || 0, color: '#22c55e' },
          { name: 'Doctors', value: doctors.data?.length || 0, color: '#3b82f6' },
          { name: 'Receptionists', value: receptionists.data?.length || 0, color: '#a855f7' },
        ]
      } as ApiResponse;
    } catch (error) {
      console.error('Error fetching user distribution:', error);
      return { success: false, data: [] };
    }
  },

  // Get all system users (aggregate)
  getAllSystemUsers: async () => {
    try {
      const [users, doctors, receptionists] = await Promise.all([
        userApi.getAllUsers(),
        doctorApi.getAll(),
        receptionistApi.getAll(),
      ]);

      const systemUsers: any[] = [];

      const patients = users.data?.filter(u => u.role === 'patient') || [];
      patients.forEach(p => {
        systemUsers.push({
          id: p.user_id,
          name: `${p.first_name} ${p.last_name}`,
          email: p.email,
          role: 'Patient',
          status: 'Active',
        });
      });

      doctors.data?.forEach(d => {
        systemUsers.push({
          id: d.doctor_id,
          name: d.name,
          email: d.user_id || `${d.doctor_id}@doctor.com`,
          role: 'Doctor',
          specialty: d.specialization,
          status: d.is_active ? 'Active' : 'Blocked',
        });
      });

      receptionists.data?.forEach(r => {
        systemUsers.push({
          id: r.id,
          name: r.name,
          email: r.email,
          role: 'Receptionist',
          status: 'Active',
        });
      });

      return { success: true, data: systemUsers } as ApiResponse;
    } catch (error) {
      console.error('Error fetching system users:', error);
      return { success: false, data: [] };
    }
  },

  // ----- New admin write helpers -----

  /**
   * Create doctor DETAILS ONLY (does not create a users row)
   */
  addDoctor: async (data: CreateDoctorRequest) => {
    try {
      const resp = await doctorApi.create(data as any);
      if (!resp.success) return { success: false, message: resp.message || 'Failed to create doctor' };
      return { success: true, data: resp.data } as ApiResponse<Doctor>;
    } catch (error: any) {
      console.error('adminApi.addDoctor error:', error);
      return { success: false, message: error.message || 'Failed to create doctor' };
    }
  },

  /**
   * Create receptionist DETAILS ONLY (does not create a users row)
   */
  addReceptionist: async (data: CreateReceptionistRequest) => {
    try {
      const resp = await receptionistApi.create(data as any);
      if (!resp.success) return { success: false, message: resp.message || 'Failed to create receptionist' };
      return { success: true, data: resp.data } as ApiResponse<Receptionist>;
    } catch (error: any) {
      console.error('adminApi.addReceptionist error:', error);
      return { success: false, message: error.message || 'Failed to create receptionist' };
    }
  },
};

// Export all APIs as named exports for easier importing
export {
  userApi,
  doctorApi,
  appointmentApi,
  patientApi,
  receptionistApi,
  prescriptionApi,
  medicalRecordApi,
  adminApi,
};

// Default export for backward compatibility
export default {
  userApi,
  doctorApi,
  appointmentApi,
  patientApi,
  receptionistApi,
  prescriptionApi,
  medicalRecordApi,
  adminApi,
};
