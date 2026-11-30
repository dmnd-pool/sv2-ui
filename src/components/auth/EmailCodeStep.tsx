import { forwardRef, useEffect, useRef, useState, type FormEvent } from 'react';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { DmndApiError } from '@/api';
import { AuthLayout } from './AuthLayout';
import { AuthHeading } from './AuthHeading';
import { SignupStepper } from './SignupStepper';
import { AuthSubmit } from './AuthSubmit';
import { FieldLabel, filledInputClass } from './AuthField';
import { authErrorMessage } from './authError';
import { Input } from '@/components/ui/input';
import { formatWait } from '@/lib/utils';

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAGQ6E0gmuRPzJDVI';
export const RESEND_WAIT_SECONDS = 60;

export interface RegistrationCodeRequest {
  sent: boolean;
  resendAvailableAt: number;
}

export function useCodeRequestWait(availableAt: number) {
  const [wait, setWait] = useState(() => Math.max(0, Math.ceil((availableAt - Date.now()) / 1000)));

  useEffect(() => {
    setWait(Math.max(0, Math.ceil((availableAt - Date.now()) / 1000)));
    if (availableAt <= Date.now()) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((availableAt - Date.now()) / 1000));
      setWait(remaining);
      if (remaining === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [availableAt]);

  return wait;
}

export const HumanCheck = forwardRef<TurnstileInstance, { onToken: (token: string) => void }>(
  function HumanCheck({ onToken }, ref) {
    return <div className="flex justify-center">
      <Turnstile ref={ref} siteKey={SITE_KEY} options={{ action: 'register_code', size: 'flexible' }}
        onSuccess={onToken} onExpire={() => onToken('')} onError={() => onToken('')}
        onTimeout={() => onToken('')} />
    </div>;
  },
);

interface EmailCodeStepProps {
  email: string;
  resendAvailableAt: number;
  onResendAvailableAtChange: (availableAt: number) => void;
  onResend: (token: string) => Promise<void>;
  onVerify: (code: string) => Promise<void>;
  onBack: () => void;
}

export function EmailCodeStep({ email, resendAvailableAt, onResendAvailableAtChange, onResend, onVerify, onBack }: EmailCodeStepProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [resending, setResending] = useState(false);
  const wait = useCodeRequestWait(resendAvailableAt);
  const operation = useRef<'verify' | 'resend' | null>(null);

  const verify = async (event: FormEvent) => {
    event.preventDefault();
    if (operation.current || !/^\d{8}$/.test(code)) return;
    operation.current = 'verify';
    setBusy(true);
    setResending(false);
    setError('');
    try {
      await onVerify(code);
    } catch (error) {
      setError(authErrorMessage(error, 'Unable to create your account. Please try again.'));
    } finally {
      operation.current = null;
      setBusy(false);
    }
  };

  const resend = async (token: string) => {
    if (!token || !resending || operation.current || Date.now() < resendAvailableAt) return;
    operation.current = 'resend';
    setSending(true);
    setError('');
    try {
      await onResend(token);
      setCode('');
      onResendAvailableAtChange(Date.now() + RESEND_WAIT_SECONDS * 1000);
    } catch (error) {
      if (error instanceof DmndApiError && error.status === 429) {
        const retryAfter = error.retryAfter || RESEND_WAIT_SECONDS;
        onResendAvailableAtChange(Date.now() + retryAfter * 1000);
        setError(`Too many code requests. Please wait ${formatWait(retryAfter)} before resending.`);
      } else {
        setError(authErrorMessage(error, 'Unable to resend your code. Please try again.'));
      }
    } finally {
      operation.current = null;
      setSending(false);
      setResending(false);
    }
  };

  return <AuthLayout marketing>
    <AuthHeading title="Check your email" subtitle={`We sent an 8-digit code to ${email}. It expires in 10 minutes.`} />
    <div className="my-6 h-px w-full bg-border" />
    <SignupStepper current="email" />
    <form onSubmit={verify} className="mt-6 space-y-5">
      <div className="space-y-1">
        <FieldLabel htmlFor="email-code">Email code</FieldLabel>
        <Input id="email-code" autoFocus inputMode="numeric" autoComplete="one-time-code"
          className={`${filledInputClass} text-center text-xl tracking-[0.5em]`}
          placeholder="00000000" value={code} disabled={busy || sending}
          aria-invalid={Boolean(error)} aria-describedby={error ? 'email-code-error' : undefined}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 8))} />
        {error && <p id="email-code-error" role="alert" className="text-xs text-destructive">{error}</p>}
      </div>
      <AuthSubmit type="submit" loading={busy} disabled={code.length !== 8 || sending}>Create account</AuthSubmit>
      <div className="flex flex-wrap justify-between gap-3 text-xs">
        <button type="button" className="text-link disabled:opacity-50" disabled={busy || sending} onClick={onBack}>
          Back to signup
        </button>
        <button type="button" className="text-link disabled:opacity-50" disabled={wait > 0 || busy || sending}
          onClick={() => setResending(!resending)}>
          {sending ? 'Sending…' : resending ? 'Cancel resend' : wait > 0 ? `Resend code in ${formatWait(wait)}` : 'Resend code'}
        </button>
      </div>
      {resending && <HumanCheck onToken={resend} />}
    </form>
  </AuthLayout>;
}
