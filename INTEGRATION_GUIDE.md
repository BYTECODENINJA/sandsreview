# Frontend & Backend Integration Guide

## 🎯 Overview

The frontend has been refactored to use the new MySQL backend API instead of Firebase. All data flows through REST endpoints with JWT authentication.

---

## 📋 Changes Made to Frontend

### 1. **AuthContext** (`src/lib/AuthContext.tsx`)

**Old:** Used Firebase Authentication
**New:** Uses REST API with JWT tokens

**Key Changes:**

- Removed Firebase SDK imports
- Added `login(email, password)` method
- Added `register(email, password, name)` method
- Tokens stored in localStorage
- Automatic token refresh on 401

```typescript
// Old: await signInWithPopup(auth, provider)
// New: await login(email, password)
```

### 2. **API Client** (`src/lib/apiClient.ts`)

New centralized API client with:

- ✅ All endpoints (Auth, Sites, Reports, Blogs, Users)
- ✅ Automatic token injection in headers
- ✅ Token refresh on expiration
- ✅ FormData support for file uploads
- ✅ Error handling

**Usage:**

```typescript
// Login
await ApiClient.login(email, password);

// Get sites
const sites = await ApiClient.listSites();

// Create site with image
await ApiClient.createSite(siteData, imageFile);
```

### 3. **useSites Hook** (`src/lib/useSites.ts`)

**Old:** Used Firestore with real-time subscriptions
**New:** Uses REST API with one-time fetch

```typescript
// Old: onSnapshot(query(collection(db, 'sites')))
// New: ApiClient.listSites()
```

### 4. **useAdmin Hook** (`src/lib/useAdmin.ts`)

**Old:** Direct Firestore operations and Firebase Storage
**New:** REST API operations with local file uploads

**Changes:**

- Removed Firebase imports
- Uses ApiClient for all operations
- Automatic data refresh after mutations
- File uploads handled via FormData

---

## 🔧 Setup Instructions

### 1. Backend Startup

```bash
cd backend

# Install dependencies (already done)
npm install

# Setup database
npm run prisma:migrate

# Seed demo data
npm run prisma:seed

# Start server
npm run dev
```

Backend will run on: `http://localhost:5000`

### 2. Frontend Configuration

Frontend .env already has:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Start Frontend

```bash
# In new terminal
npm run dev
```

Frontend will run on: `http://localhost:3000`

---

## 🧪 End-to-End Testing

### Test 1: Registration

1. Go to http://localhost:3000/login
2. Click "Don't have an account? Sign up"
3. Enter:
   - Email: `test@example.com`
   - Password: `SecurePassword123`
   - Name: `Test User`
4. Click "Sign Up"
5. Should redirect to Dashboard

**Expected:**

- ✅ User created in database
- ✅ Tokens stored in localStorage
- ✅ Profile loaded
- ✅ Dashboard accessible

### Test 2: Login

1. Logout if logged in
2. Go to http://localhost:3000/login
3. Enter:
   - Email: `director@example.com`
   - Password: `Director@123`
4. Click "Sign In"

**Expected:**

- ✅ Login successful
- ✅ Redirect to Dashboard
- ✅ Admin menu visible
- ✅ Can access /admin

### Test 3: View Sites

1. Go to http://localhost:3000/
2. Scroll to "Featured Sites"

**Expected:**

- ✅ 5 demo sites displayed
- ✅ Images load
- ✅ Status/condition badges visible

### Test 4: View Site Details

1. Click on any site card
2. View detailed page

**Expected:**

- ✅ Full site info loads
- ✅ Photo displays
- ✅ Description visible

### Test 5: Submit Report

1. Go to http://localhost:3000/report
2. Select a site
3. Fill form:
   - Your Name: `John Doe`
   - Issue Type: `Illegal Mining`
   - Message: `Test report`
4. Click "Submit Report"

**Expected:**

- ✅ Report created
- ✅ Success toast shown
- ✅ Can view report in admin dashboard

### Test 6: Admin - Manage Sites

1. Login as director: `director@example.com` / `Director@123`
2. Go to http://localhost:3000/admin
3. Click "Manage Sites"
4. Try:
   - ✅ View all sites
   - ✅ Create new site
   - ✅ Edit site
   - ✅ Delete site

### Test 7: Admin - Manage Reports

1. In admin dashboard, click "Manage Reports"
2. Try:
   - ✅ View all reports
   - ✅ Update status
   - ✅ Add feedback

