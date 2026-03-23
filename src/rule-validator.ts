import {
  RuleSet,
  Rule,
  RuleGroup,
  Condition,
  ConditionOperator,
  LogicalOperator,
} from "./types";

export interface ValidationError {
  path: string;
  message: string;
  code: ValidationErrorCode;
}

export type ValidationErrorCode =
  | "MISSING_FIELD"
  | "INVALID_OPERATOR"
  | "INVALID_VALUE_TYPE"
  | "MISSING_VALUE"
  | "INVALID_VALUE"
  | "INVALID_FIELD_PATH"
  | "INVALID_STRUCTURE"
  | "DUPLICATE_ID"
  | "INVALID_PRIORITY"
  | "INVALID_LOGIC_OPERATOR";

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

const COMPARISON_OPERATORS: ConditionOperator[] = [
  "gt",
  "gte",
  "lt",
  "lte",
];

const ARRAY_OPERATORS: ConditionOperator[] = ["in", "nin", "between"];

const STRING_OPERATORS: ConditionOperator[] = [
  "contains",
  "startsWith",
  "endsWith",
  "regex",
];

const NO_VALUE_OPERATORS: ConditionOperator[] = [
  "isNull",
  "isNotNull",
  "exists",
];

const VALID_OPERATORS: ConditionOperator[] = [
  "eq",
  "neq",
  "gt",
  "gte",
  "lt",
  "lte",
  "in",
  "nin",
  "contains",
  "startsWith",
  "endsWith",
  "between",
  "isNull",
  "isNotNull",
  "regex",
  "exists",
];

const VALID_LOGIC_OPERATORS: LogicalOperator[] = ["AND", "OR", "NOT"];

export class RuleValidator {
  private contextSchema?: Record<string, any>;
  private strictMode: boolean;

  constructor(options?: { strictMode?: boolean; contextSchema?: Record<string, any> }) {
    this.strictMode = options?.strictMode ?? false;
    this.contextSchema = options?.contextSchema;
  }

  validateRuleSet(ruleSet: RuleSet): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: string[] = [];
    const seenIds = new Set<string>();

    if (!ruleSet.id) {
      errors.push({
        path: "id",
        message: "RuleSet must have an id",
        code: "MISSING_FIELD",
      });
    }

    if (!ruleSet.name) {
      errors.push({
        path: "name",
        message: "RuleSet must have a name",
        code: "MISSING_FIELD",
      });
    }

    if (!ruleSet.rules || !Array.isArray(ruleSet.rules)) {
      errors.push({
        path: "rules",
        message: "RuleSet must have a rules array",
        code: "INVALID_STRUCTURE",
      });
      return { valid: false, errors, warnings };
    }

    if (ruleSet.rules.length === 0 && this.strictMode) {
      warnings.push("RuleSet has no rules");
    }

