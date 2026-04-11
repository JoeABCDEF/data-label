import { format, parseISO, differenceInDays, addDays as dateFnsAddDays } from 'date-fns';

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function daysBetween(start: Date, end: Date): number {
  return differenceInDays(end, start);
}

export function addDays(date: Date, days: number): Date {
  return dateFnsAddDays(date, days);
}

export function parseDate(str: string): Date {
  return parseISO(str);
}