### Test 8: Admin - Manage Blogs

1. In admin dashboard, click "Manage Blogs"
2. Try:
   - ✅ Create blog post
   - ✅ Upload featured image
   - ✅ Publish blog
   - ✅ Delete blog

---

## 🔍 Debugging

### Check Network Tab (Browser DevTools)

1. Open DevTools (F12)
2. Go to Network tab
3. Perform an action
4. Look for API requests to `http://localhost:5000/api/*`

**Expected:**

- Status 200 for successful requests
- Status 401 if token expired
- Request headers include `Authorization: Bearer {token}`

### Check Console Errors

- **CORS errors**: Backend CORS not configured for frontend origin
- **Network errors**: Backend not running
- **Token errors**: Tokens invalid or expired

### View Browser Storage

1. DevTools → Application/Storage
2. Check `localStorage`:
   - `accessToken` - JWT access token
   - `refreshToken` - JWT refresh token
   - `mockUser` - Only if demo login used

---

## 🐛 Common Issues & Fixes

### "Cannot reach backend"

**Problem:** Frontend can't connect to backend

**Solution:**

1. Verify backend running: `curl http://localhost:5000/health`
2. Check VITE_API_BASE_URL in .env.local
3. Restart frontend dev server

### "Unauthorized" errors after login

**Problem:** Token invalid or expired

**Solution:**

1. Clear localStorage: DevTools → Application → Clear
2. Logout and login again
3. Check backend logs for JWT errors

### "ValidationError" on API calls

**Problem:** Request body format incorrect

**Solution:**

1. Check request payload in Network tab
2. Verify field names match backend schema
3. Ensure correct data types (e.g., uuid for IDs)

### File uploads not working

**Problem:** Images not uploading

**Solution:**

1. Check file size < 5MB
2. Verify format is JPEG, PNG, or WebP
3. Check `/uploads` directory exists on backend
4. View backend logs for upload errors

---

## 📱 Role-Based Access

### STEWARD (Regular User)

- ✅ View all sites
- ✅ View published blogs
- ✅ Submit reports
- ✅ View own reports
- ❌ Create/edit sites
- ❌ Manage users

### WARDEN (Officer)

- ✅ All STEWARD permissions
- ✅ Add feedback to reports
- ✅ View all reports
- ❌ Update report status
- ❌ Delete reports

### DIRECTOR (Admin)

- ✅ All WARDEN permissions
- ✅ Create/edit/delete sites
- ✅ Create/edit/delete blogs
- ✅ Update report status
- ✅ Manage users
- ✅ Delete reports

---

## 🔐 Token Management

### Access Token

- **Lifespan**: 15 minutes
- **Usage**: Sent in every protected request header
- **Header**: `Authorization: Bearer {token}`

### Refresh Token

- **Lifespan**: 7 days
- **Usage**: Get new access token when it expires
- **Storage**: localStorage (httpOnly in production)

### Automatic Refresh

When access token expires (401 response):

1. ApiClient uses refresh token
2. Gets new access token
3. Retries original request
4. User doesn't notice interruption

---

## 🚀 Production Considerations

### Before Deployment

1. **Environment Variables**
   - Change `JWT_SECRET` to strong random value
   - Change `JWT_REFRESH_SECRET`
   - Update `CORS_ORIGIN` to frontend domain
   - Set `NODE_ENV=production`

2. **Database**
   - Use RDS or managed database
   - Enable automated backups
   - Use strong password
   - Enable SSL connections

3. **Secrets Management**
   - Use environment variables
   - Never commit .env files
   - Rotate secrets regularly

4. **API Security**
   - Enable HTTPS
   - Rate limiting on auth endpoints
   - Input validation
   - SQL injection protection (via Prisma)

5. **Frontend**
   - Remove mock login option
   - Update API_BASE_URL to production domain
   - Enable production build optimizations

---

## 📚 API Documentation

See `backend/SETUP_GUIDE.md` and `backend/TESTING_GUIDE.md` for detailed API reference.

---

## ✅ Final Checklist

- [ ] Backend running on port 5000
- [ ] Frontend .env has VITE_API_BASE_URL
- [ ] MySQL database setup and migrations run
- [ ] Demo data seeded
- [ ] Can register new user
- [ ] Can login with demo account
- [ ] Can view sites and reports
- [ ] Admin can create/edit/delete items
- [ ] File uploads working
- [ ] Token refresh working
- [ ] No console errors
- [ ] All tests passing

**Ready for production!** 🎉
