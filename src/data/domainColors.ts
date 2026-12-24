import {
  Activity,
  Briefcase,
  FlaskConical,
  Gauge,
  Microscope,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  Truck,
  FileCheck2,
  Leaf,
  type LucideIcon,
} from 'lucide-react';
import type { DomainName } from './jobs';

export interface DomainColorTheme {
  label: string;
  cardBg: string;
  jobCardBg: string;
  cardBorder: string;
  cardHoverBorder: string;
  iconBg: string;
  iconText: string;
  countText: string;
  leftBorder: string;
  badgeBg: string;
  badgeText: string;
  popular?: boolean;
  icon: LucideIcon;
}

/**
 * Corporate-colourful department palette with clearly visible light tinted backgrounds:
 * - R&D: Light Blue
 * - QC / QA: Light Green
 * - Production / Manufacturing: Light Orange
 * - Regulatory: Light Purple
 * - Sales / Marketing: Light Pink-Red
 * - Clinical / PV / Medical: Light Teal
 * - Supply Chain & Plant Engineering: Light Indigo
 */
export const DOMAIN_COLOR_THEMES: Record<DomainName, DomainColorTheme> = {
  'Research & Development (R&D)': {
    label: 'R&D',
    cardBg: 'bg-blue-100/75',
    jobCardBg: 'bg-blue-50/90',
    cardBorder: 'border-blue-300/90',
    cardHoverBorder: 'hover:border-blue-500',
    iconBg: 'bg-blue-600 text-white',
    iconText: 'text-blue-800',
    countText: 'text-blue-800',
    leftBorder: 'border-l-4 border-l-blue-600',
    badgeBg: 'bg-blue-100 border border-blue-300/80',
    badgeText: 'text-blue-800',
    icon: FlaskConical,
  },
  'Quality Control': {
    label: 'QC',
    cardBg: 'bg-emerald-100/75',
    jobCardBg: 'bg-emerald-50/90',
    cardBorder: 'border-emerald-300/90',
    cardHoverBorder: 'hover:border-emerald-500',
    iconBg: 'bg-emerald-600 text-white',
    iconText: 'text-emerald-800',
    countText: 'text-emerald-800',
    leftBorder: 'border-l-4 border-l-emerald-600',
    badgeBg: 'bg-emerald-100 border border-emerald-300/80',
    badgeText: 'text-emerald-800',
    icon: Microscope,
  },
  'Quality Assurance': {
    label: 'QA',
    cardBg: 'bg-green-100/75',
    jobCardBg: 'bg-green-50/90',
    cardBorder: 'border-green-300/90',
    cardHoverBorder: 'hover:border-green-500',
    iconBg: 'bg-green-600 text-white',
    iconText: 'text-green-800',
    countText: 'text-green-800',
    leftBorder: 'border-l-4 border-l-green-600',
    badgeBg: 'bg-green-100 border border-green-300/80',
    badgeText: 'text-green-800',
    icon: ShieldCheck,
  },
  'Production & Manufacturing': {
    label: 'Manufacturing',
    cardBg: 'bg-orange-100/75',
    jobCardBg: 'bg-orange-50/90',
    cardBorder: 'border-orange-300/90',
    cardHoverBorder: 'hover:border-orange-500',
    iconBg: 'bg-orange-500 text-white',
    iconText: 'text-orange-800',
    countText: 'text-orange-800',
    leftBorder: 'border-l-4 border-l-orange-500',
    badgeBg: 'bg-orange-100 border border-orange-300/80',
    badgeText: 'text-orange-800',
    icon: Gauge,
  },
  'Regulatory Affairs': {
    label: 'Regulatory',
    cardBg: 'bg-purple-100/75',
    jobCardBg: 'bg-purple-50/90',
    cardBorder: 'border-purple-300/90',
    cardHoverBorder: 'hover:border-purple-500',
    iconBg: 'bg-purple-600 text-white',
    iconText: 'text-purple-800',
    countText: 'text-purple-800',
    leftBorder: 'border-l-4 border-l-purple-600',
    badgeBg: 'bg-purple-100 border border-purple-300/80',
    badgeText: 'text-purple-800',
    icon: FileCheck2,
  },
  'Pharmaceutical Sales & Marketing': {
    label: 'Sales & Marketing',
    cardBg: 'bg-rose-100/75',
    jobCardBg: 'bg-rose-50/90',
    cardBorder: 'border-rose-300/90',
    cardHoverBorder: 'hover:border-rose-500',
    iconBg: 'bg-rose-600 text-white',
    iconText: 'text-rose-800',
    countText: 'text-rose-800',
    leftBorder: 'border-l-4 border-l-rose-500',
    badgeBg: 'bg-rose-100 border border-rose-300/80',
    badgeText: 'text-rose-800',
    popular: true,
    icon: TrendingUp,
  },
  'Clinical Research & Operations': {
    label: 'Clinical',
    cardBg: 'bg-teal-100/75',
    jobCardBg: 'bg-teal-50/90',
    cardBorder: 'border-teal-300/90',
    cardHoverBorder: 'hover:border-teal-500',
    iconBg: 'bg-teal-600 text-white',
    iconText: 'text-teal-800',
    countText: 'text-teal-800',
    leftBorder: 'border-l-4 border-l-teal-600',
    badgeBg: 'bg-teal-100 border border-teal-300/80',
    badgeText: 'text-teal-800',
    icon: Briefcase,
  },
  Pharmacovigilance: {
    label: 'Pharmacovigilance',
    cardBg: 'bg-cyan-100/75',
    jobCardBg: 'bg-cyan-50/90',
    cardBorder: 'border-cyan-300/90',
    cardHoverBorder: 'hover:border-teal-500',
    iconBg: 'bg-teal-600 text-white',
    iconText: 'text-teal-800',
    countText: 'text-teal-800',
    leftBorder: 'border-l-4 border-l-teal-500',
    badgeBg: 'bg-cyan-100 border border-cyan-300/80',
    badgeText: 'text-teal-800',
    icon: Activity,
  },
  'Medical Affairs': {
    label: 'Medical Affairs',
    cardBg: 'bg-teal-100/70',
    jobCardBg: 'bg-teal-50/85',
    cardBorder: 'border-teal-300/90',
    cardHoverBorder: 'hover:border-cyan-600',
    iconBg: 'bg-cyan-700 text-white',
    iconText: 'text-cyan-900',
    countText: 'text-cyan-900',
    leftBorder: 'border-l-4 border-l-cyan-700',
    badgeBg: 'bg-teal-100 border border-cyan-300/80',
    badgeText: 'text-cyan-900',
    icon: Stethoscope,
  },
  'Plant Engineering & Maintenance': {
    label: 'Supply Chain & Engg',
    cardBg: 'bg-indigo-100/75',
    jobCardBg: 'bg-indigo-50/90',
    cardBorder: 'border-indigo-300/90',
    cardHoverBorder: 'hover:border-indigo-500',
    iconBg: 'bg-indigo-600 text-white',
    iconText: 'text-indigo-800',
    countText: 'text-indigo-800',
    leftBorder: 'border-l-4 border-l-indigo-600',
    badgeBg: 'bg-indigo-100 border border-indigo-300/80',
    badgeText: 'text-indigo-800',
    icon: Truck,
  },
  Nutraceuticals: {
    label: 'Nutraceuticals',
    cardBg: 'bg-lime-100/75',
    jobCardBg: 'bg-lime-50/90',
    cardBorder: 'border-lime-300/90',
    cardHoverBorder: 'hover:border-lime-500',
    iconBg: 'bg-lime-600 text-white',
    iconText: 'text-lime-800',
    countText: 'text-lime-800',
    leftBorder: 'border-l-4 border-l-lime-600',
    badgeBg: 'bg-lime-100 border border-lime-300/80',
    badgeText: 'text-lime-800',
    icon: Leaf,
  },
};

export const SKILL_PILL_COLORS = [
  'bg-blue-100/80 text-blue-800 border border-blue-200',
  'bg-emerald-100/80 text-emerald-800 border border-emerald-200',
  'bg-orange-100/80 text-orange-800 border border-orange-200',
  'bg-purple-100/80 text-purple-800 border border-purple-200',
  'bg-rose-100/80 text-rose-800 border border-rose-200',
  'bg-teal-100/80 text-teal-800 border border-teal-200',
  'bg-indigo-100/80 text-indigo-800 border border-indigo-200',
] as const;

export function getSkillPillClass(index: number): string {
  return SKILL_PILL_COLORS[index % SKILL_PILL_COLORS.length];
}
