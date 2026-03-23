# HR Rule Engine

A JSON-based rule engine for HR business rules. Define complex business rules using JSON and evaluate them against employee data to trigger actions.

## Features

- **JSON-based Rule Definition**: Define rules, conditions, and actions using JSON
- **17 Condition Operators**: eq, neq, gt, gte, lt, lte, in, nin, contains, startsWith, endsWith, between, isNull, isNotNull, regex, exists
- **Logical Operators**: AND, OR, NOT for complex condition trees
- **Priority-based Evaluation**: Rules are evaluated by priority (highest first)
- **Extensible Actions**: Register custom action handlers for any business logic
- **Rule Validation**: Comprehensive validation for rules, conditions, and values
- **TypeScript**: Full type safety with TypeScript

## Installation

```bash
npm install
```

## Quick Start

```typescript
import { RuleEngine, HRActionHandlers } from "./src";

// Create engine and register handlers
const engine = new RuleEngine();
const handlers = new HRActionHandlers();
handlers.getHandlers().forEach((handler, type) => {
  engine.registerActionHandler(type, handler);
});

// Define a rule set
const ruleSet = {
  id: "leave-rules",
  name: "Leave Approval Rules",
  rules: [
    {
      id: "probation-limit",
      name: "Probation Leave Limit",
      priority: 100,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.status", operator: "eq", value: "probation" },
          { field: "leaveRequest.type", operator: "eq", value: "annual" }
        ]
      },
      actions: [
        { type: "setApprovalLimit", params: { maxDays: 5 } },
        { type: "requireManagerApproval" }
      ]
    }
  ]
};

// Add rule set and evaluate
engine.addRuleSet(ruleSet);

const context = {
  employee: { id: "EMP001", status: "probation" },
  leaveRequest: { type: "annual", duration: 7 }
};

const result = await engine.evaluate("leave-rules", context);
console.log(result.context);
```

## Rule Definition Structure

```typescript
interface Rule {
  id: string;                    // Unique identifier
  name: string;                  // Human-readable name
  description?: string;          // Optional description
  priority: number;              // Higher = evaluated first
  enabled: boolean;              // Active or disabled
  condition: RuleGroup;          // Condition tree
  actions: RuleAction[];         // Actions when matched
  metadata?: Record<string, any>;
}

interface RuleGroup {
  logicalOperator: "AND" | "OR" | "NOT";
  conditions: (Condition | RuleGroup)[];
}

interface Condition {
  field: string;                 // Dot-notation path
  operator: ConditionOperator;
  value?: any;                  // Single value
  values?: any[];               // Array for "in", "nin", "between"
}
```

## Condition Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `eq` | Equals | `{ field: "status", operator: "eq", value: "active" }` |
| `neq` | Not equals | `{ field: "status", operator: "neq", value: "terminated" }` |
| `gt` | Greater than | `{ field: "yearsOfService", operator: "gt", value: 5 }` |
| `gte` | Greater or equal | `{ field: "level", operator: "gte", value: 8 }` |
| `lt` | Less than | `{ field: "balance", operator: "lt", value: 10 }` |
| `lte` | Less or equal | `{ field: "age", operator: "lte", value: 65 }` |
| `in` | In array | `{ field: "role", operator: "in", values: ["admin", "manager"] }` |
| `nin` | Not in array | `{ field: "type", operator: "nin", values: ["contractor"] }` |
| `contains` | String/array contains | `{ field: "name", operator: "contains", value: "John" }` |
| `startsWith` | String starts with | `{ field: "email", operator: "startsWith", value: "admin" }` |
| `endsWith` | String ends with | `{ field: "email", operator: "endsWith", value: "@company.com" }` |
| `between` | Number in range | `{ field: "score", operator: "between", values: [70, 100] }` |
| `isNull` | Is null/undefined | `{ field: "manager", operator: "isNull" }` |
| `isNotNull` | Is not null | `{ field: "email", operator: "isNotNull" }` |
| `regex` | Regex match | `{ field: "code", operator: "regex", value: "^[A-Z]{3}$" }` |
| `exists` | Field exists | `{ field: "emergencyContact", operator: "exists" }` |

## Nested Conditions

Combine conditions with AND, OR, NOT:

```typescript
{
  logicalOperator: "AND",
  conditions: [
    { field: "status", operator: "eq", value: "active" },
    { field: "level", operator: "gte", value: 5 },
    {
      logicalOperator: "OR",
      conditions: [
        { field: "department", operator: "eq", value: "Engineering" },
        { field: "department", operator: "eq", value: "Product" }
      ]
    }
  ]
}
```

## Pre-built HR Rules

The library includes ready-to-use HR rule sets:

```typescript
import {
  leaveApprovalRules,
  overtimeEligibilityRules,
  performanceBonusRules,
  onboardingRules,
  resignationRules,
  accessControlRules,
  attendanceRules,
  allHRRuleSets
} from "./src/hr-rules";

// Add all HR rules at once
const handlers = new HRActionHandlers();
handlers.getHandlers().forEach((handler, type) => {
  engine.registerActionHandler(type, handler);
});

allHRRuleSets.forEach(ruleSet => engine.addRuleSet(ruleSet));
```

### Leave Approval Rules

- Probation employee leave limits
- Seniority-based extra leave
- Sick leave medical certificate requirements
- Emergency leave auto-approval
- Insufficient balance checks

### Performance Bonus Rules

- Probation no bonus
- Rating-based bonus percentages
- Tenure bonus for senior employees
- Performance improvement action plans

### Onboarding Rules

- IT equipment provisioning by employee type
- Probation period setup based on role level
- Compliance training assignment

### Resignation Rules

- Notice period by employee level
- Outstanding balance calculations
- Knowledge transfer requirements
- Exit interview scheduling

## Custom Action Handlers

Register your own actions:

```typescript
engine.registerActionHandler("sendEmail", async (action, context) => {
  const { to, subject } = action.params!;
  console.log(`Sending email to ${to}: ${subject}`);
  context.emailSent = true;
});

// Use in rules
actions: [
  { type: "sendEmail", params: { to: "hr@company.com", subject: "New Request" } }
]
```

## Scripts

```bash
npm run build        # Build TypeScript
npm run dev          # Run demo
npm run dev:validator # Run validator demo
npm start            # Run compiled demo
npm test             # Run tests
```

## Rule Validation

Validate rules before adding them to the engine:

```typescript
import { RuleValidator, defaultValidator, RuleEngine } from "./src";

const validator = new RuleValidator({ strictMode: true });
const result = validator.validateRuleSet(ruleSet);

if (!result.valid) {
  result.errors.forEach(e => {
    console.log(`[${e.path}] ${e.message}`);
  });
}

// Or validate when adding to engine
const engine = new RuleEngine({ strictMode: true });
engine.addRuleSet(ruleSet, true); // validate=true

// Or throw on invalid
engine.validateRuleSetOrThrow(ruleSet);
```

### Validation Checks

- **Operator validation**: Ensures only valid operators are used
- **Value type validation**: Validates values match operator requirements
- **Field path validation**: Checks dot-notation paths are valid
- **Regex validation**: Tests regex patterns are valid
- **Duplicate ID detection**: Finds duplicate rule IDs
- **Structure validation**: Ensures required fields exist

## Project Structure

```
src/
├── types.ts              # Type definitions
├── evaluator.ts          # Condition evaluation
├── rule-engine.ts        # Core engine
├── rule-validator.ts     # Rule validation
├── hr-rules.ts           # Pre-built HR rules
├── hr-action-handlers.ts # HR action handlers
└── index.ts             # Exports
```

## License

MIT
