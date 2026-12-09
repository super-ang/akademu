import type { IconName } from './icon';
import { SUBJECT_CATALOG } from '../data/catalog';

export interface NavigationItem {
  label: string;
  path: string;
  icon: IconName;
  children?: readonly NavigationItem[];
}

export const HOME_NAVIGATION: NavigationItem = { label: 'Beranda', path: '/', icon: 'dashboard' };

export const MAIN_NAVIGATION: readonly NavigationItem[] = [
  HOME_NAVIGATION,
  ...SUBJECT_CATALOG.map((subject) => ({
    label: subject.name,
    path: `/belajar/${subject.id}`,
    icon: subject.icon,
  })),
];
export const UI_ELEMENT_NAVIGATION: readonly NavigationItem[] = [];
export const COMPONENT_NAVIGATION: readonly NavigationItem[] = [];
export const EXTRAS_NAVIGATION: readonly NavigationItem[] = [];

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  ...MAIN_NAVIGATION,
  ...UI_ELEMENT_NAVIGATION,
  ...COMPONENT_NAVIGATION.flatMap((item) => item.children ?? [item]),
  ...EXTRAS_NAVIGATION,
];
