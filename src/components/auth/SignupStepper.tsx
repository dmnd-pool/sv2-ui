import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SignupStep = 'details' | 'security' | 'email';

type StepState = 'done' | 'active' | 'future';

/**
 * Signup progress: Personal info -> Security -> Email verification.
 */
export function SignupStepper({ current }: { current: SignupStep }) {
  const personal: StepState = current === 'details' ? 'active' : 'done';
  const security: StepState = current === 'details' ? 'future' : current === 'security' ? 'active' : 'done';
  const email: StepState = current === 'email' ? 'active' : 'future';

  return (
    <div role="list" aria-label="Signup progress" className="flex items-start gap-1.5 sm:gap-3">
      <Step label="Personal info" state={personal} />
      <span aria-hidden className="mt-2.5 h-px min-w-1 flex-1 border-t border-dashed border-border" />
      <Step label="Security" state={security} />
      <span aria-hidden className="mt-2.5 h-px min-w-1 flex-1 border-t border-dashed border-border" />
      <Step label="Email verification" state={email} />
    </div>
  );
}

function Step({ label, state }: { label: string; state: StepState }) {
  return (
    <div role="listitem" aria-current={state === 'active' ? 'step' : undefined} className="flex shrink-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
      <StepDot state={state} />
      <span
        className={cn(
          'whitespace-nowrap text-xs leading-5 sm:text-sm',
          state === 'active' ? 'font-medium text-foreground' : 'text-placeholder',
        )}
      >
        {label}
      </span>
    </div>
  );
}

function StepDot({ state }: { state: StepState }) {
  if (state === 'done') {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>
    );
  }
  return (
    <span
      className={cn(
        'h-5 w-5 shrink-0 rounded-full border',
        state === 'active' ? 'border-foreground' : 'border-placeholder',
      )}
    />
  );
}
