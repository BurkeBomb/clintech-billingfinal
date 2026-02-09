import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth/AuthProvider';
import { Login } from './pages/Login';
import { ClientDashboard } from './pages/ClientDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

function App() {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/" 
          element={
            currentUser.role === 'admin' 
              ? <Navigate to="/admin" /> 
              : <Navigate to="/client" />
          } 
        />
        <Route 
          path="/client" 
          element={
            currentUser.role === 'client' 
              ? <ClientDashboard /> 
              : <Navigate to="/admin" />
          } 
        />
        <Route 
          path="/admin" 
          element={
            currentUser.role === 'admin' 
              ? <AdminDashboard /> 
              : <Navigate to="/client" />
          } 
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