    for (const rule of ruleSet.rules) {
      const ruleErrors = this.validateRule(rule, seenIds);
      errors.push(...ruleErrors);
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  validateRule(rule: Rule, seenIds?: Set<string>): ValidationError[] {
    const errors: ValidationError[] = [];
    const idSet = seenIds ?? new Set<string>();
    const path = `rules[${rule.id || "unknown"}]`;

    if (!rule.id) {
      errors.push({
        path: `${path}.id`,
        message: "Rule must have an id",
        code: "MISSING_FIELD",
      });
    } else {
      if (idSet.has(rule.id)) {
        errors.push({
          path: `${path}.id`,
          message: `Duplicate rule id: ${rule.id}`,
          code: "DUPLICATE_ID",
        });
      }
      idSet.add(rule.id);
    }

    if (!rule.name) {
      errors.push({
        path: `${path}.name`,
        message: "Rule must have a name",
        code: "MISSING_FIELD",
      });
    }

    if (typeof rule.priority !== "number" || !Number.isFinite(rule.priority)) {
      errors.push({
        path: `${path}.priority`,
        message: "Rule must have a valid numeric priority",
        code: "INVALID_VALUE_TYPE",
      });
    }

    if (typeof rule.enabled !== "boolean") {
      errors.push({
        path: `${path}.enabled`,
        message: "Rule must have a boolean enabled field",
        code: "INVALID_VALUE_TYPE",
      });
    }

    if (!rule.condition) {
      errors.push({
        path: `${path}.condition`,
        message: "Rule must have a condition",
        code: "MISSING_FIELD",
      });
    } else {
      const conditionErrors = this.validateConditionGroup(
        rule.condition,
        `${path}.condition`
      );
      errors.push(...conditionErrors);
    }

    if (!rule.actions || !Array.isArray(rule.actions)) {
      errors.push({
        path: `${path}.actions`,
        message: "Rule must have an actions array",
        code: "MISSING_FIELD",
      });
    } else {
      const actionErrors = this.validateActions(rule.actions, path);
      errors.push(...actionErrors);
    }

    return errors;
  }

  validateConditionGroup(
    group: RuleGroup,
    path: string
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!group.logicalOperator) {
      errors.push({
        path,
        message: "Condition group must have a logicalOperator",
        code: "MISSING_FIELD",
      });
    } else if (!VALID_LOGIC_OPERATORS.includes(group.logicalOperator)) {
      errors.push({
        path,
        message: `Invalid logicalOperator: ${group.logicalOperator}. Must be one of: ${VALID_LOGIC_OPERATORS.join(", ")}`,
        code: "INVALID_LOGIC_OPERATOR",
      });
    }

    if (!group.conditions || !Array.isArray(group.conditions)) {
      errors.push({
        path,
        message: "Condition group must have a conditions array",
        code: "INVALID_STRUCTURE",
      });
    } else {
      for (let i = 0; i < group.conditions.length; i++) {
        const condition = group.conditions[i];
        const conditionPath = `${path}.conditions[${i}]`;

        if ("logicalOperator" in condition) {
          const nestedErrors = this.validateConditionGroup(
            condition as RuleGroup,
            conditionPath
          );
          errors.push(...nestedErrors);
        } else {
          const conditionErrors = this.validateCondition(
            condition as Condition,
            conditionPath
          );
          errors.push(...conditionErrors);
        }
      }
    }

    return errors;
  }

  validateCondition(condition: Condition, path: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!condition.field) {
      errors.push({
        path: `${path}.field`,
        message: "Condition must have a field",
        code: "MISSING_FIELD",
      });
    } else if (typeof condition.field !== "string" || condition.field.trim() === "") {
      errors.push({
        path: `${path}.field`,
        message: "Condition field must be a non-empty string",
        code: "INVALID_VALUE_TYPE",
      });
    } else if (!this.isValidFieldPath(condition.field)) {
      errors.push({
        path: `${path}.field`,
        message: `Invalid field path: ${condition.field}`,
        code: "INVALID_FIELD_PATH",
      });
    }

    if (!condition.operator) {
      errors.push({
        path: `${path}.operator`,
        message: "Condition must have an operator",
        code: "MISSING_FIELD",
      });
    } else if (!VALID_OPERATORS.includes(condition.operator)) {
      errors.push({
        path: `${path}.operator`,
        message: `Invalid operator: ${condition.operator}. Must be one of: ${VALID_OPERATORS.join(", ")}`,
        code: "INVALID_OPERATOR",
      });
    } else {
      const valueErrors = this.validateConditionValue(
        condition,
        `${path}.value`
      );
      errors.push(...valueErrors);
    }

