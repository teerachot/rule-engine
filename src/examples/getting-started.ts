import { 
  RuleEngine, 
  RuleContext, 
  RuleSet,
  Rule,
  ConditionOperator,
  LogicalOperator
} from "../index";

async function basicExample(): Promise<void> {
  console.log("\n=== 1. Basic Setup ===");
  
  const engine = new RuleEngine();

  engine.registerActionHandler("sendEmail", async (action, context) => {
    console.log(`[Action] Sending email to ${context.user?.email}`);
    context.notificationSent = true;
  });

  engine.registerActionHandler("updateStatus", async (action, context) => {
    const newStatus = action.params?.status || "unknown";
    console.log(`[Action] Updating status to: ${newStatus}`);
    context.status = newStatus;
  });

  const ruleSet: RuleSet = {
    id: "user-onboarding",
    name: "User Onboarding Rules",
    rules: [
      {
        id: "welcome-email",
        name: "Send Welcome Email",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "user.isNew", operator: "eq", value: true },
            { field: "user.email", operator: "exists" }
          ]
        },
        actions: [
          { type: "sendEmail", params: { subject: "Welcome!" } },
          { type: "updateStatus", params: { status: "onboarded" } }
        ]
      }
    ]
  };

  engine.addRuleSet(ruleSet);

  const context: RuleContext = {
    user: {
      id: "U001",
      name: "John Doe",
      email: "john@example.com",
      isNew: true
    }
  };

  const result = await engine.evaluate("user-onboarding", context);
  console.log("Matched rules:", result.results.filter(r => r.matched).map(r => r.ruleName));
}

async function operatorsExample(): Promise<void> {
  console.log("\n=== 2. Condition Operators ===");

  const engine = new RuleEngine();
  const results: string[] = [];

  engine.registerActionHandler("approve", async (action, context) => {
    results.push("Approved!");
  });

  const ruleSet: RuleSet = {
    id: "approval-rules",
    name: "Approval Rules",
    rules: [
      {
        id: "eq-check",
        name: "Equals Check",
        priority: 10,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "status", operator: "eq", value: "active" }
          ]
        },
        actions: [{ type: "approve" }]
      },
      {
        id: "gt-check",
        name: "Greater Than Check",
        priority: 20,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "score", operator: "gt", value: 80 }
          ]
        },
        actions: [{ type: "approve" }]
      },
      {
        id: "in-check",
        name: "In Array Check",
        priority: 30,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "role", operator: "in", values: ["admin", "manager", "superuser"] }
          ]
        },
        actions: [{ type: "approve" }]
      },
      {
        id: "between-check",
        name: "Between Check",
        priority: 40,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "age", operator: "between", values: [18, 65] }
          ]
        },
        actions: [{ type: "approve" }]
      },
      {
        id: "contains-check",
        name: "String Contains Check",
        priority: 50,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "username", operator: "contains", value: "admin" }
          ]
        },
        actions: [{ type: "approve" }]
      }
    ]
  };

  engine.addRuleSet(ruleSet);

  const testContext: RuleContext = {
    status: "active",
    score: 85,
    role: "manager",
    age: 30,
    username: "admin_user"
  };

  await engine.evaluate("approval-rules", testContext);
  console.log("Results:", results);
}

async function logicalOperatorsExample(): Promise<void> {
  console.log("\n=== 3. Logical Operators (AND/OR/NOT) ===");

  const engine = new RuleEngine();
  const matches: string[] = [];

  engine.registerActionHandler("match", async () => {
    matches.push("matched");
  });

  const ruleSet: RuleSet = {
    id: "logical-rules",
    name: "Logical Operators Rules",
    rules: [
      {
        id: "and-rule",
        name: "AND Rule",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "a", operator: "eq", value: true },
            { field: "b", operator: "eq", value: true }
          ]
        },
        actions: [{ type: "match" }]
      },
      {
        id: "or-rule",
        name: "OR Rule",
        priority: 90,
        enabled: true,
        condition: {
          logicalOperator: "OR",
          conditions: [
            { field: "x", operator: "eq", value: 1 },
            { field: "y", operator: "eq", value: 2 }
          ]
        },
        actions: [{ type: "match" }]
      },
      {
        id: "nested-rule",
        name: "Nested AND/OR",
        priority: 80,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "type", operator: "eq", value: "premium" },
            {
              logicalOperator: "OR",
              conditions: [
                { field: "credits", operator: "gte", value: 100 },
                { field: "lifetime", operator: "eq", value: true }
              ]
            }
          ]
        },
        actions: [{ type: "match" }]
      }
    ]
  };

  engine.addRuleSet(ruleSet);

  const context: RuleContext = {
    a: true,
    b: true,
    x: 0,
    y: 2,
    type: "premium",
    credits: 50,
    lifetime: true
  };

  await engine.evaluate("logical-rules", context);
  console.log("Matched:", matches.length, "rules");
}

