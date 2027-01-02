// =============================================================================
// FUXICO - Auth Page (Decomposed)
// =============================================================================

import { useState, useEffect, useCallback, useRef, type FormEvent } from 'react';
import { log } from '@/lib/logger';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';

import { FloatingOrbs, GridPattern } from '@/components/auth/AuthBackgrounds';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, UserPlus } from 'lucide-react';
import { LoginForm, type LoginFieldErrors } from '@/components/auth/LoginForm';

const formatLockoutTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds} segundos`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes < 60) {
    return remainingSeconds > 0 ? `${minutes}min ${remainingSeconds}s` : `${minutes} minutos`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}min`;
};

const Auth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loginError, setLoginError] = useState<string | null>(null);
  const [failedAttemptsError, setFailedAttemptsError] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reason') === 'idle') {
      setAuthReason('Sua sessão expirou por inatividade. Por favor, entre novamente.');
    }
  }, []);

  const { signInWithGoogle, signInWithEmail, user } = useAuth();
  const navigate = useNavigate();

  // Countdown timer
  useEffect(() => {
    if (lockoutSeconds > 0) {
      const timer = setInterval(() => {
        setLockoutSeconds((prev) => {
          if (prev <= 1) {
            setIsLockedOut(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [lockoutSeconds]);

  const checkLockoutStatus = useCallback(async (emailToCheck: string) => {
    if (!emailToCheck) return;
    try {
      const { data, error } = await supabase.rpc('check_lockout_status', {
        _email: emailToCheck.toLowerCase(),
      });
      if (!error && data && data.length > 0) {
        const status = data[0];
        if (status.is_locked) {
          setIsLockedOut(true);
          setLockoutSeconds(status.lockout_remaining_seconds);
          setFailedAttempts(status.failed_attempts);
        } else {
          setIsLockedOut(false);
          setLockoutSeconds(0);
          setFailedAttempts(status.failed_attempts || 0);
        }
      }
    } catch (err) {
      log.warn('Error checking lockout status', err);
    }
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (email) checkLockoutStatus(email);
    }, 500);
    return () => clearTimeout(debounce);
  }, [email, checkLockoutStatus]);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);
  if (user) return null;

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      log.warn('Error signing in with Google', error);
      toast.error('Não foi possível entrar agora', {
        description: 'Tente novamente em instantes.',
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const recordLoginAttempt = async (success: boolean) => {
    try {
      await supabase.rpc('record_login_attempt', {
        _email: email.toLowerCase(),
        _success: success,
        _user_agent: navigator.userAgent,
      });
    } catch (err) {
      log.warn('Error recording login attempt', err);
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setLoginError(null);
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setLoginError(null);
  };

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setFailedAttemptsError(null);
    const errors: LoginFieldErrors = {};
    if (!email.trim()) errors.email = 'Informe seu e-mail.';
    if (!password) errors.password = 'Informe sua senha.';
    setFieldErrors(errors);
    if (errors.email || errors.password) {
      if (errors.email) {
        emailRef.current?.focus();
      } else {
        passwordRef.current?.focus();
      }
      return;
    }
    if (isLockedOut) {
      toast.error('Conta bloqueada', {
        description: `Aguarde ${formatLockoutTime(lockoutSeconds)} para tentar novamente`,
      });
      return;
    }
    setIsLoading(true);
    try {
      const { error } = await signInWithEmail(email, password);
      if (error) {
        setLoginError('E-mail ou senha incorretos. Confira e tente de novo.');
        try {
          await recordLoginAttempt(false);
          const { data, error: failedLoginError } = await supabase.rpc('record_failed_login', {
            _email: email.toLowerCase(),
          });
          if (failedLoginError) {
            log.warn('Error recording failed login', failedLoginError);
            setFailedAttemptsError(
              'Não foi possível contar esta tentativa. Saia e entre de novo para continuar.'
            );
          } else if (data && data.length > 0) {
            const result = data[0];
            setFailedAttempts(result.total_attempts);
            if (result.is_now_locked) {
              setIsLockedOut(true);
              setLockoutSeconds(result.lockout_seconds);
              toast.error('Conta bloqueada temporariamente', {
                description: `Muitas tentativas falhadas. Aguarde ${formatLockoutTime(result.lockout_seconds)}.`,
              });
            }
          }
        } catch (err) {
          log.warn('Error recording failed login', err);
        }
      } else {
        try {
          await supabase.rpc('reset_login_lockout', { _email: email.toLowerCase() });
          await recordLoginAttempt(true);
        } catch (err) {
          log.warn('Error resetting lockout', err);
        }
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      log.warn('Unexpected sign in error', err);
      setLoginError('Não foi possível entrar agora. Tente de novo em instantes.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4 px-4 sm:px-6 lg:px-8">
      <GridPattern />
      <FloatingOrbs />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />

      <div className="relative z-sticky w-full max-w-md px-4 sm:px-0">
        <AuthHeader />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {authReason && (
            <Alert
              role="status"
              className="mb-4 border-warning/30 bg-warning/10 text-warning-strong"
            >
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Sua sessão expirou</AlertTitle>
              <AlertDescription>{authReason}</AlertDescription>
            </Alert>
          )}

          <Card className="border-border/50 bg-card/80 shadow-lg backdrop-blur-xl">
            <CardHeader className="pb-2 text-center">
              <CardTitle className="font-display">Bem-vindo</CardTitle>
              <CardDescription>Entre para acessar o dashboard</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <GoogleSignInButton isLoading={isGoogleLoading} onClick={handleGoogleSignIn} />

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border/50" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-3 font-medium text-muted-foreground">ou</span>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <LoginForm
                  email={email}
                  setEmail={handleEmailChange}
                  password={password}
                  setPassword={handlePasswordChange}
                  showPassword={showLoginPassword}
                  setShowPassword={setShowLoginPassword}
                  isLoading={isLoading}
                  isLockedOut={isLockedOut}
                  lockoutSeconds={lockoutSeconds}
                  failedAttempts={failedAttempts}
                  fieldErrors={fieldErrors}
                  setFieldErrors={setFieldErrors}
                  loginError={loginError}
                  failedAttemptsError={failedAttemptsError}
                  emailRef={emailRef}
                  passwordRef={passwordRef}
                  onSubmit={handleEmailSignIn}
                />
              </motion.div>
              <div
                role="note"
                className="mt-4 flex items-center justify-center gap-2 rounded-md border border-border/50 bg-muted/40 px-3 py-2 text-center text-xs text-muted-foreground"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Não tem conta? Peça acesso ao administrador.</span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 pt-2">
              <Link
                to="/forgot-password"
                className="text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                Esqueceu sua senha?
              </Link>
              <p className="text-center text-xs text-muted-foreground">
                Ao entrar, você concorda com nossos{' '}
                <Link
                  to="/privacy"
                  className="underline underline-offset-2 transition-colors hover:text-foreground"
                >
                  Termos de Uso
                </Link>{' '}
                e{' '}
                <Link
                  to="/privacy"
                  className="underline underline-offset-2 transition-colors hover:text-foreground"
                >
                  Política de Privacidade
                </Link>
              </p>
            </CardFooter>
          </Card>
        </motion.div>

        <motion.p
          className="mt-4 text-center text-xs text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          © {new Date().getFullYear()} FUXICO. Todos os direitos reservados.
        </motion.p>
      </div>
    </div>
  );
};

export default Auth;
