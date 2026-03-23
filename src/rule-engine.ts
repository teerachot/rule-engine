import {
  Rule,
  RuleSet,
  RuleContext,
  RuleResult,
  EvaluationResult,
  RuleAction,
  RuleGroup,
  Condition,
  ActionHandler,
} from "./types";
import { ConditionEvaluator } from "./evaluator";
import { RuleValidator, ValidationResult } from "./rule-validator";

export class RuleEngine {
  private actionHandlers: Map<string, ActionHandler> = new Map();
  private ruleSets: Map<string, RuleSet> = new Map();
  private validator: RuleValidator;

  constructor(options?: { strictMode?: boolean }) {
    this.validator = new RuleValidator({ strictMode: options?.strictMode });
  }

  registerActionHandler(type: string, handler: ActionHandler): void {
    this.actionHandlers.set(type, handler);
  }

  addRuleSet(ruleSet: RuleSet, validate: boolean = false): ValidationResult {
    if (validate) {
      const result = this.validator.validateRuleSet(ruleSet);
      if (!result.valid) {
        return result;
      }
    }
    this.ruleSets.set(ruleSet.id, ruleSet);
    return { valid: true, errors: [], warnings: [] };
  }

  getRuleSet(id: string): RuleSet | undefined {
    return this.ruleSets.get(id);
  }

  async evaluate(ruleSetId: string, context: RuleContext): Promise<EvaluationResult>;
  async evaluate(ruleSet: RuleSet, context: RuleContext): Promise<EvaluationResult>;
  async evaluate(
    ruleSetOrId: string | RuleSet,
    context: RuleContext
  ): Promise<EvaluationResult> {
    const ruleSet: RuleSet =
      typeof ruleSetOrId === "string"
        ? this.ruleSets.get(ruleSetOrId)!
        : ruleSetOrId;

    if (!ruleSet) {
      throw new Error(`RuleSet not found: ${ruleSetOrId}`);
    }

    const results: RuleResult[] = [];
    const triggeredActions: RuleAction[] = [];
    const sortedRules = [...ruleSet.rules]
      .filter((r) => r.enabled)
      .sort((a, b) => b.priority - a.priority);

    for (const rule of sortedRules) {
      const matched = this.evaluateConditionGroup(rule.condition, context);
      const ruleResult: RuleResult = {
        ruleId: rule.id,
        ruleName: rule.name,
        matched,
        actions: matched ? rule.actions : [],
        context: { ...context },
      };
      results.push(ruleResult);

      if (matched) {
        triggeredActions.push(...rule.actions);
        for (const action of rule.actions) {
          await this.executeAction(action, ruleResult.context);
        }
      }
    }

    return {
      matched: results.some((r) => r.matched),
      results,
      triggeredActions,
      context,
    };
  }

  async evaluateSingleRule(rule: Rule, context: RuleContext): Promise<boolean> {
    return this.evaluateConditionGroup(rule.condition, context);
  }

  private evaluateConditionGroup(
    group: RuleGroup,
    context: RuleContext
  ): boolean {
    if (!group.conditions || group.conditions.length === 0) {
      return true;
    }

    const results = group.conditions.map((condition) => {
      if ("logicalOperator" in condition) {
        return this.evaluateConditionGroup(
          condition as RuleGroup,
          context
        );
      }
      return this.evaluateCondition(
        condition as Condition,
        context
      );
    });

    switch (group.logicalOperator) {
      case "AND":
        return results.every((r) => r);
      case "OR":
        return results.some((r) => r);
      case "NOT":
        return !results[0];
      default:
        return results.every((r) => r);
    }
  }

  private evaluateCondition(condition: Condition, context: RuleContext): boolean {
    const value = this.getNestedValue(context, condition.field);
    return ConditionEvaluator.evaluate(
      value,
      condition.operator,
      condition.value ?? condition.values
    );
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split(".").reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  private async executeAction(
    action: RuleAction,
    context: RuleContext
  ): Promise<void> {
    const handler = this.actionHandlers.get(action.type);
    if (handler) {
      await handler(action, context);
    }
  }

  async executeActions(
    actions: RuleAction[],
    context: RuleContext
  ): Promise<void> {
    for (const action of actions) {
      await this.executeAction(action, context);
    }
  }

  validateRuleSet(ruleSet: RuleSet): ValidationResult {
    return this.validator.validateRuleSet(ruleSet);
  }

  validateRule(rule: Rule): ValidationResult {
    const errors = this.validator.validateRule(rule);
    return { valid: errors.length === 0, errors, warnings: [] };
  }

  validateRuleOrThrow(rule: Rule): void {
    this.validator.validateRuleOrThrow(rule);
  }

  validateRuleSetOrThrow(ruleSet: RuleSet): void {
    this.validator.validateRuleSetOrThrow(ruleSet);
  }
}