async function customActionWithContext(): Promise<void> {
  console.log("\n=== 4. Custom Actions with Context ===");

  const engine = new RuleEngine();

  engine.registerActionHandler("calculateDiscount", async (action, context) => {
    const discount = action.params?.percentage || 0;
    const basePrice = context.product?.price || 0;
    const discountAmount = basePrice * (discount / 100);
    
    context.finalPrice = basePrice - discountAmount;
    context.discountApplied = discount;
    console.log(`[Action] Discount: ${discount}% = $${discountAmount.toFixed(2)}`);
  });

  engine.registerActionHandler("logAction", async (action, context) => {
    const message = action.params?.message || "Action logged";
    console.log(`[Action] Log: ${message} for ${context.user?.name}`);
  });

  const ruleSet: RuleSet = {
    id: "discount-rules",
    name: "Discount Rules",
    rules: [
      {
        id: "vip-discount",
        name: "VIP Customer Discount",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "user.membership", operator: "eq", value: "vip" }
          ]
        },
        actions: [
          { type: "calculateDiscount", params: { percentage: 20 } },
          { type: "logAction", params: { message: "VIP discount applied" } }
        ]
      },
      {
        id: "seasonal-discount",
        name: "Seasonal Discount",
        priority: 90,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "isHolidaySeason", operator: "eq", value: true }
          ]
        },
        actions: [
          { type: "calculateDiscount", params: { percentage: 15 } },
          { type: "logAction", params: { message: "Seasonal discount applied" } }
        ]
      }
    ]
  };

  engine.addRuleSet(ruleSet);

  const context: RuleContext = {
    user: { id: "U001", name: "Jane", membership: "vip" },
    product: { id: "P001", name: "Laptop", price: 1000 },
    isHolidaySeason: true
  };

  const result = await engine.evaluate("discount-rules", context);
  console.log("Final price:", result.context.finalPrice);
  console.log("Discount applied:", result.context.discountApplied, "%");
}

async function priorityExample(): Promise<void> {
  console.log("\n=== 5. Rule Priority ===");

  const engine = new RuleEngine();
  const executionOrder: string[] = [];

  engine.registerActionHandler("track", async (action, context) => {
    executionOrder.push(action.params?.ruleName || "unknown");
  });

  const ruleSet: RuleSet = {
    id: "priority-test",
    name: "Priority Test Rules",
    rules: [
      { id: "low", name: "Low Priority", priority: 10, enabled: true, condition: { logicalOperator: "AND", conditions: [] }, actions: [{ type: "track", params: { ruleName: "low" } }] },
      { id: "medium", name: "Medium Priority", priority: 50, enabled: true, condition: { logicalOperator: "AND", conditions: [] }, actions: [{ type: "track", params: { ruleName: "medium" } }] },
      { id: "high", name: "High Priority", priority: 100, enabled: true, condition: { logicalOperator: "AND", conditions: [] }, actions: [{ type: "track", params: { ruleName: "high" } }] },
      { id: "critical", name: "Critical Priority", priority: 200, enabled: true, condition: { logicalOperator: "AND", conditions: [] }, actions: [{ type: "track", params: { ruleName: "critical" } }] }
    ]
  };

  engine.addRuleSet(ruleSet);
  await engine.evaluate("priority-test", {});

  console.log("Execution order:", executionOrder.join(" -> "));
}

async function dynamicContextExample(): Promise<void> {
  console.log("\n=== 6. Dynamic Context Evaluation ===");

  const engine = new RuleEngine();

  engine.registerActionHandler("process", async (action, context) => {
    console.log(`[Action] Processing ${context.type} with value: ${context.value}`);
  });

  const ruleSet: RuleSet = {
    id: "dynamic-rules",
    name: "Dynamic Rules",
    rules: [
      {
        id: "process-order",
        name: "Process Order",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND",
          conditions: [
            { field: "type", operator: "eq", value: "order" },
            { field: "value", operator: "gt", value: 0 }
          ]
        },
        actions: [{ type: "process" }]
      }
    ]
  };

  engine.addRuleSet(ruleSet);

  const scenarios = [
    { type: "order", value: 100 },
    { type: "order", value: 0 },
    { type: "refund", value: 50 }
  ];

  for (const context of scenarios) {
    const result = await engine.evaluate("dynamic-rules", context);
    console.log(`Context:`, context, `-> Matched: ${result.matched}`);
  }
}

async function validationExample(): Promise<void> {
  console.log("\n=== 7. Rule Validation ===");

  const engine = new RuleEngine();

  const invalidRule: Rule = {
    id: "invalid",
    name: "Invalid Rule",
    priority: 100,
    enabled: true,
    condition: {
      logicalOperator: "AND",
      conditions: [
        { field: "test", operator: "invalid_operator" as ConditionOperator, value: true }
      ]
    },
    actions: []
  };

  const result = engine.validateRule(invalidRule);
  console.log("Validation result:", result.valid ? "Valid" : "Invalid");
  if (!result.valid) {
    result.errors.forEach(e => console.log(`  Error: ${e.message}`));
  }

  const validRule: Rule = {
    id: "valid",
    name: "Valid Rule",
    priority: 100,
    enabled: true,
    condition: {
      logicalOperator: "AND",
      conditions: [
        { field: "field1", operator: "eq", value: "test" },
        { field: "field2", operator: "gt", value: 10 }
      ]
    },
    actions: [{ type: "someAction" }]
  };

  const validResult = engine.validateRule(validRule);
  console.log("Valid rule:", validResult.valid ? "Valid" : "Invalid");
}

async function main(): Promise<void> {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║          Rule Engine Library - Usage Examples             ║");
  console.log("╚════════════════════════════════════════════════════════════╝");

  await basicExample();
  await operatorsExample();
  await logicalOperatorsExample();
  await customActionWithContext();
  await priorityExample();
  await dynamicContextExample();
  await validationExample();

  console.log("\n✓ All examples completed!");
}

main().catch(console.error);
