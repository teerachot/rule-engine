import { ConditionOperator } from "./types";

export class ConditionEvaluator {
  private static readonly operators: Record<ConditionOperator, Function> = {
    eq: (v: any, c: any) => v === c,
    neq: (v: any, c: any) => v !== c,
    gt: (v: any, c: number) => Number(v) > Number(c),
    gte: (v: any, c: number) => Number(v) >= Number(c),
    lt: (v: any, c: number) => Number(v) < Number(c),
    lte: (v: any, c: number) => Number(v) <= Number(c),
    in: (v: any, c: any[]) => Array.isArray(c) && c.includes(v),
    nin: (v: any, c: any[]) => Array.isArray(c) && !c.includes(v),
    contains: (v: any, c: string) => {
      if (typeof v === "string") return v.includes(c);
      if (Array.isArray(v)) return v.includes(c);
      return false;
    },
    startsWith: (v: any, c: string) =>
      typeof v === "string" && v.startsWith(c),
    endsWith: (v: any, c: string) => typeof v === "string" && v.endsWith(c),
    between: (v: any, c: [number, number]) =>
      Array.isArray(c) &&
      c.length === 2 &&
      Number(v) >= Number(c[0]) &&
      Number(v) <= Number(c[1]),
    isNull: (v: any) => v === null || v === undefined,
    isNotNull: (v: any) => v !== null && v !== undefined,
    regex: (v: any, c: string) => {
      try {
        return typeof v === "string" && new RegExp(c).test(v);
      } catch {
        return false;
      }
    },
    exists: (v: any) => v !== undefined,
  };

  static evaluate(
    value: any,
    operator: ConditionOperator,
    compareValue: any
  ): boolean {
    const evaluator = this.operators[operator];
    if (!evaluator) {
      throw new Error(`Unknown operator: ${operator}`);
    }
    return evaluator(value, compareValue);
  }

  static getSupportedOperators(): ConditionOperator[] {
    return Object.keys(this.operators) as ConditionOperator[];
  }
}
