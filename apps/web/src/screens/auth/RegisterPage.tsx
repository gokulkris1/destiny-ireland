import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { RegisterSchema, type RegisterInput } from '@destiny/shared';
import api from '../../utils/api';
import { supabase } from '../../utils/supabase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Logo } from '../../components/ui/Logo';

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
  });
  const navigate = useNavigate();

  async function onSubmit(data: RegisterInput) {
    try {
      await api.post('/auth/register', data);
      const { error } = await supabase.auth.signInWithPassword({ email: data.email, password: data.password });
      if (error) {
        toast.success('Account created. Please verify your email and sign in.');
        navigate('/auth/login');
        return;
      }
      toast.success('Welcome to Destiny Ireland!');
      navigate('/app/home');
    } catch (e: unknown) {
      const msg = (e as { message?: string })?.message ?? 'Registration failed';
      toast.error(msg);
    }
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col p-6 max-w-md mx-auto">
      <Link to="/" className="text-text-secondary text-sm mb-6">← Back</Link>
      <div className="mb-4">
        <Logo size="md" />
      </div>
      <h1 className="font-heading text-2xl font-bold text-dark mb-2">Create your account</h1>
      <p className="text-text-secondary text-sm mb-6">Start your journey to studying in Ireland.</p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Input label="Full name" {...register('name')} error={errors.name?.message} />
        <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
        <Input label="Password" type="password" {...register('password')} hint="At least 8 characters" error={errors.password?.message} />
        <Input label="Phone (optional)" {...register('phone')} error={errors.phone?.message} />
        <Button fullWidth type="submit" loading={isSubmitting} size="lg">Create account</Button>
      </form>

      <p className="text-center text-sm text-text-secondary mt-6">
        Already have an account? <Link to="/auth/login" className="text-primary font-semibold">Sign in</Link>
      </p>
    </div>
  );
}
