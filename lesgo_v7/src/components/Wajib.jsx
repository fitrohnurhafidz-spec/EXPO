import { Navigate } from 'react-router-dom';
import { rumahPeran, useUser } from '../lib/auth';

export default function Wajib({ peran, children }) {
  const user = useUser();
  if (!user) return <Navigate to="/masuk" replace />;
  if (user.wajibGantiPw) return <Navigate to="/akun" replace />;
  if (user.role !== peran) return <Navigate to={rumahPeran(user)} replace />;
  return children;
}
