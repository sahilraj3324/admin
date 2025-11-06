'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';
import { 
  userApi, 
  doctorApi, 
  appointmentApi, 
  patientApi, 
  receptionistApi,
  adminApi,
  type User,
  type Doctor,
  type Appointment
} from '@/lib/api';
import { 
  Users, 
  Calendar, 
  Activity, 
  LogOut, 
  TrendingUp, 
  Hospital, 
  Shield, 
  Trash2, 
  Clock, 
  AlertCircle, 
  CheckCircle,
  UserPlus,
  Plus
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { Progress } from '@/components/ui/progress';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  const router = useRouter();
  
  // State for data
  const [systemUsers, setSystemUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State for statistics
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAppointments: 0,
    activeDoctors: 0,
    activePatients: 0,
    totalReceptionists: 0,
    completionRate: 0,
  });

  // State for charts data
  const [userDistribution, setUserDistribution] = useState<any[]>([]);
  const [appointmentStats, setAppointmentStats] = useState<any[]>([]);
  const [systemGrowth, setSystemGrowth] = useState<any[]>([]);
  const [doctorComparison, setDoctorComparison] = useState<any[]>([]);
  const [departmentComparison, setDepartmentComparison] = useState<any[]>([]);
  const [hospitalPerformance, setHospitalPerformance] = useState<any[]>([]);
  const [hospitalComparison, setHospitalComparison] = useState<any[]>([]);
  
  // Fetch all data on component mount
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel for better performance
      const [
        statsRes,
        distRes,
        usersRes,
        appointmentStatsRes,
        growthRes,
        doctorCompRes,
        deptCompRes,
        hospitalPerfRes,
        hospitalCompRes,
      ] = await Promise.all([
        adminApi.getSystemStats(),
        adminApi.getUserDistribution(),
        adminApi.getAllSystemUsers(),
        adminApi.getAppointmentStatsByMonth(),
        adminApi.getSystemGrowth(),
        adminApi.getDoctorComparison(),
        adminApi.getDepartmentComparison(),
        adminApi.getHospitalPerformance(),
        adminApi.getHospitalComparison(),
      ]);

      // Update all state
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }

      if (distRes.success && distRes.data) {
        setUserDistribution(distRes.data);
      }

      if (usersRes.success && usersRes.data) {
        setSystemUsers(usersRes.data);
      }

      if (appointmentStatsRes.success && appointmentStatsRes.data) {
        setAppointmentStats(appointmentStatsRes.data);
      }

      if (growthRes.success && growthRes.data) {
        setSystemGrowth(growthRes.data);
      }

      if (doctorCompRes.success && doctorCompRes.data) {
        setDoctorComparison(doctorCompRes.data);
      }

      if (deptCompRes.success && deptCompRes.data) {
        setDepartmentComparison(deptCompRes.data);
      }

      if (hospitalPerfRes.success && hospitalPerfRes.data) {
        setHospitalPerformance(hospitalPerfRes.data);
      }

      if (hospitalCompRes.success && hospitalCompRes.data) {
        setHospitalComparison(hospitalCompRes.data);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      alert('Failed to load dashboard data. Please check your backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (userId: string) => {
    // Optimistic update
    setSystemUsers(users => 
      users.map(user => 
        user.id === userId 
          ? { ...user, status: user.status === 'Blocked' ? 'Active' : 'Blocked' }
          : user
      )
    );

    // TODO: Call backend API to actually block/unblock the user
    // This would depend on the user's role (patient, doctor, receptionist)
  };

  const handleRemoveUser = async (userId: string) => {
    try {
      // Find the user to determine role
      const user = systemUsers.find(u => u.id === userId);
      if (!user) return;

      // Delete based on role
      if (user.role === 'Patient') {
        await userApi.deleteUser(userId);
      } else if (user.role === 'Doctor') {
        await doctorApi.delete(userId);
      } else if (user.role === 'Receptionist') {
        await receptionistApi.delete(userId);
      }

      // Remove from local state
      setSystemUsers(users => users.filter(user => user.id !== userId));

      // Refresh stats
      fetchDashboardData();
    } catch (error) {
      console.error('Error removing user:', error);
      alert('Failed to remove user. Please try again.');
    }
  };

  const handleLogout = () => {
    // Clear auth data
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    router.push('/login');
  };

  // New: navigate to add doctor page
  const handleAddDoctor = () => {
    router.push('/add-doctor'); // update route if different
  };

  // New: navigate to add receptionist page
  const handleAddReceptionist = () => {
    router.push('/add-receptionist'); // update route if different
  };

  // Use userDistribution from state (fetched from API)
  const userDistributionData = userDistribution.length > 0 
    ? userDistribution 
    : [
        { name: 'Patients', value: 0, color: '#22c55e' },
        { name: 'Doctors', value: 0, color: '#3b82f6' },
        { name: 'Receptionists', value: 0, color: '#a855f7' },
      ];

  // Use real data from state (fetched from API)
  // Get the highest for comparison highlights
  const highestHospital = hospitalComparison.length > 0
    ? hospitalComparison.reduce((max, h) => h.appointments > max.appointments ? h : max, hospitalComparison[0])
    : null;

  const highestDoctor = doctorComparison.length > 0
    ? doctorComparison.reduce((max, d) => d.appointments > max.appointments ? d : max, doctorComparison[0])
    : null;

  const highestDepartment = departmentComparison.length > 0
    ? departmentComparison.reduce((max, d) => d.appointments > max.appointments ? d : max, departmentComparison[0])
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-full mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-blue-600">TCAMS</h1>
              <p className="text-gray-600 text-sm">Admin Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* New buttons for adding doctor / receptionist */}
            <Button variant="ghost" size="sm" onClick={handleAddDoctor} className="flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Doctor</span>
            </Button>

            <Button variant="ghost" size="sm" onClick={handleAddReceptionist} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Receptionist</span>
            </Button>

            <div className="text-right hidden sm:block">
              <p className="text-gray-800 font-medium">Admin User</p>
              <p className="text-gray-500 text-sm">Administrator</p>
            </div>

            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-full mx-auto px-4 py-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Admin Dashboard</h2>

        {/* Stats Cards */}
        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Loading dashboard data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
            <Card className="p-4 bg-blue-50 border-blue-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="text-gray-600 text-sm mb-1">Total Users</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.totalUsers}</p>
                  <p className="text-gray-500 text-xs">System users</p>
                </div>
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </Card>

            <Card className="p-4 bg-green-50 border-green-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="text-gray-600 text-sm mb-1">Total Appointments</p>
                  <p className="text-2xl font-bold text-green-600">{stats.totalAppointments}</p>
                  <p className="text-gray-500 text-xs">All time</p>
                </div>
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </Card>

            <Card className="p-4 bg-purple-50 border-purple-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="text-gray-600 text-sm mb-1">Active Doctors</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.activeDoctors}</p>
                  <p className="text-gray-500 text-xs">Available doctors</p>
                </div>
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
            </Card>

            <Card className="p-4 bg-orange-50 border-orange-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="text-gray-600 text-sm mb-1">Active Patients</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.activePatients}</p>
                  <p className="text-gray-500 text-xs">Registered patients</p>
                </div>
                <Users className="w-6 h-6 text-orange-600" />
              </div>
            </Card>

            <Card className="p-4 bg-teal-50 border-teal-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="text-gray-600 text-sm mb-1">Completion Rate</p>
                  <p className="text-2xl font-bold text-teal-600">{stats.completionRate}%</p>
                  <p className="text-gray-500 text-xs">Appointments completed</p>
                </div>
                <TrendingUp className="w-6 h-6 text-teal-600" />
              </div>
            </Card>
          </div>
        )}

        {!loading && (
          <>
        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* User Distribution Pie Chart */}
          <Card className="p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3">User Distribution</h3>
            <div className="flex items-center justify-center" style={{ height: '200px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={userDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {userDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {userDistributionData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-gray-600 text-xs">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* System Growth */}
          <Card className="p-4 lg:col-span-2">
            <h3 className="text-lg font-bold text-gray-800 mb-3">System Growth (Last 6 Months)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={systemGrowth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="users" stroke="#3b82f6" name="Users" strokeWidth={2} />
                <Line type="monotone" dataKey="appointments" stroke="#22c55e" name="Appointments" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Appointment Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          <Card className="p-4 lg:col-span-2">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Appointment Statistics (Last 6 Months)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={appointmentStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completed" fill="#22c55e" name="Completed" />
                <Bar dataKey="pending" fill="#f59e0b" name="Pending" />
                <Bar dataKey="cancelled" fill="#ef4444" name="Cancelled" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Recent Activity */}
          <Card className="p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Recent System Activity</h3>
            <div className="space-y-3 max-h-[220px] overflow-y-auto">
              <div className="flex items-start gap-2 pb-2 border-b">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-800 text-xs">New patient registered</p>
                  <p className="text-gray-500 text-xs">Ishaan Verma - 5 mins ago</p>
                </div>
              </div>
              <div className="flex items-start gap-2 pb-2 border-b">
                <Clock className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-800 text-xs">Appointment completed</p>
                  <p className="text-gray-500 text-xs">Dr. Priya Nair - 15 mins ago</p>
                </div>
              </div>
              <div className="flex items-start gap-2 pb-2 border-b">
                <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-800 text-xs">User account blocked</p>
                  <p className="text-gray-500 text-xs">Neha Gupta - 1 hour ago</p>
                </div>
              </div>
              <div className="flex items-start gap-2 pb-2 border-b">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-800 text-xs">New doctor onboarded</p>
                  <p className="text-gray-500 text-xs">Dr. Rajesh Kumar - 2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-2 pb-2 border-b">
                <Users className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-800 text-xs">Receptionist added</p>
                  <p className="text-gray-500 text-xs">Amit Kapoor - 3 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-800 text-xs">System backup completed</p>
                  <p className="text-gray-500 text-xs">Automated - 4 hours ago</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Performance Comparison Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Hospital Comparison */}
          <Card className="p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Hospital Performance Comparison</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={hospitalComparison} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="appointments" fill="#3b82f6" name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded">
              <p className="text-xs text-gray-700">
                <strong className="text-blue-600">Highest:</strong> {highestHospital ? `${highestHospital.name} with ${highestHospital.appointments} appointments` : 'No data'}
              </p>
            </div>
          </Card>

          {/* Doctor Comparison */}
          <Card className="p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Top Doctors by Appointments</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={doctorComparison} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="appointments" fill="#22c55e" name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded">
              <p className="text-xs text-gray-700">
                <strong className="text-green-600">Highest:</strong> {highestDoctor ? `${highestDoctor.name} with ${highestDoctor.appointments} appointments` : 'No data'}
              </p>
            </div>
          </Card>

          {/* Department Comparison */}
          <Card className="p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Department Activity Comparison</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={departmentComparison} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="appointments" fill="#f59e0b" name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 p-2 bg-orange-50 border border-orange-200 rounded">
              <p className="text-xs text-gray-700">
                <strong className="text-orange-600">Highest:</strong> {highestDepartment ? `${highestDepartment.name} with ${highestDepartment.appointments} appointments` : 'No data'}
              </p>
            </div>
          </Card>
        </div>

        {/* Hospital Performance & System Users */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Hospital Performance */}
          <Card className="p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Hospital Performance</h3>
            <div className="space-y-3">
              {hospitalPerformance.map((hospital, index) => (
                <div key={index} className="border rounded-lg p-3 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Hospital className="w-4 h-4 text-blue-600" />
                      <p className="text-gray-800 text-sm font-medium">{hospital.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-orange-600 text-sm font-medium">★ {hospital.satisfaction}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <p className="text-gray-600">{hospital.patients} active patients</p>
                    <Progress value={(hospital.patients / 100) * 100} className="h-1 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* System Users - User Management */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-800">User Management</h3>
              <div className="flex items-center gap-2">
                {/* Small quick action buttons inside the card */}
                <Button variant="ghost" size="sm" onClick={handleAddDoctor} className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Doctor</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={handleAddReceptionist} className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Receptionist</span>
                </Button>
              </div>
            </div>

            <div className="space-y-2 max-h-[280px] overflow-y-auto">
              {systemUsers.map((user) => (
                <div 
                  key={user.id} 
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800 text-sm font-medium truncate">{user.name}</p>
                    <p className="text-gray-500 text-xs truncate">{user.email}</p>
                    {user.specialty && (
                      <p className="text-gray-400 text-xs truncate">{user.specialty}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <Badge 
                      variant={user.status === 'Active' ? 'default' : 'secondary'}
                      className={user.status === 'Active' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}
                    >
                      {user.status}
                    </Badge>
                    <Badge 
                      variant="outline"
                      className={
                        user.role === 'Doctor' 
                          ? 'bg-blue-50 text-blue-700 border-blue-200' 
                          : user.role === 'Receptionist'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-green-50 text-green-700 border-green-200'
                      }
                    >
                      {user.role}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBlockUser(user.id)}
                      className="h-7 px-2"
                    >
                      <Shield className="w-3 h-3 mr-1" />
                      <span className="hidden sm:inline">{user.status === 'Blocked' ? 'Unblock' : 'Block'}</span>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove User</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to remove <strong>{user.name}</strong> from the system? 
                            This action cannot be undone and will permanently delete their account and all associated data.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleRemoveUser(user.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Remove User
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
        </>
        )}
      </main>
    </div>
  );
}
