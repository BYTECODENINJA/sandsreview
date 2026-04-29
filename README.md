# Makueni Sand Mining Management System - Official Documentation

## 1. Introduction & Overview

The Makueni Sand Mining Management System is a comprehensive web-based platform designed to facilitate the tracking, monitoring, and management of sand mining operations within Makueni. The platform bridges the gap between the public, environmental officers, and administrators, providing a structured approach to environmental oversight and resource management.

### Primary Objectives

- **Transparency**: Provide the public with clear visualization of approved sand mining sites and official activities.
- **Reporting & Accountability**: Empower citizens to anonymously or publicly report illegal sand mining operations.
- **Operational Management**: Equip environmental officers and system administrators with robust tools to track activities, manage personnel, review submitted reports, and enforce environmental regulations.

### Key User Roles

1. **Public Users**: General visitors who can view approved sites on interactive maps, read official blogs, contact adminstrator and submit reports regarding unauthorized activities.
2. **Environmental Officers**: Authorized personnel who monitor field activities, review public reports, update site statuses, and coordinate on-ground enforcement.
3. **Administrators (Admins)**: Super-users responsible for system configuration, user and officer management, content management (blogs and contacts), and reviewing platform-wide analytics.

---

## 2. Technology Stack

The application is built using React and Node.js.

### Frontend

- **Framework**: React 19 with Vite for fast bundling and development.
- **Language**: TypeScript for robust type-safety.
- **Styling**: Tailwind CSS 4 combined with Radix UI components (via shadcn/ui) for a responsive, accessible, and modern user interface.
- **Routing**: React Router DOM (v7) for seamless client-side navigation.
- **Data Visualization**:
  - **Mapbox GL & react-map-gl**: Interactive map rendering for geographical site tracking.
  - **Recharts**: Charting libraries used within the administrative analytics dashboard.
- **Animations**: Framer Motion and `tw-animate-css` for smooth UI transitions.

### Backend

- **Environment**: Node.js running Express.js.
- **Database ORM**: Prisma ORM for type-safe database access and schema migrations.
- **Database**: MySQL.
- **Authentication**: JWT (JSON Web Tokens) providing stateless, role-based access control.

---

## 3. Application Architecture

### Frontend Architecture

The frontend follows a feature-centric and component-driven directory structure:

- **`src/pages/`**: Contains the top-level views/routes:
  - `Home`, `Blog`, `Contact`, `Legal` (Public views)
  - `Login` (Authentication)
  - `Dashboard` (Standard authenticated users)
  - `OfficerDashboard` (Officer portal)
  - `AdminDashboard` (Administrative portal with multiple sub-modules like `AdminManageSites`, `AdminAnalytics`, `AdminManageOfficers`, etc.)
- **`src/components/`**: Reusable UI components including layout elements (`Navbar`, `Footer`), mapping components, and shadcn/ui base components.
- **`src/lib/`**: Contains core logic, utility functions, API client wrappers, and the `AuthContext` for managing application state.

### Backend Architecture

The backend is structured as a RESTful API service:

- **`prisma/`**: Database schema definitions (`schema.prisma`) and migration files.
- **`src/`**: Contains the core application logic:
  - **Controllers/Routes**: Handling incoming HTTP requests for domains like Auth, Users, Sites, Reports, and Blogs.
  - **Middleware**: For authenticating JWT tokens, role authorization (`adminOnly`, `officerOnly`), and request validation.

---

## 4. Key Features & Workflows

### Public Portal

- **Interactive Site Map**: Users can view the geographical locations of all approved sand mining sites, utilizing Mapbox GL for an intuitive spatial experience.
- **Incident Reporting**: A dedicated `ReportSite` workflow allows users to submit details and evidence of illegal mining activities directly into the system.
- **Information Hub**: Access to the official blog for updates on environmental policies, community guidelines, and success stories.

### Officer Portal

- **Incident Triage**: Officers have a dedicated dashboard to review incoming reports, assess evidence, and mark incidents for further investigation or resolution.
- **Field Monitoring**: Quick access to site details and statuses to aid in daily environmental patrols and enforcement actions.

### Administrative Portal

The admin dashboard acts as the central nervous system of the platform, offering extensive CRUD (Create, Read, Update, Delete) capabilities:

- **System Analytics (`AdminAnalytics`)**: High-level dashboards visualizing reporting trends, active sites, and officer activity.
- **Site Management (`AdminManageSites`)**: Tools to add, edit, or decommission registered sand mining sites.
- **Personnel Management (`AdminManageOfficers`, `AdminManageUsers`)**: Inviting, activating, or deactivating officer accounts and managing public users.
- **Report & Content Management (`AdminManageReports`, `AdminManageBlogs`)**: Overseeing the resolution lifecycle of submitted reports and publishing official blog content.

---

## 5. Setup & Development Guide

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **MySQL Server**
- **Git**

### Database & Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Environment Configuration**:
   Create a `.env` file in the `backend` directory matching the `.env.example`:
   ```env
   NODE_ENV=development
   PORT=5000
   API_BASE_URL=http://localhost:5000
   DATABASE_URL=mysql://user:password@localhost:3306/sands_db
   JWT_SECRET=your_super_secret_key
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_SECRET=your_refresh_secret
   JWT_REFRESH_EXPIRES_IN=7d
   CORS_ORIGIN=http://localhost:3000
   ```
4. **Database Initialization**:
   Create the database in MySQL:
   ```sql
   CREATE DATABASE sands_db;
   ```
5. **Run Migrations and Seed Data**:
   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```
6. **Start the Development Server**:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to the root directory**:
   ```bash
   cd ..
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Environment Configuration**:
   Ensure you have a `.env` file (if necessary for Mapbox tokens or API base URLs):
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_MAPBOX_TOKEN=your_mapbox_public_token
   ```
4. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   The frontend will typically be accessible at `http://localhost:3001`.

---

## 6. High-Level API Reference

All backend API requests should be directed to `/api` (e.g., `http://localhost:5000/api`).

- **`/auth/*`**: Authentication endpoints (`/register`, `/login`, `/refresh`, `/logout`).
- **`/users/*`**: Profile management and user administration.
- **`/sites/*`**: CRUD operations for sand mining sites. Public read access, protected write access.
- **`/reports/*`**: Endpoints for submitting reports (public/user) and reviewing them (officer/admin).
- **`/blogs/*`**: Endpoints for content retrieval and publishing.
- **`/upload/*`**: File upload handlers for evidence in reports or blog images.

_For detailed endpoint documentation, please refer to the `/docs` directory within the backend module (if available) or the Postman collection._
