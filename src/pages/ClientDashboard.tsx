import { useState } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { PatientForm } from '../components/PatientForm';
import { BillingForm } from '../components/BillingForm';
import { PatientList } from '../components/PatientList';
import { BillingList } from '../components/BillingList';
import { Patient } from '../types';

export const ClientDashboard = () => {
  const { currentUser, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'patients' | 'billing'>('patients');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>ClinTech<span>Billing</span></h1>
        <div className="user-info">
          <span>{currentUser?.email}</span>
          <button onClick={signOut} className="btn-secondary">Sign Out</button>
        </div>
      </header>

      <div className="tabs">
        <button 
          className={activeTab === 'patients' ? 'active' : ''} 
          onClick={() => setActiveTab('patients')}
        >
          Patients
        </button>
        <button 
          className={activeTab === 'billing' ? 'active' : ''} 
          onClick={() => setActiveTab('billing')}
        >
          Billing
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'patients' && (
          <div className="patients-section">
            <div className="section-card">
              <h2>Add Patient</h2>
              <PatientForm clientId={currentUser!.uid} />
            </div>
            <div className="section-card">
              <h2>Your Patients</h2>
              <PatientList clientId={currentUser!.uid} onSelectPatient={setSelectedPatient} />
            </div>
          </div>
        )}

        {activeTab === 'billing' && (
          <div className="billing-section">
            <div className="section-card">
              <h2>Add Billing</h2>
              <BillingForm clientId={currentUser!.uid} selectedPatient={selectedPatient} />
            </div>
            <div className="section-card">
              <h2>Your Billing Records</h2>
              <BillingList clientId={currentUser!.uid} isAdmin={false} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
