export type ConditionOperator =
  | "eq"
  | "neq"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "in"
  | "nin"
  | "contains"
  | "startsWith"
  | "endsWith"
  | "between"
  | "isNull"
  | "isNotNull"
  | "regex"
  | "exists";

export type LogicalOperator = "AND" | "OR" | "NOT";

export interface Condition {
  field: string;
  operator: ConditionOperator;
  value?: any;
  values?: any[];
}

export interface RuleGroup {
  logicalOperator: LogicalOperator;
  conditions: (Condition | RuleGroup)[];
}

export interface RuleAction {
  type: string;
  params?: Record<string, any>;
  value?: any;
}

export interface Rule {
  id: string;
  name: string;
  description?: string;
  priority: number;
  condition: RuleGroup;
  actions: RuleAction[];
  enabled: boolean;
  metadata?: Record<string, any>;
}

export interface RuleSet {
  id: string;
  name: string;
  description?: string;
  rules: Rule[];
  defaultAction?: RuleAction;
}

export interface RuleContext {
  [key: string]: any;
}

export interface RuleResult {
  ruleId: string;
  ruleName: string;
  matched: boolean;
  actions: RuleAction[];
  context: RuleContext;
}

export interface EvaluationResult {
  matched: boolean;
  results: RuleResult[];
  triggeredActions: RuleAction[];
  context: RuleContext;
}

export type ConditionEvaluator = (
  value: any,
  operator: ConditionOperator,
  compareValue: any
) => boolean;

export type ActionHandler = (
  action: RuleAction,
  context: RuleContext
) => Promise<void> | void;
