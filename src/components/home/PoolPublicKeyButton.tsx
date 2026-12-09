import * as Popover from '@radix-ui/react-popover';
import { useEffect, useState } from 'react';
import { LiCheckCircle, LiCopy, LiKeyMinimalistic } from 'solar-icon-react/li';
import { POOL_AUTH_PUB_KEY } from '@/lib/poolConnection';
import { overlayContainer } from '@/lib/utils';

export function PoolPublicKeyButton({ className }: { className: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);

  const copy = () => {
    void navigator.clipboard?.writeText(POOL_AUTH_PUB_KEY);
    setCopied(true);
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button type="button" className={className}>
          <LiKeyMinimalistic className="h-3.5 w-3.5" />
          Authority key
        </button>
      </Popover.Trigger>
      <Popover.Portal container={overlayContainer()}>
        <Popover.Content align="end" sideOffset={8} collisionPadding={16} aria-label="Authority key"
          className="z-[60] w-80 max-w-[calc(100vw-32px)] space-y-2 rounded-xl border border-border bg-popover p-3 shadow-xl">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-heading">Authority key</p>
            <p className="text-xs leading-5 text-body-alt">
              Only needed if you connect with your own Stratum V2 software.
              SV1 miners and DMND Client users do not need this.
            </p>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-muted py-2 pl-3 pr-1.5">
            <span className="min-w-0 flex-1 break-all font-mono text-xs leading-5 text-foreground">{POOL_AUTH_PUB_KEY}</span>
            <button type="button" onClick={copy} aria-label="Copy authority key"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-background px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-border">
              {copied ? 'Copied' : 'Copy'}
              {copied ? <LiCheckCircle className="h-3.5 w-3.5 text-success" /> : <LiCopy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
