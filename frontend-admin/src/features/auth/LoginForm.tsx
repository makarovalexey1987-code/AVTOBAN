import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuthContext } from '@/app/providers';
import { toRouterTo, publicAssetUrl } from '@/shared/lib/routerPaths';
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/shared/ui';
import { loginSchema, type LoginFormData } from './types';

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthContext();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fromPath = (location.state as { from?: { pathname: string } })?.from?.pathname;
  const target = fromPath ? toRouterTo(fromPath) : '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setError(null);
    try {
      await login(data);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа');
    }
  };

  return (
    <Card className="w-full max-w-md border-[rgb(var(--color-accent))]/30 bg-[rgb(var(--color-surface))]/75 p-7 shadow-glass animate-fade-in-up">
      <CardHeader className="mb-6 space-y-4">
        <div className="mx-auto flex justify-center">
          <img src={publicAssetUrl('logo-avtoban-white.svg')} alt="АВТОБАН" className="h-16 object-contain" />
        </div>
        <CardTitle className="text-center text-2xl">Avtoban</CardTitle>
        <p className="text-center text-sm text-[rgb(var(--color-text-secondary))]">
          Вход в панель администратора
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-danger-500/35 bg-danger-500/10 p-3 text-sm text-danger-200">
              {error}
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
            <Input
              {...register('email')}
              type="email"
              placeholder="Электронная почта"
              className="pl-10"
              error={errors.email?.message}
              autoComplete="email"
              data-testid="login-email"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
            <Input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="Пароль"
              className="pl-10 pr-10"
              error={errors.password?.message}
              autoComplete="current-password"
              data-testid="login-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Button type="submit" className="w-full" isLoading={isSubmitting} variant="primary" data-testid="login-submit">
            Войти
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
