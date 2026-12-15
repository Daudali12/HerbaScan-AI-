import { AlertCircle, LoaderCircle } from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import BrowserReminderManager from './components/BrowserReminderManager';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import AllergyProfile from './pages/AllergyProfile';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Prescription from './pages/Prescription';
import Register from './pages/Register';
import ScanDashboard from './pages/ScanDashboard';

function PageLoading() {
  return <div className="state-screen"><LoaderCircle className="spin" size={27} /><p>Restoring your profile…</p></div>;
}

function SessionRecovery() {
  const { authError, refreshUser } = useAuth();
  return (
    <main className="state-screen state-error">
      <AlertCircle size={27} />
      <h1>We couldn’t verify your session.</h1>
      <p>{authError}</p>
      <button className="button button-primary" onClick={refreshUser}>Try again</button>
    </main>
  );
}

function ProtectedRoute({ children }) {
  const { user, token, loading, authError } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoading />;
  if (authError && token) return <SessionRecovery />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <PageLoading />;
  if (user) return <Navigate to="/scan" replace />;

  return children;
}

function AppLayout() {
  return (
    <>
      <Navbar />
      <div className="app-content">
        <BrowserReminderManager />
        <Routes>
          <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/scan" element={<ProtectedRoute><ScanDashboard /></ProtectedRoute>} />
          <Route path="/allergies" element={<ProtectedRoute><AllergyProfile /></ProtectedRoute>} />
          <Route path="/prescription" element={<ProtectedRoute><Prescription /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <footer className="site-footer"><span>© {new Date().getFullYear()} HerbaScan AI</span><span>Care begins with knowing your skin.</span></footer>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}