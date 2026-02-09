import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../auth/firebase';
import { Billing } from '../types';

interface BillingListProps {
  clientId: string | null;
  isAdmin: boolean;
}

export const BillingList = ({ clientId, isAdmin }: BillingListProps) => {
  const [billings, setBillings] = useState<Billing[]>([]);
  const [loading, setLoading] = useState(true);
  const [accountNumber, setAccountNumber] = useState<{[key: string]: string}>({});

  useEffect(() => {
    loadBillings();
  }, [clientId, isAdmin]);

  const loadBillings = async () => {
    try {
      let q;
      if (isAdmin) {
        q = query(collection(db, 'billing'), orderBy('createdAt', 'desc'));
      } else {
        q = query(
          collection(db, 'billing'),
          where('clientId', '==', clientId),
          orderBy('createdAt', 'desc')
        );
      }
      
      const snapshot = await getDocs(q);
      const billingList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        submittedAt: doc.data().submittedAt?.toDate(),
        capturedAt: doc.data().capturedAt?.toDate(),
        allocatedAt: doc.data().allocatedAt?.toDate(),
        completedAt: doc.data().completedAt?.toDate(),
      })) as Billing[];
      setBillings(billingList);
    } catch (err) {
      console.error('Error loading billings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (billingId: string) => {
    try {
      await updateDoc(doc(db, 'billing', billingId), {
        status: 'submitted',
        submittedAt: serverTimestamp(),
      });
      loadBillings();
    } catch (err) {
      console.error('Error submitting billing:', err);
    }
  };

  const handleCapture = async (billingId: string) => {
    try {
      await updateDoc(doc(db, 'billing', billingId), {
        status: 'captured',
        capturedAt: serverTimestamp(),
      });
      loadBillings();
    } catch (err) {
      console.error('Error capturing billing:', err);
    }
  };

  const handleAllocate = async (billingId: string) => {
    const accNum = accountNumber[billingId];
    if (!accNum) {
      alert('Please enter an account number');
      return;
    }

    try {
      await updateDoc(doc(db, 'billing', billingId), {
        status: 'allocated',
        accountNumber: accNum,
        allocatedAt: serverTimestamp(),
      });
      setAccountNumber({ ...accountNumber, [billingId]: '' });
      loadBillings();
    } catch (err) {
      console.error('Error allocating billing:', err);
    }
  };

  const handleComplete = async (billingId: string) => {
    try {
      await updateDoc(doc(db, 'billing', billingId), {
        status: 'completed',
        completedAt: serverTimestamp(),
      });
      loadBillings();
    } catch (err) {
      console.error('Error completing billing:', err);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: {[key: string]: string} = {
      pending: 'badge-pending',
      submitted: 'badge-submitted',
      captured: 'badge-captured',
      allocated: 'badge-allocated',
      completed: 'badge-completed',
    };
    return badges[status] || 'badge-pending';
  };

  if (loading) return <div className="loading">Loading billing records...</div>;

  if (billings.length === 0) {
    return <div className="empty-state">No billing records found</div>;
  }

  return (
    <div className="data-table billing-table">
      <table>
        <thead>
          <tr>
            <th>Patient</th>
            <th>Treatment Date</th>
            <th>Description</th>
            <th>ICD-10</th>
            <th>Amount</th>
            <th>Status</th>
            {isAdmin && <th>Account #</th>}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {billings.map(billing => (
            <tr key={billing.id}>
              <td>{billing.patientName}</td>
              <td>{billing.treatmentDate}</td>
              <td>{billing.description}</td>
              <td>{billing.icd10Code}</td>
              <td>R {billing.amount.toFixed(2)}</td>
              <td>
                <span className={`badge ${getStatusBadge(billing.status)}`}>
                  {billing.status}
                </span>
              </td>
              {isAdmin && (
                <td>
                  {billing.accountNumber || '-'}
                </td>
              )}
              <td>
                {!isAdmin && billing.status === 'pending' && (
                  <button 
                    className="btn-small btn-submit" 
                    onClick={() => handleSubmit(billing.id)}
                  >
                    Submit
                  </button>
                )}

                {isAdmin && billing.status === 'submitted' && (
                  <button 
                    className="btn-small btn-capture" 
                    onClick={() => handleCapture(billing.id)}
                  >
                    Capture
                  </button>
                )}

                {isAdmin && billing.status === 'captured' && (
                  <div className="allocate-group">
                    <input
                      type="text"
                      placeholder="Account #"
                      value={accountNumber[billing.id] || ''}
                      onChange={(e) => setAccountNumber({ 
                        ...accountNumber, 
                        [billing.id]: e.target.value 
                      })}
                      className="account-input"
                    />
                    <button 
                      className="btn-small btn-allocate" 
                      onClick={() => handleAllocate(billing.id)}
                    >
                      Allocate
                    </button>
                  </div>
                )}

                {isAdmin && billing.status === 'allocated' && (
                  <button 
                    className="btn-small btn-complete" 
                    onClick={() => handleComplete(billing.id)}
                  >
                    Complete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
