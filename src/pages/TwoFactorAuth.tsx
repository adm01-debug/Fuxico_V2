import { log } from '@/lib/logger';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/integrations/supabase/client';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Shield, Loader2, KeyRound, Copy, CheckCircle } from 'lucide-react';
import { NavigationHeader } from '@/components/navigation/NavigationHeader';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useMfaBackupCodes } from '@/hooks/use-mfa-backup-codes';
import ConfirmDialog from '@/components/dashboard/ConfirmDialog';

interface MFASettings {
  is_enabled: boolean;
  enrolled_at: string | null;
  last_verified_at: string | null;
  backup_codes: string[] | null;
}

export default function TwoFactorAuth() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { generate } = useMfaBackupCodes();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [mfaSettings, setMfaSettings] = useState<MFASettings | null>(null);
  const [step, setStep] = useState<'overview' | 'enroll' | 'verify' | 'backup'>('overview');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    loadMFASettings();
    // `loadMFASettings` é recriada a cada render e só deve rodar quando a
    // sessão do usuário muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate]);

  const loadMFASettings = async () => {
    setLoadError(false);
    try {
      const { data, error } = await supabase
        .from('mfa_settings')
        .select('*')
        .eq('user_id', user?.id ?? '')
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      setMfaSettings(data);
    } catch (err) {
      log.error('Error loading MFA settings:', err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  const startEnrollment = async () => {
    setLoading(true);
    try {
      // Use Supabase MFA enrollment
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Authenticator App',
      });

      if (error) throw error;

      if (data.totp) {
        setQrCode(data.totp.qr_code);
        setSecret(data.totp.secret);
        setStep('enroll');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao iniciar configuração MFA';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const verifyAndActivate = async () => {
    if (verifyCode.length !== 6) {
      toast.error('Digite o código de 6 dígitos');
      return;
    }

    setVerifying(true);
    try {
      // Get the challenge
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.[0];

      if (!totpFactor) throw new Error('Fator TOTP não encontrado');

      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
        factorId: totpFactor.id,
      });

      if (challengeError) throw challengeError;

      // Verify the code
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: totpFactor.id,
        challengeId: challenge.id,
        code: verifyCode,
      });

      if (verifyError) throw verifyError;

      // Save MFA settings to our table. Os códigos de backup são gerados pela
      // RPC `generate_mfa_backup_codes` e ficam hasheados em `mfa_backup_codes`.
      await supabase.from('mfa_settings').upsert({
        user_id: user?.id ?? '',
        is_enabled: true,
        enrolled_at: new Date().toISOString(),
        last_verified_at: new Date().toISOString(),
      });

      const codes = await generate.mutateAsync();
      setBackupCodes(codes);

      toast.success('MFA ativado com sucesso!');
      setStep('backup');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Código inválido';
      toast.error(message);
    } finally {
      setVerifying(false);
    }
  };

  const disableMFA = async () => {
    setLoading(true);
    try {
      // Unenroll from Supabase MFA
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.[0];

      if (totpFactor) {
        await supabase.auth.mfa.unenroll({ factorId: totpFactor.id });
      }

      // Update our settings
      const { error } = await supabase.from('mfa_settings').upsert({
        user_id: user?.id ?? '',
        is_enabled: false,
        totp_secret: null,
        backup_codes: null,
        enrolled_at: null,
      });
      if (error) throw error;

      setMfaSettings(null);
      setConfirmOpen(false);
      toast.success('MFA desativado');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao desativar MFA';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyAllCodes = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
    toast.success('Códigos copiados!');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-8 text-center">
            <p className="font-medium">Não foi possível carregar as configurações de MFA</p>
            <p className="mt-1 text-sm text-muted-foreground">Verifique a conexão e tente de novo.</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setLoading(true);
                void loadMFASettings();
              }}
            >
              Tentar de novo
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6">
        <NavigationHeader
          title="Autenticação de Dois Fatores"
          description="Adicione uma camada extra de segurança à sua conta"
          fallbackPath="/dashboard"
          onBack={() => {
            if (step !== 'overview') {
              setStep('overview');
              return false;
            }
          }}
        />

        {step === 'overview' && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle>Autenticação de Dois Fatores</CardTitle>
                  <CardDescription>
                    Adicione uma camada extra de segurança à sua conta
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <KeyRound className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">App Autenticador</p>
                      <p className="text-sm text-muted-foreground">
                        {mfaSettings?.is_enabled
                          ? `Ativado em ${new Date(mfaSettings.enrolled_at ?? Date.now()).toLocaleDateString()}`
                          : 'Use Google Authenticator, Authy ou similar'}
                      </p>
                    </div>
                  </div>
                  {mfaSettings?.is_enabled ? (
                    <CheckCircle className="h-5 w-5 text-success-strong" />
                  ) : null}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              {mfaSettings?.is_enabled ? (
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => setConfirmOpen(true)}
                >
                  Desativar MFA
                </Button>
              ) : (
                <Button className="w-full" onClick={startEnrollment}>
                  Configurar MFA
                </Button>
              )}
            </CardFooter>
          </Card>
        )}

        {step === 'enroll' && (
          <Card>
            <CardHeader>
              <CardTitle>Configurar App Autenticador</CardTitle>
              <CardDescription>Escaneie o QR code com seu app autenticador</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-center">
                {qrCode && (
                  <img src={qrCode} alt="QR Code MFA" className="h-48 w-48 rounded-lg border" />
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium">Ou digite o código manualmente:</div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 break-all rounded bg-muted p-2 font-mono text-sm">
                    {secret}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Copiar código secreto"
                    onClick={() => {
                      navigator.clipboard.writeText(secret);
                      toast.success('Código copiado!');
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium">Digite o código de 6 dígitos do app:</div>
                <InputOTP maxLength={6} value={verifyCode} onChange={setVerifyCode} aria-label="Código de 6 dígitos do app">
                  <InputOTPGroup className="justify-center">
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                onClick={verifyAndActivate}
                disabled={verifying || verifyCode.length !== 6}
              >
                {verifying ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verificando...
                  </>
                ) : (
                  'Verificar e Ativar'
                )}
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 'backup' && (
          <Card>
            <CardHeader>
              <CardTitle>Códigos de Backup</CardTitle>
              <CardDescription>
                Salve esses códigos em um local seguro. Você pode usá-los para acessar sua conta
                caso perca acesso ao app autenticador.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {backupCodes.map((code, index) => (
                  <div
                    key={index}
                    className="flex cursor-pointer items-center justify-between rounded bg-muted p-2 font-mono text-sm hover:bg-muted/80"
                    onClick={() => copyCode(code, index)}
                  >
                    <span>{code}</span>
                    {copiedIndex === index ? (
                      <CheckCircle className="h-4 w-4 text-success-strong" />
                    ) : (
                      <Copy className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                ))}
              </div>

              <Button variant="outline" className="w-full" onClick={copyAllCodes}>
                <Copy className="mr-2 h-4 w-4" />
                Copiar Todos os Códigos
              </Button>

              <div className="rounded-lg border border-warning/20 bg-warning/10 p-4">
                <p className="text-sm text-warning-strong">
                  <strong>Importante:</strong> Cada código só pode ser usado uma vez. Guarde-os em
                  um local seguro e não compartilhe com ninguém.
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" onClick={() => navigate('/dashboard')}>
                Concluir Configuração
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!loading) setConfirmOpen(open);
        }}
        title="Desativar a verificação em duas etapas?"
        description="Você deixará de usar o código do aplicativo para entrar. Os códigos de backup também serão invalidados."
        confirmLabel="Desativar"
        variant="danger"
        isLoading={loading}
        onConfirm={disableMFA}
      />
    </div>
  );
}
