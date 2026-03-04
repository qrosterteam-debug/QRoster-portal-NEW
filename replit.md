# QRoster - Replit.md

## Overview

QRoster is a mobile-first attendance management application built for a Philippine high school classroom (Section 12-Nickel). It allows teachers to take and manage daily attendance, and students to view their own records. The app supports three user roles: **teacher**, **student**, and **admin**.

Key features:
- Role-based login (teacher, student, admin)
- Daily attendance tracking with status options: present, absent, late
- Student roster browsing with gender-based filtering
- Admin dashboard for user management and attendance oversight
- Profile view for both teachers and students
- Offline-first design using AsyncStorage for most data

The app runs as a React Native (Expo) mobile application with an Express.js backend server. However, most core functionality (auth, attendance) currently runs client-side using AsyncStorage, not the server.

---

## User Preferences

Preferred communication style: Simple, everyday language.

---

## System Architecture

### Frontend (Mobile App)
- **Framework**: React Native with Expo (SDK ~54), using the new architecture (`newArchEnabled: true`)
- **Router**: `expo-router` (file-based routing, similar to Next.js). Routes live in the `app/` directory.
- **Navigation structure**:
  - `/login` — login screen for teachers and students
  - `/signup` — registration screen
  - `/admin-login` — admin password entry (modal)
  - `/admin` — admin dashboard
  - `/(tabs)/` — main tab layout for logged-in users (Home, Students, Attendance, Profile)
- **State Management**: React Context (`AuthContext`) for auth state, TanStack React Query for server data fetching
- **Styling**: React Native `StyleSheet`, with `expo-linear-gradient`, `expo-blur`, and `expo-glass-effect` for visual effects. DepEd-themed color palette (blue, gold, red).
- **UI Components**: `@expo/vector-icons` (Ionicons, MaterialCommunityIcons), custom components in `components/`

### Authentication
- Auth state is managed in `contexts/AuthContext.tsx`
- Users are stored locally in **AsyncStorage** under `@users_db`
- Session is persisted in AsyncStorage under `@auth_user`
- Three roles:
  - **Teacher**: registers with a special admin code (`DEPED2025`), default account included
  - **Student**: registers with a student ID from the hardcoded roster
  - **Admin**: logs in with a hardcoded password (`admin2025`)
- Route protection is enforced in `app/_layout.tsx` using `useSegments` and `useEffect`

### Attendance System
- Attendance records are stored in AsyncStorage under `@attendance_records`
- Data structure: `{ [date]: { [studentId]: "present" | "absent" | "late" } }`
- Date keys use `YYYY-MM-DD` format (Philippines locale display)
- Teachers mark attendance; students can view their own records

### Student Data
- The student roster is **hardcoded** in `data/students.ts` (40 students, section 12-Nickel)
- Student IDs use `M001–M028` for males and `F001–F012` for females
- Gender is tracked and used for filtering and avatar coloring

### Backend (Express Server)
- Lives in `server/index.ts`, served alongside the app
- Currently minimal — `server/routes.ts` has no application routes yet
- `server/storage.ts` has a `MemStorage` class implementing a simple in-memory user store (not yet wired to the app)
- CORS is configured to allow Replit dev domains and localhost
- The server also serves a static HTML landing page

### Database (Drizzle + PostgreSQL)
- `shared/schema.ts` defines a `users` table with Drizzle ORM for PostgreSQL
- `drizzle.config.ts` reads `DATABASE_URL` from environment
- Migrations output to `./migrations`
- **Note**: The database schema exists but is NOT currently used by the app — auth and data are stored in AsyncStorage. This is a future integration point.

### Cross-Platform Support
- Targets iOS, Android, and Web
- `KeyboardAwareScrollViewCompat` wraps platform differences for keyboard handling
- Tab bar uses native liquid glass tabs on supported iOS versions, falls back to classic Expo `Tabs` elsewhere

---

## External Dependencies

### Core Framework
- **Expo** (~54.0.27) — build tooling, device APIs, OTA updates
- **React Native** (0.81.5) — mobile rendering
- **expo-router** (~6.0.17) — file-based navigation

### UI & Visual
- `expo-linear-gradient` — gradient backgrounds and buttons
- `expo-blur` — blur effects on tab bars
- `expo-glass-effect` — liquid glass UI on iOS 26+
- `@expo/vector-icons` — icon sets (Ionicons, MaterialCommunityIcons, Feather)
- `@expo-google-fonts/inter` — Inter font family
- `react-native-reanimated` — animations
- `react-native-gesture-handler` — touch gestures
- `react-native-safe-area-context` — safe area insets
- `react-native-screens` — native screen containers
- `react-native-svg` — SVG support

### Data & Storage
- `@react-native-async-storage/async-storage` (2.2.0) — local persistent storage (primary data store currently)
- `drizzle-orm` (^0.39.3) — ORM for PostgreSQL (schema defined, not yet wired)
- `drizzle-zod` — Zod schema generation from Drizzle tables
- `pg` (^8.16.3) — PostgreSQL client for Node.js
- `@tanstack/react-query` (^5.83.0) — server state management and caching

### Backend
- `express` (^5.0.1) — HTTP server
- `http-proxy-middleware` (^3.0.5) — proxying support

### Device APIs
- `expo-haptics` — haptic feedback on interactions
- `expo-image-picker` — photo selection
- `expo-location` — GPS location access
- `expo-constants` — device/environment constants

### Development Tools
- `drizzle-kit` — database migration CLI
- `tsx` — TypeScript execution for server dev
- `esbuild` — server bundling for production
- `patch-package` — applying patches to node_modules
- `eslint-config-expo` — linting rules