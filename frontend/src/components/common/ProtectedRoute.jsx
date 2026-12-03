import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, token, loading, initChecked } = useSelector((state) => state.auth);
  const location = useLocation();

  // If loading and initial auth status hasn't resolved yet
  if (loading && !initChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Not authenticated or unapproved recruiter
  if ((!token && !user) || (user?.role === 'recruiter' && user?.approvalStatus && user.approvalStatus !== 'approved')) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role authorization
  if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
    // If logged in as wrong role, redirect to their role's home dashboard
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'recruiter') return <Navigate to="/recruiter" replace />;
    return <Navigate to="/candidate" replace />;
  }

  return children;
}
