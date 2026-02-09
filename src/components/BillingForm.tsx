import { useState, FormEvent, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from '../auth/firebase';
import { Patient } from '../types';

interface BillingFormProps {
  clientId: string;
  selectedPatient: Patient | null;
}

export const BillingForm = ({ clientId, selectedPatient }: BillingFormProps) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState('');
  const [treatmentDate, setTreatmentDate] = useState('');
  const [description, setDescription] = useState('');
  const [icd10Code, setIcd10Code] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadPatients();
  }, [clientId]);

  useEffect(() => {
    if (selectedPatient) {
      setPatientId(selectedPatient.id);
    }
  }, [selectedPatient]);

  const loadPatients = async () => {
    const q = query(collection(db, 'patients'), where('clientId', '==', clientId));
    const snapshot = await getDocs(q);
    const patientList = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
    })) as Patient[];
    setPatients(patientList);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const patient = patients.find(p => p.id === patientId);
      if (!patient) {
        throw new Error('Patient not found');
      }

      await addDoc(collection(db, 'billing'), {
        clientId,
        patientId,
        patientName: `${patient.firstName} ${patient.lastName}`,
        treatmentDate,
        description,
        icd10Code,
        amount: parseFloat(amount),
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      setMessage('Billing record created successfully');
      setPatientId('');
      setTreatmentDate('');
      setDescription('');
      setIcd10Code('');
      setAmount('');
    } catch (err: any) {
      setMessage('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-group">
        <label>Select Patient *</label>
        <select
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          required
          disabled={loading}
        >
          <option value="">Choose a patient</option>
          {patients.map(patient => (
            <option key={patient.id} value={patient.id}>
              {patient.firstName} {patient.lastName} - {patient.idNumber}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Treatment Date *</label>
          <input
            type="date"
            value={treatmentDate}
            onChange={(e) => setTreatmentDate(e.target.value)}
            required
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label>ICD-10 Code *</label>
          <input
            type="text"
            value={icd10Code}
            onChange={(e) => setIcd10Code(e.target.value)}
            placeholder="e.g. M54.5"
            required
            disabled={loading}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Description *</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          required
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label>Amount (R) *</label>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          disabled={loading}
        />
      </div>

      {message && <div className={message.includes('Error') ? 'error' : 'success'}>{message}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Billing Record'}
      </button>
    </form>
  );
};
