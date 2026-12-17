import { Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookmark, lucideCalendar, lucideCompass, lucideHistory, lucideInfo, lucideLayoutGrid, lucideMoon, lucideSun } from '@ng-icons/lucide';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';
import { filter, map } from 'rxjs';
import { I18n } from '../core/i18n/i18n';
import type { MessageKey } from '../core/i18n/sq';
import { Network } from '../core/network';
import { Saved } from '../core/saved';
import { Theme } from '../core/theme';
import { Logo } from './logo';

interface Tab {
  path: string;
  key: MessageKey;
  icon: string;
}

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIcon, HlmToasterImports, Logo],
  providers: [provideIcons({ lucideCompass, lucideLayoutGrid, lucideHistory, lucideCalendar, lucideBookmark, lucideInfo, lucideMoon, lucideSun })],
  host: { class: 'block min-h-dvh' },
  template: `
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
      >{{ i18n.t('app.skip') }}</a
    >

    <header class="safe-top border-b bg-card">
      <div class="mx-auto flex max-w-[1360px] items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6 lg:gap-4 lg:px-8">
        <a routerLink="/" class="flex min-w-0 items-center gap-3 rounded-lg lg:mr-4" [attr.aria-label]="i18n.t('app.name')">
          <app-logo [size]="36" />
          <span class="min-w-0">
            <span class="block truncate text-lg font-bold leading-tight tracking-tight"><span class="sm:hidden">{{ i18n.t('app.short') }}</span><span class="hidden sm:inline">{{ i18n.t('app.name') }}</span></span>
            <span class="block truncate text-xs text-muted-foreground sm:text-[13px]">{{ i18n.t('app.tagline') }}</span>
          </span>
        </a>

        <nav class="hidden gap-1 lg:flex" [attr.aria-label]="i18n.t('nav.main')">
          @for (tab of tabs; track tab.path) {
            <a
              [routerLink]="tab.path"
              routerLinkActive="!bg-brand-soft !text-brand font-semibold"
              [routerLinkActiveOptions]="{ exact: tab.path === '/' }"
              class="flex h-10 items-center gap-2 rounded-lg px-3.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {{ i18n.t(tab.key) }}
              @if (tab.path === '/saved' && saved.count()) {
                <span class="num text-xs text-muted-foreground">{{ saved.count() }}</span>
              }
            </a>
          }
        </nav>

        <span class="flex-1"></span>
        <a
          routerLink="/about"
          routerLinkActive="!bg-brand-soft !text-brand"
          class="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-card transition-colors hover:bg-muted lg:hidden"
          [attr.aria-label]="i18n.t('nav.about')"
        >
          <ng-icon name="lucideInfo" class="text-lg" />
        </a>
        <button
          type="button"
          class="h-11 shrink-0 whitespace-nowrap rounded-xl border bg-card px-3 text-[13px] font-semibold transition-colors hover:bg-muted"
          [attr.aria-label]="i18n.t('lang.switch')"
          (click)="i18n.toggle()"
        >
          {{ i18n.t('lang.short') }}
        </button>
        <button
          type="button"
          class="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-card transition-colors hover:bg-muted"
          [attr.aria-label]="i18n.t('theme.toggle')"
          (click)="toggleTheme()"
        >
          <ng-icon [name]="isDark() ? 'lucideSun' : 'lucideMoon'" class="text-lg" />
        </button>
      </div>
    </header>

    <main id="main" class="pb-28 lg:pb-12">
      <router-outlet />
    </main>

    <nav
      class="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur lg:hidden"
      [attr.aria-label]="i18n.t('nav.main')"
    >
      <div class="grid grid-cols-5">
        @for (tab of phoneTabs; track tab.path) {
          <a
            [routerLink]="tab.path"
            routerLinkActive="!text-brand font-semibold"
            [routerLinkActiveOptions]="{ exact: tab.path === '/' }"
            class="flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground min-[400px]:text-xs"
          >
            <ng-icon [name]="tab.icon" class="text-[22px]" />
            {{ i18n.t(tab.key) }}
          </a>
        }
      </div>
    </nav>

    <hlm-toaster position="top-center" />
  `,
})
export class Shell {
  protected readonly i18n = inject(I18n);
  protected readonly saved = inject(Saved);
  private readonly theme = inject(Theme);
  private readonly router = inject(Router);
  private readonly title = inject(Title);

  protected readonly tabs: Tab[] = [
    { path: '/', key: 'nav.explore', icon: 'lucideCompass' },
    { path: '/clusters', key: 'nav.clusters', icon: 'lucideLayoutGrid' },
    { path: '/timeline', key: 'nav.timeline', icon: 'lucideHistory' },
    { path: '/dates', key: 'nav.dates', icon: 'lucideCalendar' },
    { path: '/saved', key: 'nav.saved', icon: 'lucideBookmark' },
    { path: '/about', key: 'nav.about', icon: 'lucideInfo' },
  ];
  /** The phone tab bar has room for five; "Rreth" moves to an icon in the header there. */
  protected readonly phoneTabs = this.tabs.filter((t) => t.path !== '/about');

  private readonly routeNav = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => {
        let r: ActivatedRoute = this.router.routerState.root;
        while (r.firstChild) r = r.firstChild;
        return { nav: r.snapshot.data['nav'] as MessageKey | undefined, detail: r.snapshot.paramMap.has('id') || !!r.snapshot.data['ownTitle'] };
      }),
    ),
  );

  protected readonly isDark = this.theme.isDark;

  constructor() {
    inject(Network).start();
    // The change page sets its own title (the change's name).
    effect(() => {
      const r = this.routeNav();
      if (!r || r.detail) return;
      this.title.setTitle(`${this.i18n.t(r.nav ?? 'nav.explore')} · ${this.i18n.t('app.name')}`);
    });
  }

  protected toggleTheme(): void {
    this.theme.set(this.isDark() ? 'light' : 'dark');
  }
}
