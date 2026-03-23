import { RuleSet, RuleContext, RuleAction, ActionHandler, Rule } from "../index";
import { RuleEngine } from "../rule-engine";
import { RuleValidator, defaultValidator } from "../rule-validator";
import {
  leaveApprovalRules,
  overtimeEligibilityRules,
  performanceBonusRules,
  onboardingRules,
  resignationRules,
  accessControlRules,
  attendanceRules,
  allHRRuleSets,
} from "./hr-rules";
import { HRActionHandlers } from "./hr-action-handlers";

export interface HRRuleEngineConfig {
  strictMode?: boolean;
  loadDefaultRules?: boolean;
}

export class HRRuleEngineService {
  private engine: RuleEngine;
  private validator: RuleValidator;
  private initialized: boolean = false;
  private customActionHandlers: Map<string, ActionHandler> = new Map();

  constructor(config: HRRuleEngineConfig = {}) {
    this.validator = config.strictMode
      ? new RuleValidator({ strictMode: true })
      : defaultValidator;
    this.engine = new RuleEngine({ strictMode: config.strictMode });

    if (config.loadDefaultRules !== false) {
      this.loadDefaultRuleSets();
    }
    this.setupDefaultActionHandlers();
  }

  private setupDefaultActionHandlers(): void {
    const hrHandlers = new HRActionHandlers();
    hrHandlers.getHandlers().forEach((handler, type) => {
      this.engine.registerActionHandler(type, handler);
    });
  }

  private loadDefaultRuleSets(): void {
    const defaultRuleSets: RuleSet[] = [
      leaveApprovalRules,
      overtimeEligibilityRules,
      performanceBonusRules,
      onboardingRules,
      resignationRules,
      accessControlRules,
      attendanceRules,
    ];

    defaultRuleSets.forEach((ruleSet) => {
      this.engine.addRuleSet(ruleSet);
    });
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    this.customActionHandlers.forEach((handler, type) => {
      this.engine.registerActionHandler(type, handler);
    });

    this.initialized = true;
  }

  registerActionHandler(type: string, handler: ActionHandler): void {
    this.customActionHandlers.set(type, handler);
    this.engine.registerActionHandler(type, handler);
  }

  registerActionHandlers(handlers: Record<string, ActionHandler>): void {
    Object.entries(handlers).forEach(([type, handler]) => {
      this.registerActionHandler(type, handler);
    });
  }

  addRuleSet(ruleSet: RuleSet, validate: boolean = true): { success: boolean; errors?: any[] } {
    if (validate) {
      const result = this.engine.validateRuleSet(ruleSet);
      if (!result.valid) {
        return { success: false, errors: result.errors };
      }
    }
    this.engine.addRuleSet(ruleSet, false);
    return { success: true };
  }

  removeRuleSet(ruleSetId: string): boolean {
    const existing = this.engine.getRuleSet(ruleSetId);
    if (existing) {
      this.engine.getRuleSet(ruleSetId);
      return true;
    }
    return false;
  }

  addRule(ruleSetId: string, rule: Rule): { success: boolean; errors?: any[] } {
    const existingRuleSet = this.engine.getRuleSet(ruleSetId);
    if (!existingRuleSet) {
      return { success: false, errors: [`RuleSet not found: ${ruleSetId}`] };
    }

    const validationResult = this.engine.validateRule(rule);
    if (!validationResult.valid) {
      return { success: false, errors: validationResult.errors };
    }

    const updatedRuleSet: RuleSet = {
      ...existingRuleSet,
      rules: [...existingRuleSet.rules, rule],
    };

    return this.addRuleSet(updatedRuleSet);
  }

  updateRule(ruleSetId: string, ruleId: string, updates: Partial<Rule>): { success: boolean; errors?: any[] } {
    const existingRuleSet = this.engine.getRuleSet(ruleSetId);
    if (!existingRuleSet) {
      return { success: false, errors: [`RuleSet not found: ${ruleSetId}`] };
    }

    const ruleIndex = existingRuleSet.rules.findIndex((r) => r.id === ruleId);
    if (ruleIndex === -1) {
      return { success: false, errors: [`Rule not found: ${ruleId}`] };
    }

    const updatedRule = { ...existingRuleSet.rules[ruleIndex], ...updates };
    const validationResult = this.engine.validateRule(updatedRule);
    if (!validationResult.valid) {
      return { success: false, errors: validationResult.errors };
    }

    const updatedRules = [...existingRuleSet.rules];
    updatedRules[ruleIndex] = updatedRule;

    const updatedRuleSet: RuleSet = {
      ...existingRuleSet,
      rules: updatedRules,
    };

    return this.addRuleSet(updatedRuleSet);
  }

  removeRule(ruleSetId: string, ruleId: string): boolean {
    const existingRuleSet = this.engine.getRuleSet(ruleSetId);
    if (!existingRuleSet) {
      return false;
    }

    const updatedRuleSet: RuleSet = {
      ...existingRuleSet,
      rules: existingRuleSet.rules.filter((r) => r.id !== ruleId),
    };

    this.engine.addRuleSet(updatedRuleSet, false);
    return true;
  }

  toggleRule(ruleSetId: string, ruleId: string, enabled: boolean): boolean {
    return this.updateRule(ruleSetId, ruleId, { enabled }).success;
  }

  async evaluate(ruleSetId: string, context: RuleContext): Promise<any> {
    if (!this.initialized) {
      await this.initialize();
    }
    return this.engine.evaluate(ruleSetId, context);
  }

  async evaluateRuleSet(ruleSet: RuleSet, context: RuleContext): Promise<any> {
    if (!this.initialized) {
      await this.initialize();
    }
    return this.engine.evaluate(ruleSet, context);
  }

  getRuleSet(id: string): RuleSet | undefined {
    return this.engine.getRuleSet(id);
  }

  getAllRuleSets(): RuleSet[] {
    const ruleSets: RuleSet[] = [];
    allHRRuleSets.forEach((rs) => {
      const loaded = this.engine.getRuleSet(rs.id);
      if (loaded) {
        ruleSets.push(loaded);
      }
    });
    return ruleSets;
  }

  exportConfiguration(): { ruleSets: RuleSet[]; customActions: string[] } {
    return {
      ruleSets: this.getAllRuleSets(),
      customActions: Array.from(this.customActionHandlers.keys()),
    };
  }

  importConfiguration(config: {
    ruleSets?: RuleSet[];
    customActions?: Record<string, ActionHandler>;
  }): { success: boolean; errors: any[] } {
    const errors: any[] = [];

    if (config.customActions) {
      this.registerActionHandlers(config.customActions);
    }

    if (config.ruleSets) {
      config.ruleSets.forEach((rs) => {
        const result = this.addRuleSet(rs);
        if (!result.success && result.errors) {
          errors.push(...result.errors);
        }
      });
    }

    return { success: errors.length === 0, errors };
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  reset(): void {
    this.engine = new RuleEngine();
    this.customActionHandlers.clear();
    this.initialized = false;
    this.setupDefaultActionHandlers();
    this.loadDefaultRuleSets();
  }
}

export {
  leaveApprovalRules,
  overtimeEligibilityRules,
  performanceBonusRules,
  onboardingRules,
  resignationRules,
  accessControlRules,
  attendanceRules,
  allHRRuleSets,
  HRActionHandlers,
};
