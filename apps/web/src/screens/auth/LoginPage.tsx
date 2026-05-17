import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LoginSchema, type LoginInput } from '@destiny/shared';
import { supabase, signInWithGoogle } from '../../utils/supabase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  });
  const navigate = useNavigate();

  async function onSubmit(data: LoginInput) {
    const { error } = await supabase.auth.signInWithPassword(data);
    if (error) return toast.error(error.message);
    toast.success('Welcome back!');
    navigate('/app/home');
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col p-6 max-w-md mx-auto">
      <Link to="/" className="text-text-secondary text-sm mb-6">← Back</Link>
      <h1 className="font-heading text-2xl font-bold text-dark mb-2">Welcome back</h1>
      <p className="text-text-secondary text-sm mb-6">Sign in to continue your journey to Ireland.</p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
        <Input label="Password" type="password" {...register('password')} error={errors.password?.message} />
        <Button fullWidth type="submit" loading={isSubmitting} size="lg">Sign in</Button>
      </form>

      <div className="my-4 text-center text-xs text-text-light">— or —</div>
      <Button fullWidth variant="outline" onClick={() => signInWithGoogle()}>Continue with Google</Button>

      <p className="text-center text-sm text-text-secondary mt-6">
        Don't have an account? <Link to="/auth/register" className="text-primary font-semibold">Sign up</Link>
      </p>
    </div>
  );
}
