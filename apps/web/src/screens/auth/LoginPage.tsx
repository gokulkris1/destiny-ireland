import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { LoginSchema, type LoginInput } from '@destiny/shared';
import { supabase, signInWithGoogle, toAppUser, isSupabaseConfigured } from '../../utils/supabase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Logo } from '../../components/ui/Logo';
import { useAuthStore } from '../../store';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  });
  const navigate = useNavigate();
  const { setUser, continueAsGuest } = useAuthStore();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  async function onSubmit(data: LoginInput) {
    const { data: authData, error } = await supabase.auth.signInWithPassword(data);
    if (error) return toast.error(error.message);
    if (authData.user) {
      setUser(toAppUser(authData.user));
    }
    toast.success('Welcome back!');
    navigate('/app/home');
  }

  async function handleGoogleSignIn() {
    if (!isSupabaseConfigured) {
      continueAsGuest();
      toast('Google login will be enabled after auth keys are configured. Continuing as guest now.');
      navigate('/app/home');
      return;
    }

    setIsGoogleLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setIsGoogleLoading(false);
      toast.error(error.message);
    }
  }

  function handleSkipLogin() {
    continueAsGuest();
    toast.success('Continuing as guest');
    navigate('/app/home');
  }

  function handleDemoUser() {
    setUser({
      id: 'demo-user',
      email: 'demo@destiny.ie',
      name: 'Demo User',
      nationality: 'Ireland',
      currentLevel: 'UG',
      targetLevel: 'PG',
      fieldInterests: ['Business', 'Engineering'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    toast.success('Logged in as Demo User');
    navigate('/app/home');
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col p-6 max-w-md mx-auto">
      <Link to="/" className="text-text-secondary text-sm mb-6">← Back</Link>
      <div className="mb-4">
        <Logo size="md" />
      </div>
      <h1 className="font-heading text-2xl font-bold text-dark mb-2">Welcome back</h1>
      <p className="text-text-secondary text-sm mb-6">Sign in to continue your journey to Ireland.</p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
        <Input label="Password" type="password" {...register('password')} error={errors.password?.message} />
        <Button fullWidth type="submit" loading={isSubmitting} size="lg">Sign in</Button>
      </form>

      <div className="my-4 text-center text-xs text-text-light">— or —</div>
      <Button fullWidth variant="outline" onClick={handleGoogleSignIn} loading={isGoogleLoading}>Continue with Google</Button>
      <Button fullWidth variant="ghost" className="mt-3" onClick={handleSkipLogin}>Skip login for now</Button>
      <Button fullWidth variant="secondary" className="mt-3" onClick={handleDemoUser}>Demo User (no password)</Button>

      <p className="text-center text-sm text-text-secondary mt-6">
        Don't have an account? <Link to="/auth/register" className="text-primary font-semibold">Sign up</Link>
      </p>
    </div>
  );
}
