import { format, differenceInDays, addDays as dfnsAddDays, parse } from 'date-fns';

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function daysBetween(start: Date, end: Date): number {
  return differenceInDays(end, start);
}

export function addDays(date: Date, days: number): Date {
  return dfnsAddDays(date, days);
}

export function parseDate(str: string): Date {
  return parse(str, 'yyyy-MM-dd', new Date());
}
