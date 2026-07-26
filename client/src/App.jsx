/**
 * App.jsx
 *
 * Root application component. Sets up:
 *  - React Router for client-side navigation
 *  - AuthProvider so all child components can access auth state
 *  - Toaster for global toast notifications (react-hot-toast)
 *  - Route definitions with placeholder ProtectedRoute (Step 2 will fill this in)
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

// Pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import ListingDetailPage from './pages/ListingDetailPage'
import ProfilePage from './pages/ProfilePage'
import ChatPage from './pages/ChatPage'

/**
 * ProtectedRoute — wraps routes that require login.
 * STUB: Currently allows all access. In Step 2 this will redirect
 * unauthenticated users to /login.
 */
function ProtectedRoute({ children }) {
  // const { user, loading } = useAuth()
  // if (loading) return <div>Loading...</div>
  // if (!user) return <Navigate to="/login" replace />
  return children
}

/**
 * AppRoutes — defines the full route structure of the app.
 * Wrap protected pages with <ProtectedRoute> to enforce auth.
 */
function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Protected routes — require login */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/listings/:id"
        element={
          <ProtectedRoute>
            <ListingDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile/:userId"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chat/:conversationId"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />

      {/* Catch-all: redirect unknown routes to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

/**
 * App — the top-level component rendered by main.jsx.
 * Wraps everything in AuthProvider and BrowserRouter.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Global toast notifications (success, error, etc.) */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b', // slate-800
              color: '#f1f5f9',       // slate-100
              border: '1px solid #334155', // slate-700
            },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
