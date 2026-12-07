import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function SignOutButton({ className }) {
  const { signOut } = useAuth();
  const [error, setError] = useState('');

  const handleSignOut = async () => {
    setError('');
    try {
      await signOut();
    } catch (signOutError) {
      setError(signOutError.message || 'Unable to sign out. Please try again.');
    }
  };

  return (
    <div>
      <button type="button" onClick={handleSignOut} className={className}>
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
      {error && <p className="mt-2 text-xs text-rose-600" role="alert">{error}</p>}
    </div>
  );
}
