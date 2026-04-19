import { format, isValid, parseISO } from 'date-fns';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

export const getTodayDate = (): string => format(new Date(), 'yyyy-MM-dd');

export const getCurrentMonth = (): string => format(new Date(), 'yyyy-MM');

export const isValidDateString = (value: string): boolean => {
  if (!DATE_RE.test(value)) {
    return false;
  }

  const parsed = parseISO(value);
  return isValid(parsed) && format(parsed, 'yyyy-MM-dd') === value;
};

export const isValidMonthString = (value: string): boolean => {
  if (!MONTH_RE.test(value)) {
    return false;
  }

  const parsed = parseISO(`${value}-01`);
  return isValid(parsed) && format(parsed, 'yyyy-MM') === value;
};

export const normalizeDateInput = (value?: string): string => {
  if (!value) {
    return getTodayDate();
  }

  if (!isValidDateString(value)) {
    throw new Error('Date must be in YYYY-MM-DD format.');
  }

  return value;
};

export const normalizeMonthInput = (value?: string): string => {
  if (!value) {
    return getCurrentMonth();
  }

  if (!isValidMonthString(value)) {
    throw new Error('Month must be in YYYY-MM format.');
  }

  return value;
};

export const isSameMonth = (date: string, month: string): boolean =>
  date.startsWith(month);
