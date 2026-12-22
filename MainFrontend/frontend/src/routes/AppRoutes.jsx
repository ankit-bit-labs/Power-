import { Fragment } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { WORKSPACES, getDashboardPath } from '../utils/constants.js';
import ProtectedRoute from './ProtectedRoute.jsx';
import RoleRoute from './RoleRoute.jsx';

// Auth pages
import Login from '../pages/auth/Login.jsx';
import ForgotPassword from '../pages/auth/ForgotPassword.jsx';
import Unauthorized from '../pages/auth/Unauthorized.jsx';
import NotFound from '../pages/auth/NotFound.jsx';

// Shared pages
import Profile from '../pages/shared/Profile.jsx';
import Notifications from '../pages/shared/Notifications.jsx';
import Settings from '../pages/shared/Settings.jsx';

// Authority pages
import AuthorityDashboard from '../pages/authority/AuthorityDashboard.jsx';
import UserManagement from '../pages/authority/UserManagement.jsx';
import RoleManagement from '../pages/authority/RoleManagement.jsx';
import DashboardManagement from '../pages/authority/DashboardManagement.jsx';
import SystemSettings from '../pages/authority/SystemSettings.jsx';
import AuthorityWorkspace from '../pages/workspaces/AuthorityWorkspace.jsx';

// Analytics pages
import AnalyticsDashboard from '../pages/analytics/AnalyticsDashboard.jsx';
import ConsumptionAnalytics from '../pages/analytics/ConsumptionAnalytics.jsx';
import PeakDemand from '../pages/analytics/PeakDemand.jsx';
import FraudAnalysis from '../pages/analytics/FraudAnalysis.jsx';
import FaultAnalysis from '../pages/analytics/FaultAnalysis.jsx';
import Reports from '../pages/analytics/Reports.jsx';
import AnalyticsWorkspace from '../pages/workspaces/AnalyticsWorkspace.jsx';

// Consumer pages
import ConsumerDashboard from '../pages/consumer/ConsumerDashboard.jsx';
import MyConsumption from '../pages/consumer/MyConsumption.jsx';
import ConsumptionHistory from '../pages/consumer/ConsumptionHistory.jsx';
import MyBills from '../pages/consumer/MyBills.jsx';
import MyComplaints from '../pages/consumer/MyComplaints.jsx';
import ConsumerWorkspace from '../pages/workspaces/ConsumerWorkspace.jsx';

// Field worker pages
import FieldWorkerDashboard from '../pages/field-worker/FieldWorkerDashboard.jsx';
import AssignedTasks from '../pages/field-worker/AssignedTasks.jsx';
import MeterInspection from '../pages/field-worker/MeterInspection.jsx';
import FaultReports from '../pages/field-worker/FaultReports.jsx';
import TaskHistory from '../pages/field-worker/TaskHistory.jsx';
import FieldWorkerWorkspace from '../pages/workspaces/FieldWorkerWorkspace.jsx';

// Grievance agent pages
import GrievanceDashboard from '../pages/grievance-agent/GrievanceDashboard.jsx';
import ComplaintList from '../pages/grievance-agent/ComplaintList.jsx';
import ComplaintDetails from '../pages/grievance-agent/ComplaintDetails.jsx';
import ComplaintAssignment from '../pages/grievance-agent/ComplaintAssignment.jsx';
import ComplaintAnalytics from '../pages/grievance-agent/ComplaintAnalytics.jsx';
import GrievanceWorkspace from '../pages/workspaces/GrievanceWorkspace.jsx';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }
  return <Navigate to="/login" replace />;
}

function GuestRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }
  return children;
}

/**
 * Single source of truth for every workspace route. Each workspace is protected
 * by RoleRoute with the roles declared in WORKSPACES (Authority always passes).
 * Wrapper page modules re-export the shared workspace container, so navigating
 * between sub-pages keeps the embedded legacy dashboard mounted.
 */
