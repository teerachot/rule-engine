import {
  RuleEngine,
  RuleValidator,
  defaultValidator,
  ValidationResult,
  RuleSet,
  Rule,
} from "../index";

function printResult(result: ValidationResult): void {
  console.log("Valid:", result.valid);
  if (result.errors.length > 0) {
    console.log("Errors:");
    result.errors.forEach((e) => {
      console.log(`  [${e.path}] ${e.message} (${e.code})`);
    });
  }
  if (result.warnings.length > 0) {
    console.log("Warnings:", result.warnings);
  }
}

async function demoBasicValidation(): Promise<void> {
  console.log("\n=== Basic Validation Demo ===\n");

  const validRuleSet: RuleSet = {
    id: "test-rules",
    name: "Test Rules",
    rules: [
      {
        id: "rule-1",
        name: "Valid Rule",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "employee.status", operator: "eq", value: "active" },
            { field: "employee.level", operator: "gte", value: 5 },
          ],
        },
        actions: [{ type: "approve" }],
      },
    ],
  };

  console.log("Valid RuleSet:");
  const result1 = defaultValidator.validateRuleSet(validRuleSet);
  printResult(result1);

  const invalidRuleSet: RuleSet = {
    id: "invalid-rules",
    name: "Invalid Rules",
    rules: [
      {
        id: "rule-1",
        name: "Missing Fields",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "employee.status", operator: "invalid-op" as any, value: "active" },
            { field: "employee.level" } as any,
          ],
        },
        actions: [{ type: "" }],
      },
    ],
  };

  console.log("\nInvalid RuleSet:");
  const result2 = defaultValidator.validateRuleSet(invalidRuleSet);
  printResult(result2);
}

async function demoOperatorValidation(): Promise<void> {
  console.log("\n=== Operator Validation Demo ===\n");

  const validator = new RuleValidator();

  console.log("Valid operators:", validator.getValidOperators());
  console.log("Valid logic operators:", validator.getValidLogicOperators());

  console.log("\nRequired value types:");
  validator.getValidOperators().forEach((op) => {
    console.log(`  ${op}: ${validator.getRequiredValueType(op)}`);
  });
}

async function demoInvalidConditions(): Promise<void> {
  console.log("\n=== Invalid Conditions Demo ===\n");

  const testCases = [
    {
      name: "Missing operator",
      condition: { field: "employee.status", value: "active" },
    },
    {
      name: "Invalid operator",
      condition: { field: "employee.status", operator: "xyz", value: "active" },
    },
    {
      name: "Comparison without number",
      condition: { field: "employee.level", operator: "gt", value: "five" },
    },
    {
      name: "In operator without array",
      condition: { field: "employee.type", operator: "in", value: "full-time" },
    },
    {
      name: "Between with invalid range",
      condition: { field: "employee.level", operator: "between", values: "5" as any },
    },
    {
      name: "Regex with invalid pattern",
      condition: { field: "employee.code", operator: "regex", value: "[invalid" },
    },
    {
      name: "Invalid field path",
      condition: { field: "employee.123", operator: "eq", value: "test" },
    },
    {
      name: "Valid condition",
      condition: { field: "employee.status", operator: "eq", value: "active" },
    },
  ];

  for (const testCase of testCases) {
    const validator = new RuleValidator();
    const errors = (validator as any).validateCondition(
      testCase.condition,
      "test"
    );
    console.log(`${testCase.name}:`);
    if (errors.length === 0) {
      console.log("  ✓ Valid");
    } else {
      errors.forEach((e: any) => console.log(`  ✗ ${e.message}`));
    }
  }
}

async function demoEngineIntegration(): Promise<void> {
  console.log("\n=== Engine Integration Demo ===\n");

  const engine = new RuleEngine({ strictMode: true });

  const invalidRuleSet: RuleSet = {
    id: "test-rules",
    name: "Test Rules",
    rules: [
      {
        id: "rule-1",
        name: "Rule with invalid operator",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "employee.status", operator: "bad-op" as any, value: "active" },
          ],
        },
        actions: [{ type: "approve" }],
      },
    ],
  };

  console.log("Adding invalid ruleSet with validate=true:");
  const result = engine.addRuleSet(invalidRuleSet, true);
  printResult(result);

  console.log("\nAdding invalid ruleSet with validate=false:");
  engine.addRuleSet(invalidRuleSet, false);
  console.log("Added (no validation):", true);

  console.log("\nTrying to validate existing rules:");
  const existingRuleSet = engine.getRuleSet("test-rules");
  if (existingRuleSet) {
    const validateResult = engine.validateRuleSet(existingRuleSet);
    printResult(validateResult);
  }

  console.log("\nValidating with throw:");
  try {
    engine.validateRuleSetOrThrow(invalidRuleSet);
  } catch (e) {
    console.log("Caught expected error:", (e as Error).message.split("\n")[0]);
  }
}

async function demoDuplicateIds(): Promise<void> {
  console.log("\n=== Duplicate ID Detection Demo ===\n");

  const ruleSetWithDuplicates: RuleSet = {
    id: "test",
    name: "Test",
    rules: [
      {
        id: "duplicate-id",
        name: "First Rule",
        priority: 1,
        enabled: true,
        condition: { logicalOperator: "AND", conditions: [] },
        actions: [{ type: "action1" }],
      },
      {
        id: "duplicate-id",
        name: "Second Rule",
        priority: 2,
        enabled: true,
        condition: { logicalOperator: "AND", conditions: [] },
        actions: [{ type: "action2" }],
      },
    ],
  };

  const result = defaultValidator.validateRuleSet(ruleSetWithDuplicates);
  printResult(result);
}

async function main(): Promise<void> {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║           Rule Validator Demo                                ║");
  console.log("╚════════════════════════════════════════════════════════════╝");

  await demoBasicValidation();
  await demoOperatorValidation();
  await demoInvalidConditions();
  await demoEngineIntegration();
  await demoDuplicateIds();

  console.log("\n╔════════════════════════════════════════════════════════════╗");
  console.log("║           Validation Features Summary                       ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log(`
✓ Operator validation (17 operators supported)
✓ Value type validation based on operator
✓ Field path format validation
✓ Regex pattern validation
✓ Rule structure validation
✓ Duplicate ID detection
✓ Strict mode for warnings
✓ Integration with RuleEngine
  `);
}

main().catch(console.error);
