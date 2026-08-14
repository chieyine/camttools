import type { ExactDecimal, Money } from "./types";

const decimalPattern = /^[+-]?\d+(?:\.\d+)?$/;

export function parseExactDecimal(lexical: string): ExactDecimal {
  if (!decimalPattern.test(lexical)) throw new Error(`Invalid decimal lexical value: ${lexical}`);
  const negative = lexical.startsWith("-");
  const unsigned = lexical.replace(/^[+-]/, "");
  const [integer = "0", fraction = ""] = unsigned.split(".");
  const digits = `${integer}${fraction}`;
  const coefficient = BigInt(digits) * (negative ? -1n : 1n);
  return { coefficient, scale: fraction.length, lexical };
}

function scaled(decimal: ExactDecimal, scale: number): bigint {
  return decimal.coefficient * 10n ** BigInt(scale - decimal.scale);
}

export function addExact(left: ExactDecimal, right: ExactDecimal): ExactDecimal {
  const scale = Math.max(left.scale, right.scale);
  const coefficient = scaled(left, scale) + scaled(right, scale);
  const absolute = (coefficient < 0n ? -coefficient : coefficient).toString().padStart(scale + 1, "0");
  const lexical = scale === 0 ? `${coefficient}` : `${coefficient < 0n ? "-" : ""}${absolute.slice(0, -scale)}.${absolute.slice(-scale)}`;
  return { coefficient, scale, lexical };
}

export function signedCoefficient(money: Money, indicator: string | undefined): bigint | undefined {
  if (indicator === "CRDT") return money.decimal.coefficient < 0n ? -money.decimal.coefficient : money.decimal.coefficient;
  if (indicator === "DBIT") return money.decimal.coefficient > 0n ? -money.decimal.coefficient : money.decimal.coefficient;
  return undefined;
}

export function sumMoney(values: readonly Money[]): Money | undefined {
  if (values.length === 0) return undefined;
  const currency = values[0]!.currency;
  if (values.some((value) => value.currency !== currency)) throw new Error("Cannot add money in different currencies.");
  const decimal = values.slice(1).reduce((total, value) => addExact(total, value.decimal), values[0]!.decimal);
  return { currency, decimal, sourcePath: values.map(({ sourcePath }) => sourcePath).join(" + ") };
}