const WORKSPACE_ROUTES = [
  {
    base: WORKSPACES.authority.basePath,
    home: WORKSPACES.authority.homePath,
    allowedRoles: WORKSPACES.authority.allowedRoles,
    pages: [
      { path: '/authority/dashboard', element: <AuthorityWorkspace /> },
      { path: '/authority/overview', element: <AuthorityDashboard /> },
      { path: '/authority/users', element: <UserManagement /> },
      { path: '/authority/roles', element: <RoleManagement /> },
      { path: '/authority/dashboard-management', element: <DashboardManagement /> },
      { path: '/authority/system-settings', element: <SystemSettings /> },
      { path: '/authority/smart-meters', element: <AuthorityWorkspace /> },
      { path: '/authority/analytics', element: <AuthorityWorkspace /> },
      { path: '/authority/complaints', element: <AuthorityWorkspace /> },
      { path: '/authority/submit', element: <AuthorityWorkspace /> },
      { path: '/authority/map', element: <AuthorityWorkspace /> },
      { path: '/authority/divisions', element: <AuthorityWorkspace /> },
      { path: '/authority/consumers', element: <AuthorityWorkspace /> },
      { path: '/authority/reports', element: <AuthorityWorkspace /> },
      { path: '/authority/access', element: <AuthorityWorkspace /> },
    ],
  },
  {
    base: WORKSPACES.analytics.basePath,
    home: WORKSPACES.analytics.homePath,
    allowedRoles: WORKSPACES.analytics.allowedRoles,
    pages: [
      { path: '/analytics/dashboard', element: <AnalyticsDashboard /> },
      { path: '/analytics/consumption', element: <ConsumptionAnalytics /> },
      { path: '/analytics/deep-analysis', element: <AnalyticsWorkspace /> },
      { path: '/analytics/peak-demand', element: <PeakDemand /> },
      { path: '/analytics/fraud', element: <FraudAnalysis /> },
      { path: '/analytics/faults', element: <FaultAnalysis /> },
      { path: '/analytics/weather', element: <AnalyticsWorkspace /> },
      { path: '/analytics/reports', element: <Reports /> },
      { path: '/analytics/settings', element: <AnalyticsWorkspace /> },
    ],
  },
  {
    base: WORKSPACES.consumer.basePath,
    home: WORKSPACES.consumer.homePath,
    allowedRoles: WORKSPACES.consumer.allowedRoles,
    pages: [
      { path: '/consumer/dashboard', element: <ConsumerDashboard /> },
      { path: '/consumer/consumption', element: <MyConsumption /> },
      { path: '/consumer/history', element: <ConsumptionHistory /> },
      { path: '/consumer/bills', element: <MyBills /> },
      { path: '/consumer/complaints', element: <MyComplaints /> },
      { path: '/consumer/notifications', element: <ConsumerWorkspace /> },
      { path: '/consumer/account', element: <ConsumerWorkspace /> },
      { path: '/consumer/language', element: <ConsumerWorkspace /> },
    ],
  },
  {
    base: WORKSPACES.fieldWorker.basePath,
    home: WORKSPACES.fieldWorker.homePath,
    allowedRoles: WORKSPACES.fieldWorker.allowedRoles,
    pages: [
      { path: '/field-worker/dashboard', element: <FieldWorkerDashboard /> },
      { path: '/field-worker/tasks', element: <AssignedTasks /> },
      { path: '/field-worker/inspection', element: <MeterInspection /> },
      { path: '/field-worker/faults', element: <FaultReports /> },
      { path: '/field-worker/history', element: <TaskHistory /> },
      { path: '/field-worker/location', element: <FieldWorkerWorkspace /> },
      { path: '/field-worker/messages', element: <FieldWorkerWorkspace /> },
      { path: '/field-worker/support', element: <FieldWorkerWorkspace /> },
      { path: '/field-worker/profile', element: <FieldWorkerWorkspace /> },
    ],
  },
  {
    base: WORKSPACES.grievanceAgent.basePath,
    home: WORKSPACES.grievanceAgent.homePath,
    allowedRoles: WORKSPACES.grievanceAgent.allowedRoles,
    pages: [
      { path: '/grievance/dashboard', element: <GrievanceDashboard /> },
      { path: '/grievance/complaints', element: <ComplaintList /> },
      { path: '/grievance/complaints/:complaintId', element: <ComplaintDetails /> },
      { path: '/grievance/transformers', element: <GrievanceWorkspace /> },
      { path: '/grievance/divisions', element: <GrievanceWorkspace /> },
      { path: '/grievance/map', element: <GrievanceWorkspace /> },
      { path: '/grievance/assign', element: <ComplaintAssignment /> },
      { path: '/grievance/employees', element: <GrievanceWorkspace /> },
      { path: '/grievance/transfers', element: <GrievanceWorkspace /> },
      { path: '/grievance/reports', element: <ComplaintAnalytics /> },
      { path: '/grievance/settings', element: <GrievanceWorkspace /> },
    ],
  },
];

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <GuestRoute>
            <ForgotPassword />
          </GuestRoute>
        }
      />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Every authenticated page shares the single DashboardLayout shell. */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />

          {WORKSPACE_ROUTES.map((group) => (
            <Fragment key={group.base}>
              <Route
                path={group.base}
                element={
                  <RoleRoute allowedRoles={group.allowedRoles}>
                    <Navigate to={group.home} replace />
                  </RoleRoute>
                }
              />
              {group.pages.map((page) => (
                <Route
                  key={page.path}
                  path={page.path}
                  element={
                    <RoleRoute allowedRoles={group.allowedRoles}>{page.element}</RoleRoute>
                  }
                />
              ))}
              {/* Unknown sub-paths inside an allowed workspace fall back to its home page. */}
              <Route
                path={`${group.base}/*`}
                element={
                  <RoleRoute allowedRoles={group.allowedRoles}>
                    <Navigate to={group.home} replace />
                  </RoleRoute>
                }
              />
            </Fragment>
          ))}
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
