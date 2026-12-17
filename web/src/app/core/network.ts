import { inject, Service } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { toast } from '@spartan-ng/brain/sonner';
import { I18n } from './i18n/i18n';

/** Offline notice and the "new version" prompt. Started once from the shell. */
@Service()
export class Network {
  private readonly i18n = inject(I18n);
  private readonly sw = inject(SwUpdate);
  private started = false;

  start(): void {
    if (this.started) return;
    this.started = true;
    const offline = () => toast(this.i18n.t('net.offline'), { id: 'offline', duration: 8000 });
    const online = () => toast.dismiss('offline');
    addEventListener('offline', offline);
    addEventListener('online', online);
    if (!navigator.onLine) offline();

    if (!this.sw.isEnabled) return;
    this.sw.versionUpdates.subscribe((e) => {
      if (e.type === 'VERSION_READY') {
        toast(this.i18n.t('net.update'), {
          duration: Infinity,
          action: { label: this.i18n.t('net.reload'), onClick: () => location.reload() },
        });
      }
    });
    this.sw.unrecoverable.subscribe(() => location.reload());
    // Phones keep installed apps open for days: look for a new version when it comes back.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void this.sw.checkForUpdate().catch(() => undefined);
    });
  }
}
