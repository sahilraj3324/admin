# 🔧 Troubleshooting "Failed to fetch" Error

## ❌ Problem
Getting error: **"Failed to fetch"** when loading the admin dashboard.

---

## ✅ Solution: Start the Backend Server

### **Step 1: Check if Backend is Running**

Open a new terminal and run:
```bash
curl http://localhost:4000/api/users
```

**If you get an error** → Backend is NOT running. Continue to Step 2.

**If you get a response** → Backend IS running. Skip to Step 3 (CORS issue).

---

### **Step 2: Start the Backend Server**

```bash
# Open a NEW terminal window
cd /Users/nuke/Desktop/Dukan/freelance/medical-management/Backend

# Start the backend
npm start
# OR
node index.js
```

**Expected output:**
```
Server is running on http://localhost:4000
Database connected successfully
```

---

### **Step 3: Verify CORS is Enabled**

Check `Backend/index.js` has CORS enabled:

```javascript
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:3000',  // Admin portal
    'http://localhost:5173',  // User portal
    'http://localhost:3001'   // Receptionist portal
  ],
  credentials: true
}));
```

---

### **Step 4: Test Backend Manually**

```bash
# Test if backend is accessible
curl http://localhost:4000/api/users

# Should return JSON response (even if empty array)
```

---

### **Step 5: Restart Admin Portal**

```bash
# In the admin terminal
cd /Users/nuke/Desktop/Dukan/freelance/medical-management/Frontend/admin

# Stop the server (Ctrl+C) and restart
npm run dev
```

---

## 🎯 Quick Checklist

- [ ] Backend server is running on port 4000
- [ ] You can access http://localhost:4000 in browser
- [ ] CORS is enabled in backend for localhost:3000
- [ ] Admin frontend is running on port 3000
- [ ] Browser console shows API connection logs

---

## 🔍 How to Check Backend Status

### **Option 1: Terminal Check**
```bash
# Check if process is running on port 4000
lsof -i :4000
```

### **Option 2: Browser Check**
Open: http://localhost:4000/api/users

You should see:
- JSON response (success) ✅
- OR specific error message (CORS, etc) ⚠️
- NOT "This site can't be reached" ❌

---

## 📊 Testing the Full Stack

### **Terminal 1: Backend**
```bash
cd Backend
npm start
# Should show: Server running on http://localhost:4000
```

### **Terminal 2: Admin Frontend**
```bash
cd Frontend/admin
npm run dev
# Should show: ready started server on 0.0.0.0:3000
```

### **Browser**
1. Open http://localhost:3000
2. Login with admin credentials
3. Check browser console (F12) for logs:
   - `🔌 Admin API connecting to: http://localhost:4000/api`
   - `📡 GET http://localhost:4000/api/users`
   - `✅ Success`

---

## 🚨 Common Errors & Fixes

### **Error: "ECONNREFUSED"**
- **Cause:** Backend not running
- **Fix:** Start backend server

### **Error: "CORS policy"**
- **Cause:** CORS not configured
- **Fix:** Add CORS middleware in backend

### **Error: "Network request failed"**
- **Cause:** Wrong API URL
- **Fix:** Check API_BASE_URL in api.ts

### **Error: "401 Unauthorized"**
- **Cause:** Not logged in or invalid token
- **Fix:** Login again with admin account

---

## 📞 Still Having Issues?

1. Check the browser console (F12 → Console tab)
2. Check the backend terminal for errors
3. Verify database connection in backend
4. Try restarting both servers

---

## ✅ Success Indicators

When everything works, you'll see:
- ✅ Backend console: "Server running on http://localhost:4000"
- ✅ Admin console: `🔌 Admin API connecting to: http://localhost:4000/api`
- ✅ Browser console: Multiple `📡` and `✅ Success` messages
- ✅ Dashboard loads with real data
- ✅ No red errors in console

---

**Once backend is running, the admin dashboard will automatically connect and load all data!** 🎉

