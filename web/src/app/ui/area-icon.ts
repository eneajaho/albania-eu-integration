import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBanknote,
  lucideBriefcase,
  lucideClipboardList,
  lucideGraduationCap,
  lucideHandHeart,
  lucideHardHat,
  lucideHeartPulse,
  lucideHouse,
  lucideLandmark,
  lucideLeaf,
  lucideNewspaper,
  lucidePlane,
  lucideReceipt,
  lucideScale,
  lucideShield,
  lucideShieldAlert,
  lucideShieldCheck,
  lucideShoppingBag,
  lucideSmartphone,
  lucideTreePalm,
  lucideTrophy,
  lucideTruck,
  lucideWheat,
  lucideZap,
} from '@ng-icons/lucide';
import { AREA_ICON } from '../data/labels';
import type { Area } from '../data/model';

/** The area's icon on a tinted tile. */
@Component({
  selector: 'app-area-icon',
  imports: [NgIcon],
  providers: [
    provideIcons({
      lucideBanknote,
      lucideBriefcase,
      lucideClipboardList,
      lucideGraduationCap,
      lucideHandHeart,
      lucideHardHat,
      lucideHeartPulse,
      lucideHouse,
      lucideLandmark,
      lucideLeaf,
      lucideNewspaper,
      lucidePlane,
      lucideReceipt,
      lucideScale,
      lucideShield,
      lucideShieldAlert,
      lucideShieldCheck,
      lucideShoppingBag,
      lucideSmartphone,
      lucideTreePalm,
      lucideTrophy,
      lucideTruck,
      lucideWheat,
      lucideZap,
    }),
  ],
  host: {
    class: 'flex shrink-0 items-center justify-center rounded-[10px] bg-brand-soft text-brand',
    '[style.width.px]': 'size()',
    '[style.height.px]': 'size()',
    'aria-hidden': 'true',
  },
  template: `<ng-icon [name]="icon()" [size]="iconSize()" />`,
})
export class AreaIcon {
  readonly area = input.required<Area>();
  readonly size = input(36);
  protected readonly icon = computed(() => AREA_ICON[this.area()] ?? 'lucideLandmark');
  protected readonly iconSize = computed(() => `${Math.round(this.size() / 2)}px`);
}
