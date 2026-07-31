import { createContext } from 'react';

// Kept in its own file (no components here) so Fast Refresh works correctly
// for AuthContext.jsx, which now only exports the AuthProvider component.
export const AuthContext = createContext(null);

export default AuthContext;
