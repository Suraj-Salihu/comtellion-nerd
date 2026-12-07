import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { DemoPortalProvider } from './contexts/DemoPortalContext';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DemoPortalProvider>
          <AppRoutes />
        </DemoPortalProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