    return errors;
  }

  validateConditionValue(condition: Condition, path: string): ValidationError[] {
    const errors: ValidationError[] = [];
    const { operator } = condition;

    if (NO_VALUE_OPERATORS.includes(operator)) {
      return errors;
    }

    if (operator === "between") {
      if (!condition.values) {
        errors.push({
          path,
          message: `Operator '${operator}' requires 'values' array with exactly 2 elements [min, max]`,
          code: "MISSING_VALUE",
        });
      } else if (!this.isValidBetweenValue(condition.values)) {
        errors.push({
          path,
          message: `Operator '${operator}' requires 'values' as [number, number]`,
          code: "INVALID_VALUE_TYPE",
        });
      }
      return errors;
    }

    if (operator === "in" || operator === "nin") {
      if (!condition.values) {
        errors.push({
          path,
          message: `Operator '${operator}' requires 'values' array`,
          code: "MISSING_VALUE",
        });
      } else if (!Array.isArray(condition.values)) {
        errors.push({
          path,
          message: `Operator '${operator}' requires 'values' to be an array`,
          code: "INVALID_VALUE_TYPE",
        });
      } else if (condition.values.length === 0) {
        errors.push({
          path,
          message: `Operator '${operator}' requires non-empty 'values' array`,
          code: "INVALID_VALUE",
        });
      }
      return errors;
    }

    if (COMPARISON_OPERATORS.includes(operator)) {
      if (condition.value === undefined) {
        errors.push({
          path,
          message: `Operator '${operator}' requires a numeric 'value'`,
          code: "MISSING_VALUE",
        });
      } else if (!this.isValidNumber(condition.value)) {
        errors.push({
          path,
          message: `Operator '${operator}' requires 'value' to be a number`,
          code: "INVALID_VALUE_TYPE",
        });
      }
      return errors;
    }

    if (STRING_OPERATORS.includes(operator)) {
      if (condition.value === undefined) {
        errors.push({
          path,
          message: `Operator '${operator}' requires a string 'value'`,
          code: "MISSING_VALUE",
        });
      } else if (typeof condition.value !== "string") {
        errors.push({
          path,
          message: `Operator '${operator}' requires 'value' to be a string`,
          code: "INVALID_VALUE_TYPE",
        });
      } else if (operator === "regex") {
        const regexError = this.validateRegex(condition.value, path);
        if (regexError) {
          errors.push(regexError);
        }
      }
      return errors;
    }

    return errors;
  }

  validateActions(actions: any[], path: string): ValidationError[] {
    const errors: ValidationError[] = [];

    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      const actionPath = `${path}[${i}]`;

      if (!action.type) {
        errors.push({
          path: `${actionPath}.type`,
          message: "Action must have a type",
          code: "MISSING_FIELD",
        });
      } else if (typeof action.type !== "string" || action.type.trim() === "") {
        errors.push({
          path: `${actionPath}.type`,
          message: "Action type must be a non-empty string",
          code: "INVALID_VALUE_TYPE",
        });
      }

      if (action.params !== undefined && (typeof action.params !== "object" || action.params === null)) {
        errors.push({
          path: `${actionPath}.params`,
          message: "Action params must be an object or undefined",
          code: "INVALID_VALUE_TYPE",
        });
      }
    }

    return errors;
  }

  private isValidFieldPath(path: string): boolean {
    if (!path || typeof path !== "string") return false;
    const parts = path.split(".");
    return parts.every((part) => {
      return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(part);
    });
  }

  private isValidNumber(value: any): boolean {
    return typeof value === "number" && !isNaN(value) && isFinite(value);
  }

  private isValidBetweenValue(values: any[]): boolean {
    return (
      Array.isArray(values) &&
      values.length === 2 &&
      this.isValidNumber(values[0]) &&
      this.isValidNumber(values[1]) &&
      values[0] <= values[1]
    );
  }

  private validateRegex(pattern: string, path: string): ValidationError | null {
    try {
      new RegExp(pattern);
      return null;
    } catch {
      return {
        path,
        message: `Invalid regex pattern: ${pattern}`,
        code: "INVALID_VALUE",
      };
    }
  }

  validateRuleSetOrThrow(ruleSet: RuleSet): void {
    const result = this.validateRuleSet(ruleSet);
    if (!result.valid) {
      const errorMessages = result.errors.map(
        (e) => `[${e.path}] ${e.message}`
      );
      throw new Error(
        `RuleSet validation failed:\n${errorMessages.join("\n")}`
      );
    }
  }

  validateRuleOrThrow(rule: Rule): void {
    const errors = this.validateRule(rule);
    if (errors.length > 0) {
      const errorMessages = errors.map(
        (e) => `[${e.path}] ${e.message}`
      );
      throw new Error(`Rule validation failed:\n${errorMessages.join("\n")}`);
    }
  }

  isValidOperator(operator: string): boolean {
    return VALID_OPERATORS.includes(operator as ConditionOperator);
  }

  isValidLogicOperator(operator: string): boolean {
    return VALID_LOGIC_OPERATORS.includes(operator as LogicalOperator);
  }

  getValidOperators(): ConditionOperator[] {
    return [...VALID_OPERATORS];
  }

  getValidLogicOperators(): LogicalOperator[] {
    return [...VALID_LOGIC_OPERATORS];
  }

  getRequiredValueType(operator: ConditionOperator): string {
    if (NO_VALUE_OPERATORS.includes(operator)) return "none";
    if (ARRAY_OPERATORS.includes(operator)) return "array";
    if (COMPARISON_OPERATORS.includes(operator)) return "number";
    if (STRING_OPERATORS.includes(operator)) return "string";
    return "any";
  }
}

export const defaultValidator = new RuleValidator();
