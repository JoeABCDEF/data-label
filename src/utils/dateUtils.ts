import { format, differenceInDays, addDays as addDaysFns, parseISO } from 'date-fns';

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function daysBetween(start: Date, end: Date): number {
  return differenceInDays(end, start);
}

export function addDays(date: Date, days: number): Date {
  return addDaysFns(date, days);
}

export function parseDate(str: string): Date {
  return parseISO(str);
}
