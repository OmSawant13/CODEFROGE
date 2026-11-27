import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import Spinner from '../common/Spinner';

export default function RoleRoute({ allowedRoles = [], requireApprovedContestManager = false }) {
  const { user, isAuthenticated, initializing } = useSelector((state) => state.auth);

  if (initializing) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner label="Checking permissions..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const hasRole = allowedRoles.includes(user.role);
  const contestManagerAllowed =
    !requireApprovedContestManager ||
    user.role !== 'contest_manager' ||
    user.contestManagerApproved;

  if (!hasRole || !contestManagerAllowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
