# Rule Engine

A JSON-based rule engine. Define complex business rules using JSON and evaluate them against employee data to trigger actions.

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

## Example with hr system case

### create HRRuleEngineService

the HR rule engine with pre-built rules and actions:

```typescript
import { HRRuleEngineService } from "./src/examples/hr-module";
import { RuleContext } from "./src/index";

// Create service with default HR rules
const service = new HRRuleEngineService();
await service.initialize();

// Evaluate leave request
const context: RuleContext = {
  employee: {
    id: "EMP001",
    name: "John Doe",
    status: "probation",
    yearsOfService: 0.5,
    leaveBalance: { annual: 10, sick: 14 }
  },
  leaveRequest: {
    type: "annual",
    duration: 7,
    reason: "Family vacation"
  }
};

const result = await service.evaluate("leave-approval", context);
console.log("Approved:", result.context.approved);
console.log("Approval Limit:", result.context.approvalLimit);
console.log("Remarks:", result.context.remarks);
```

## Use Cases

### 1. Leave Approval

```typescript
// Evaluate different leave scenarios
const probationLeave = await service.evaluate("leave-approval", {
  employee: { status: "probation", yearsOfService: 0.5 },
  leaveRequest: { type: "annual", duration: 7 }
});
// Result: approvalLimit: 5, requiresManagerApproval: true

const emergencyLeave = await service.evaluate("leave-approval", {
  employee: { status: "active", yearsOfService: 3 },
  leaveRequest: { type: "emergency", duration: 2, reason: "Family emergency" }
});
// Result: approved: true (auto-approved)
```

### 2. Performance Bonus Calculation

```typescript
const bonusResult = await service.evaluate("performance-bonus", {
  employee: { status: "active", yearsOfService: 12 },
  performanceReview: { rating: "A", hasMetGoals: true },
  bonus: { eligible: true }
});
// Result: bonusCalculation: { performance: 30, tenure: 5, total: 35 }
```

### 3. Employee Onboarding

```typescript
const onboardingResult = await service.evaluate("onboarding", {
  employee: {
    id: "EMP001",
    name: "Emily Davis",
    employeeType: "full-time",
    department: "Engineering",
    position: { level: 3, title: "Developer" }
  }
});
// Result: probationPeriod: 3, equipmentToProvision: ["laptop", "monitor"...], 
//         trainingCourses: ["code_of_conduct", "safety_101"...]
```

### 4. Custom Business Rules

```typescript
// Register custom action
service.registerActionHandler("sendPromotionEmail", async (action, context) => {
  console.log(`Sending promotion email to ${context.employee?.email}`);
  context.promotionEmailSent = true;
});

// Add custom rule set
const customRules = {
  id: "promotion-rules",
  name: "Promotion Rules",
  rules: [
    {
      id: "promotion-eligible",
      name: "Promotion Eligible",
      priority: 100,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.yearsOfService", operator: "gte", value: 3 },
          { field: "performanceReview.rating", operator: "in", values: ["A", "B"] }
        ]
      },
      actions: [
        { type: "sendPromotionEmail", params: { subject: "Promotion!" } },
        { type: "notifyHR", params: { message: "Employee eligible for promotion" } }
      ]
    }
  ]
};

service.addRuleSet(customRules);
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
  field: string;                 // Dot-notation path (e.g., "employee.status")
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



### Pre-built HR Rules

Import from `hr-module`:

```typescript
import { 
  HRRuleEngineService,
  leaveApprovalRules,
  overtimeEligibilityRules,
  performanceBonusRules,
  onboardingRules,
  resignationRules,
  accessControlRules,
  attendanceRules,
  HRActionHandlers
} from "./src/examples/hr-module";
```

### Available Rule Sets

| Rule Set | Description |
|----------|-------------|
| `leave-approval` | Leave request approval based on employee status |
| `overtime-eligibility` | Overtime eligibility and rate calculation |
| `performance-bonus` | Performance bonus calculation |
| `onboarding` | Employee onboarding process |
| `resignation` | Resignation processing and notice periods |
| `access-control` | System and building access rules |
| `attendance` | Attendance tracking and policies |

### Available Action Handlers (40+)

| Category | Actions |
|----------|---------|
| Approval | `setApprovalLimit`, `requireManagerApproval`, `requireHRApproval`, `autoApprove`, `reject` |
| Leave | `grantExtraLeave`, `requireDocument`, `deductFromLeave` |
| Bonus | `setBonusEligibility`, `calculateBonus`, `grantAward` |
| Onboarding | `provisionEquipment`, `createEmailAccount`, `setProbationPeriod`, `assignTraining` |
| Resignation | `setNoticePeriod`, `initiateExitChecklist`, `scheduleExitInterview` |
| Access | `grantAccess`, `setAccessExpiry` |
| Notification | `notifyHR`, `notifyEmployee`, `notifyExecutive`, `sendNotification` |

### HRRuleEngineService API

```typescript
const service = new HRRuleEngineService({
  strictMode: false,      // Enable strict validation
  loadDefaultRules: true  // Load pre-built HR rules
});

await service.initialize();

// Register custom action handlers
service.registerActionHandler("customAction", async (action, context) => {
  // Handle custom action
});

// Add custom rule set
service.addRuleSet(customRuleSet, true); // validate before adding

// Add rule to existing rule set
service.addRule("leave-approval", newRule);

// Evaluate rules
const result = await service.evaluate("leave-approval", context);

// Get rule sets
const ruleSet = service.getRuleSet("leave-approval");
const allRuleSets = service.getAllRuleSets();

// Export/Import configuration
const config = service.exportConfiguration();
service.importConfiguration({ ruleSets: [...], customActions: {...} });

// Reset to defaults
service.reset();
```


## Using Core RuleEngine

For custom rule engines 

```typescript
import { RuleEngine } from "./src/index";

const engine = new RuleEngine();

// Register custom action handler
engine.registerActionHandler("sendEmail", async (action, context) => {
  console.log(`Sending email: ${action.params?.subject}`);
  context.emailSent = true;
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

engine.addRuleSet(ruleSet);

const context = {
  employee: { id: "EMP001", status: "probation" },
  leaveRequest: { type: "annual", duration: 7 }
};

const result = await engine.evaluate("leave-rules", context);
console.log(result.context);
```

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


## Rule Validation

```typescript
import { RuleValidator } from "./src/index";

const validator = new RuleValidator({ strictMode: true });
const result = validator.validateRuleSet(ruleSet);

if (!result.valid) {
  result.errors.forEach(e => {
    console.log(`[${e.path}] ${e.message}`);
  });
}

// Or use service method
const service = new HRRuleEngineService();
const validation = service.engine.validateRuleSet(ruleSet);
```

## Scripts

```bash
npm run build              # Build TypeScript
npm run dev                # Run HR demo
npm run dev:getting-started # Run basic examples
npm run dev:hr-module      # Run HR module examples
npm run dev:validator      # Run validator demo
npm start                  # Run compiled demo
```

## Project Structure

```
src/
├── index.ts                    # Core exports
├── types.ts                    # Type definitions
├── evaluator.ts                # Condition evaluation logic
├── rule-engine.ts              # Core rule engine class
├── rule-validator.ts           # Rule validation logic
└── examples/
    ├── demo.ts                 # Full HR demo
    ├── getting-started.ts      # Basic usage examples
    ├── hr-module.ts            # HR service wrapper
    ├── hr-module-demo.ts       # HR service examples
    ├── hr-rules.ts             # Pre-built HR rules
    ├── hr-action-handlers.ts   # HR action handlers
    └── validator-demo.ts       # Validation examples
```

## License

MIT
