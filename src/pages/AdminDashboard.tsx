import { useAuth } from '../auth/AuthProvider';
import { BillingList } from '../components/BillingList';

export const AdminDashboard = () => {
  const { currentUser, signOut } = useAuth();

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>ClinTech<span>Billing</span> <span className="admin-badge">ADMIN</span></h1>
        <div className="user-info">
          <span>{currentUser?.email}</span>
          <button onClick={signOut} className="btn-secondary">Sign Out</button>
        </div>
      </header>

      <div className="admin-content">
        <div className="section-card">
          <h2>All Billing Submissions</h2>
          <BillingList clientId={null} isAdmin={true} />
        </div>
      </div>
    </div>
  );
};
