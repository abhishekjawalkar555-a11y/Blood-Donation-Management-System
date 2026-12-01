
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ allowedRole, children }) {
  const token = sessionStorage.getItem('authToken');
  const storedUser = sessionStorage.getItem('authUser');

  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    user = null;
  }

  // Check whether the user is logged in
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Check whether the user's role is allowed
  if (user.role !== allowedRole) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
