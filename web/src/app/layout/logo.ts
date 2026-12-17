import { Component, input } from '@angular/core';

/** An open door on the EU blue tile. Same art as public/icon.svg. */
@Component({
  selector: 'app-logo',
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 64 64">
      <rect width="64" height="64" rx="16" class="fill-brand" />
      <path d="M20 50V16h24v34" fill="none" class="stroke-brand-foreground" stroke-width="4" stroke-linejoin="round" />
      <path d="M20 16l16 5v33l-16-4z" class="fill-brand-foreground" />
      <circle cx="31" cy="35" r="2.2" class="fill-brand" />
      <path d="M14 50h36" class="stroke-brand-foreground" stroke-width="4" stroke-linecap="round" />
    </svg>
  `,
})
export class Logo {
  readonly size = input(36);
}
