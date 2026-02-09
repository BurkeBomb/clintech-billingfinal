import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../auth/firebase';
import { Patient } from '../types';

interface PatientListProps {
  clientId: string;
  onSelectPatient: (patient: Patient) => void;
}

export const PatientList = ({ clientId, onSelectPatient }: PatientListProps) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPatients();
  }, [clientId]);

  const loadPatients = async () => {
    try {
      const q = query(
        collection(db, 'patients'), 
        where('clientId', '==', clientId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const patientList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Patient[];
      setPatients(patientList);
    } catch (err) {
      console.error('Error loading patients:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading patients...</div>;

  if (patients.length === 0) {
    return <div className="empty-state">No patients added yet</div>;
  }

  return (
    <div className="data-table">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>ID Number</th>
            <th>Date of Birth</th>
            <th>Medical Aid</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {patients.map(patient => (
            <tr key={patient.id}>
              <td>{patient.firstName} {patient.lastName}</td>
              <td>{patient.idNumber}</td>
              <td>{patient.dateOfBirth}</td>
              <td>{patient.medicalAidScheme || '-'}</td>
              <td>
                <button 
                  className="btn-small" 
                  onClick={() => onSelectPatient(patient)}
                >
                  Select for Billing
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
