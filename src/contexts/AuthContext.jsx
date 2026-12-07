import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { AuthContext } from './AuthContextValue';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    const supabase = getSupabaseClient();
    const applySession = (session) => {
      setUser(session?.user || null);
      setProfile(null);
      setError('');
      setLoading(Boolean(session?.user));
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

    supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return;
        if (sessionError) {
          setError(sessionError.message);
          setLoading(false);
          return;
        }
        applySession(data.session);
      })
      .catch((sessionError) => {
        if (!active) return;
        setError(sessionError.message || 'Unable to load your session.');
        setLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return undefined;

    let active = true;
    const loadProfile = async () => {
      try {
        const { data, error: profileError } = await getSupabaseClient()
          .from('profiles')
          .select('id, full_name, phone, role')
          .eq('id', user.id)
          .maybeSingle();

        if (!active) return;
        if (profileError) {
          setError(profileError.message);
        } else if (!data) {
          setError('Your account profile is not set up yet. Contact support.');
        } else {
          setProfile(data);
          setError('');
        }
      } catch (profileError) {
        if (active) setError(profileError.message || 'Unable to load your account profile.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [user]);

  const signIn = useCallback(async (email, password) => {
    const { data, error: signInError } = await getSupabaseClient().auth.signInWithPassword({ email, password });
    if (signInError) throw signInError;
    return data;
  }, []);

  const signUp = useCallback(async ({ email, password, fullName, phone }) => {
    const { data, error: signUpError } = await getSupabaseClient().auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone },
      },
    });
    if (signUpError) throw signUpError;
    return data;
  }, []);

  const sendPasswordReset = useCallback(async (email) => {
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error: resetError } = await getSupabaseClient().auth.resetPasswordForEmail(email, { redirectTo });
    if (resetError) throw resetError;
  }, []);

  const updatePassword = useCallback(async (password) => {
    const { error: updateError } = await getSupabaseClient().auth.updateUser({ password });
    if (updateError) throw updateError;
  }, []);

  const signOut = useCallback(async () => {
    const { error: signOutError } = await getSupabaseClient().auth.signOut();
    if (signOutError) throw signOutError;
  }, []);

  const value = useMemo(() => ({
    user,
    profile,
    loading,
    error,
    clearError: () => setError(''),
    signIn,
    signUp,
    sendPasswordReset,
    updatePassword,
    signOut,
  }), [user, profile, loading, error, signIn, signUp, sendPasswordReset, updatePassword, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
