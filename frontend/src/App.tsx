import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BackgroundDecor } from './components/BackgroundDecor';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ManageEvents from './pages/admin/ManageEvents';
import Events from './pages/Events';
import Login from './pages/Login';
import MyBookings from './pages/MyBookings';
import Register from './pages/Register';

export function AppRoutes() {
  return (
    <div className="relative isolate min-h-screen bg-paper bg-grain text-ink dark:bg-inkdeep dark:text-paper transition-colors duration-200">
      <BackgroundDecor />
      <Navbar />
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Events />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events"
            element={
              <ProtectedRoute requireAdmin>
                <ManageEvents />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
