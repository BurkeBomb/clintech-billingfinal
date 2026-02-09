import { useState, FormEvent } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../auth/firebase';

interface PatientFormProps {
  clientId: string;
}

export const PatientForm = ({ clientId }: PatientFormProps) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [medicalAidNumber, setMedicalAidNumber] = useState('');
  const [medicalAidScheme, setMedicalAidScheme] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await addDoc(collection(db, 'patients'), {
        clientId,
        firstName,
        lastName,
        idNumber,
        dateOfBirth,
        medicalAidNumber: medicalAidNumber || null,
        medicalAidScheme: medicalAidScheme || null,
        createdAt: serverTimestamp(),
      });

      setMessage('Patient added successfully');
      setFirstName('');
      setLastName('');
      setIdNumber('');
      setDateOfBirth('');
      setMedicalAidNumber('');
      setMedicalAidScheme('');
    } catch (err: any) {
      setMessage('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-row">
        <div className="form-group">
          <label>First Name *</label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label>Last Name *</label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            disabled={loading}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>ID Number *</label>
          <input
            type="text"
            value={idNumber}
            onChange={(e) => setIdNumber(e.target.value)}
            required
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label>Date of Birth *</label>
          <input
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            required
            disabled={loading}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Medical Aid Number</label>
          <input
            type="text"
            value={medicalAidNumber}
            onChange={(e) => setMedicalAidNumber(e.target.value)}
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label>Medical Aid Scheme</label>
          <input
            type="text"
            value={medicalAidScheme}
            onChange={(e) => setMedicalAidScheme(e.target.value)}
            disabled={loading}
          />
        </div>
      </div>

      {message && <div className={message.includes('Error') ? 'error' : 'success'}>{message}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Adding...' : 'Add Patient'}
      </button>
    </form>
  );
};
