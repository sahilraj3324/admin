# TCAMS Admin Portal - Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api
```

### 3. Run Development Server
```bash
npm run dev
```

The admin portal will be available at: **http://localhost:3000**

---

## 📋 Features Implemented

### ✅ **Authentication**
- Admin login with role validation
- JWT token-based authentication
- Secure session management
- Auto-redirect to login if not authenticated

### ✅ **Dashboard Statistics**
- **Total Users** - All system users (patients, doctors, receptionists)
- **Total Appointments** - All appointments in the system
- **Active Doctors** - Currently active doctors
- **Active Patients** - Registered patients
- **Completion Rate** - Percentage of completed appointments

### ✅ **Interactive Charts**
- **User Distribution Pie Chart** - Visual breakdown by role
- **System Growth Line Chart** - 6-month user and appointment trends
- **Appointment Statistics Bar Chart** - Completed, pending, cancelled
- **Hospital Performance Comparison** - Appointments by hospital
- **Top Doctors Comparison** - Most active doctors
- **Department Activity Comparison** - Busiest departments

### ✅ **User Management**
- View all system users with role badges
- Status indicators (Active/Blocked)
- **Block/Unblock** users
- **Delete** users with confirmation dialog
- Role-specific information display
- Real-time updates

### ✅ **Recent Activity Feed**
- System events tracking
- Timestamp display
- Color-coded activity types
- Scrollable activity list

### ✅ **Hospital Performance**
- Patient count tracking
- Satisfaction ratings
- Progress visualization

---

## 🔌 API Integration

The admin portal integrates with the following backend APIs:

### **User API**
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/login` - Admin login
- `POST /api/users/logout` - Logout

### **Doctor API**
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor by ID
- `POST /api/doctors` - Create doctor
- `PUT /api/doctors/:id` - Update doctor
- `DELETE /api/doctors/:id` - Delete doctor

### **Appointment API**
- `GET /api/appointments` - Get all appointments
- `GET /api/appointments/patient/:id` - Get by patient
- `GET /api/appointments/doctor/:id` - Get by doctor
- `PATCH /api/appointments/:id/status` - Update status
- `DELETE /api/appointments/:id` - Delete appointment

### **Patient API**
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### **Receptionist API**
- `GET /api/receptionist` - Get all receptionists
- `GET /api/receptionist/:id` - Get by ID
- `POST /api/receptionist` - Create receptionist
- `PUT /api/receptionist/:id` - Update receptionist
- `DELETE /api/receptionist/:id` - Delete receptionist

---

## 📱 Pages

### **Login Page** (`/login`)
- Admin email/password authentication
- Role validation (admin only)
- Error handling
- Secure cookie-based sessions

### **Dashboard** (`/dashboard`)
- Comprehensive statistics overview
- Multiple interactive charts
- User management interface
- Real-time data updates

---

## 🎨 UI Components

All UI components are built with **shadcn/ui** and **Tailwind CSS**:

- `Button` - Multiple variants (default, outline, destructive)
- `Card` - Container components
- `Badge` - Status indicators
- `Progress` - Progress bars
- `Alert Dialog` - Confirmation modals
- Custom charts with **Recharts**

---

## 🔒 Security

- ✅ JWT token authentication
- ✅ HTTP-only cookies
- ✅ Role-based access control (admin only)
- ✅ CORS enabled for API requests
- ✅ Secure password handling

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Hooks
- **API Client**: Fetch API with credentials

---

## 📦 Dependencies

```json
{
  "lucide-react": "^0.x.x",
  "recharts": "^2.x.x",
  "date-fns": "^3.x.x",
  "react-day-picker": "^9.x.x",
  "@radix-ui/react-dialog": "^1.x.x",
  "@radix-ui/react-scroll-area": "^1.x.x",
  "@radix-ui/react-select": "^2.x.x",
  "@radix-ui/react-slot": "^1.x.x",
  "@radix-ui/react-alert-dialog": "^1.x.x",
  "@radix-ui/react-progress": "^1.x.x",
  "class-variance-authority": "^0.x.x",
  "clsx": "^2.x.x",
  "tailwind-merge": "^2.x.x"
}
```

---

## 🚦 Getting Started Checklist

1. ✅ Install dependencies
2. ✅ Configure `.env.local` with API URL
3. ✅ Ensure backend is running on port 4000
4. ✅ Create an admin user in the database
5. ✅ Start the development server
6. ✅ Navigate to http://localhost:3000
7. ✅ Login with admin credentials

---

## 🔧 Troubleshooting

### **Cannot connect to API**
- Verify backend is running: `http://localhost:4000`
- Check `.env.local` has correct `NEXT_PUBLIC_API_BASE_URL`
- Ensure CORS is enabled in backend

### **Login fails**
- Verify user role is `admin` in database
- Check JWT token configuration in backend
- Ensure cookies are enabled in browser

### **Charts not loading**
- Check browser console for errors
- Verify API responses contain valid data
- Ensure Recharts dependencies are installed

---

## 📧 Support

For issues or questions, please contact the development team.

---

**Built with ❤️ for TCAMS Medical Management System**

