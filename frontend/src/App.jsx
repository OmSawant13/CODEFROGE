import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleRoute from './components/auth/RoleRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import ProblemsPage from './pages/ProblemsPage';
import ProblemWorkspacePage from './pages/ProblemWorkspacePage';
import SubmissionsPage from './pages/SubmissionsPage';
import ProfilePage from './pages/ProfilePage';
import LeaderboardPage from './pages/LeaderboardPage';
import ContestsPage from './pages/ContestsPage';
import ContestDetailPage from './pages/ContestDetailPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProblemFormPage from './pages/ProblemFormPage';
import ContestCreatePage from './pages/ContestCreatePage';
import SprintsPage from './pages/SprintsPage';
import SprintDetailPage from './pages/SprintDetailPage';
import ConceptPage from './pages/ConceptPage';
import DayLessonPage from './pages/DayLessonPage';
import { restoreSession } from './store/slices/authSlice';
import { syncThemeFromSystemOrStorage } from './store/slices/themeSlice';

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSync = () => dispatch(syncThemeFromSystemOrStorage());
    mediaQuery.addEventListener('change', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      mediaQuery.removeEventListener('change', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [dispatch]);

  return (
    <Routes>
      {/* Full-viewport problem workspace (has its own top bar) */}
      <Route path="/problems/:slug" element={<ProblemWorkspacePage />} />

      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/sprint" element={<SprintsPage />} />
        <Route path="/sprint/:id" element={<SprintDetailPage />} />
        <Route path="/sprint/:id/learn/:conceptId" element={<ConceptPage />} />
        <Route path="/sprint/:id/learn/:conceptId/day/:day" element={<DayLessonPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/contests" element={<ContestsPage />} />
        <Route path="/contests/:id" element={<ContestDetailPage />} />
        <Route path="/u/:username" element={<ProfilePage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/submissions" element={<SubmissionsPage />} />
        </Route>

        <Route element={<RoleRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/problems/new" element={<ProblemFormPage />} />
          <Route path="/admin/problems/:slug/edit" element={<ProblemFormPage />} />
        </Route>

        <Route
          element={
            <RoleRoute
              allowedRoles={['admin', 'contest_manager']}
              requireApprovedContestManager
            />
          }
        >
          <Route path="/admin/contests/new" element={<ContestCreatePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
