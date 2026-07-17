import { useAuth } from '../context/AuthContext';

export function Can({ feature, action, children }) {
  const { can } = useAuth();
  if (!can(feature, action)) return null;
  return children;
}


