# HR Rule Engine - Agent Guidelines

## Build Commands

```bash
npm install          # Install dependencies
npm run build       # Build TypeScript to JavaScript
npm run dev         # Run the demo
npm run dev:validator # Run validator demo
npm start           # Run compiled demo
npm test            # Run tests
```

### Running a Single Test
```bash
npx jest --testPathPattern="specific-file"  # Jest
npx mocha --grep "test name"               # Mocha
```

## Project Structure

```
src/
├── types.ts                    # Type definitions
├── evaluator.ts                # Condition evaluation logic
├── rule-engine.ts              # Core rule engine class
├── rule-validator.ts           # Rule validation logic
├── hr-rules.ts                 # HR rule sets
├── hr-action-handlers.ts       # HR action handlers
└── index.ts                    # Public exports
```

## Code Style

### TypeScript Types
- `interface` for object shapes that may be extended; `type` for unions/aliases
- Explicit type annotations for function parameters/return types
- Avoid `any`; use `unknown` when type is truly unknown

```typescript
interface RuleCondition { field: string; operator: ConditionOperator; value?: any; }
type LogicalOperator = "AND" | "OR" | "NOT";
```

### Naming Conventions
- **Types/Interfaces/Classes**: PascalCase
- **Variables/Functions/Methods**: camelCase
- **Constants**: SCREAMING_SNAKE_CASE
- **File names**: kebab-case (`hr-rules.ts`)
- **String unions**: lowercase (`"eq"`, `"between"`)

```typescript
class ConditionEvaluator { ... }
private static readonly OPERATORS: Record<string, Function> = { ... };
```

### Import Organization
Order: standard library → third-party → relative. Use `import type` for type-only imports.

```typescript
import { ConditionOperator } from "./types";
import { ConditionEvaluator } from "./evaluator";
```

### Class Structure
- `readonly` for immutable properties
- Explicit visibility modifiers (`private`/`protected`/`public`)
- Static members before instance members
- Consistent `async`/`await`

```typescript
export class ConditionEvaluator {
  private static readonly operators: Record<ConditionOperator, Function> = { ... };
  static evaluate(value: any, operator: ConditionOperator, compareValue: any): boolean { ... }
}
```

### Error Handling
- Descriptive errors with context; template literals
- Validate inputs early and throw immediately

```typescript
throw new Error(`Unknown operator: ${operator}`);
throw new Error(`RuleSet not found: ${ruleSetOrId}`);
```

### Control Flow
- `switch`/`case` for enum-like values
- Early returns to reduce nesting
- `every()` and `some()` for array conditions

```typescript
switch (group.logicalOperator) {
  case "AND": return results.every((r) => r);
  case "OR": return results.some((r) => r);
  case "NOT": return !results[0];
  default: return results.every((r) => r);
}
```

### Null/Undefined Handling
- Optional chaining (`?.`) and nullish coalescing (`??`)
- Defensive checks at public API entry points

```typescript
const value = this.getNestedValue(context, condition.field);
return value !== null && value !== undefined;
context.leaveBalance?.annual ?? 0
```

### Maps and Collections
- `Map` for keyed collections with O(1) lookups
- `Record<K, V>` for fixed sets of known keys
- Spread operator for shallow copies

```typescript
private actionHandlers: Map<string, ActionHandler> = new Map();
context: { ...context }
rules: [...ruleSet.rules].sort(...)
```

## JSON Rule Definition Patterns

```typescript
interface Rule {
  id: string; name: string; description?: string;
  priority: number; enabled: boolean;
  condition: RuleGroup; actions: RuleAction[];
  metadata?: Record<string, any>;
}

interface RuleGroup {
  logicalOperator: "AND" | "OR" | "NOT";
  conditions: (Condition | RuleGroup)[];
}

interface Condition {
  field: string;               // Dot-notation (e.g., "employee.status")
  operator: ConditionOperator;
  value?: any;                // Single value
  values?: any[];             // Array for "in", "nin", "between"
}
```

## Supported Condition Operators

| Operator | Description | Value Type |
|----------|-------------|------------|
| `eq` | Equals | any |
| `neq` | Not equals | any |
| `gt`, `gte`, `lt`, `lte` | Comparison | number |
| `in`, `nin` | In/not in array | any[] |
| `contains`, `startsWith`, `endsWith` | String checks | string |
| `between` | Number in range | [number, number] |
| `isNull`, `isNotNull` | Null checks | - |
| `regex` | Regex match | string |
| `exists` | Field exists | - |

## Action Handler Registration

```typescript
const engine = new RuleEngine();
engine.registerActionHandler("customAction", async (action, context) => {
  context.customResult = action.params?.someValue;
});
```

## Common Patterns

### Adding a New Rule Set
1. Define `RuleSet` in a separate file (e.g., `hr-rules.ts`)
2. Export from `index.ts` if public
3. Add corresponding action handlers if needed

### Adding a New Operator
1. Add to `ConditionOperator` type in `types.ts`
2. Add evaluation logic in `evaluator.ts`

### Adding a New Action Handler
1. Define handler function
2. Register with `engine.registerActionHandler(type, handler)`

## Testing Guidelines
- Test files: `*.test.ts`
- Descriptive test names explaining the scenario
- Group related tests with `describe()` blocks
- Test both success and failure paths

## Rule Validation

Use `RuleValidator` to validate rules before adding them to the engine:

```typescript
import { RuleValidator, defaultValidator } from "./src";

const validator = new RuleValidator({ strictMode: true });
const result = validator.validateRuleSet(ruleSet);

if (!result.valid) {
  result.errors.forEach(e => console.log(`[${e.path}] ${e.message}`));
}
```

Validation includes:
- Operator validation (17 operators)
- Value type validation based on operator requirements
- Field path format validation
- Regex pattern validation
- Duplicate ID detection
- Rule structure validation

Integrate with engine:
```typescript
const engine = new RuleEngine({ strictMode: true });
const result = engine.addRuleSet(ruleSet, true); // validate=true
engine.validateRuleSetOrThrow(ruleSet); // throws on invalid
```
