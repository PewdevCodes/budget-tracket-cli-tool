import { Decimal } from 'decimal.js';

export const isValidDecimalString = (value: string): boolean => {
  try {
    const decimal = new Decimal(value);
    return decimal.isFinite();
  } catch {
    return false;
  }
};

export const isPositiveDecimalString = (value: string): boolean => {
  if (!isValidDecimalString(value)) {
    return false;
  }

  return new Decimal(value).gt(0);
};

export const toDecimal = (value: string | Decimal): Decimal =>
  new Decimal(value);

export const formatDecimal = (value: Decimal): string => value.toFixed(2);

export const sumDecimals = (values: Array<Decimal.Value>): Decimal =>
  values.reduce<Decimal>(
    (sum, value) => sum.plus(new Decimal(value)),
    new Decimal(0),
  );
