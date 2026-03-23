import {
  RuleEngine,
  RuleContext,
  RuleSet,
} from "../index";
import {
  HRActionHandlers,
  leaveApprovalRules,
  overtimeEligibilityRules,
  performanceBonusRules,
  onboardingRules,
  resignationRules,
} from "./hr-module";

function printHeader(title: string): void {
  console.log("\n" + "=".repeat(60));
  console.log(`  ${title}`);
  console.log("=".repeat(60));
}

function printContext(label: string, context: RuleContext): void {
  console.log(`\n📋 ${label}:`);
  console.log(JSON.stringify(context, null, 2));
}

async function demoLeaveApproval(): Promise<void> {
  printHeader("USE CASE 1: Leave Approval");

  const engine = new RuleEngine();
  const handlers = new HRActionHandlers();
  handlers.getHandlers().forEach((handler, type) => {
    engine.registerActionHandler(type, handler);
  });
  engine.addRuleSet(leaveApprovalRules);

  console.log("\n--- Scenario A: Probation Employee Annual Leave Request ---");
  const contextA: RuleContext = {
    employee: {
      id: "EMP001",
      name: "John Doe",
      status: "probation",
      yearsOfService: 0.5,
      leaveBalance: { annual: 10, sick: 14 },
    },
    leaveRequest: {
      type: "annual",
      duration: 7,
      reason: "Family vacation",
    },
  };
  printContext("Input", contextA);
  const resultA = await engine.evaluate("leave-approval", contextA);
  console.log("\n✅ Matched Rules:", resultA.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultA.context);

  console.log("\n--- Scenario B: Senior Employee Leave Request ---");
  const contextB: RuleContext = {
    employee: {
      id: "EMP002",
      name: "Jane Smith",
      status: "active",
      yearsOfService: 7,
      leaveBalance: { annual: 15, sick: 14 },
    },
    leaveRequest: {
      type: "annual",
      duration: 5,
      reason: "Personal",
    },
  };
  printContext("Input", contextB);
  const resultB = await engine.evaluate("leave-approval", contextB);
  console.log("\n✅ Matched Rules:", resultB.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultB.context);

  console.log("\n--- Scenario C: Emergency Leave Request ---");
  const contextC: RuleContext = {
    employee: {
      id: "EMP003",
      name: "Bob Wilson",
      status: "active",
      yearsOfService: 3,
      leaveBalance: { annual: 12, sick: 14 },
    },
    leaveRequest: {
      type: "emergency",
      duration: 2,
      reason: "Family emergency",
    },
  };
  printContext("Input", contextC);
  const resultC = await engine.evaluate("leave-approval", contextC);
  console.log("\n✅ Matched Rules:", resultC.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultC.context);
}

async function demoPerformanceBonus(): Promise<void> {
  printHeader("USE CASE 2: Performance Bonus Calculation");

  const engine = new RuleEngine();
  const handlers = new HRActionHandlers();
  handlers.getHandlers().forEach((handler, type) => {
    engine.registerActionHandler(type, handler);
  });
  engine.addRuleSet(performanceBonusRules);

  console.log("\n--- Scenario A: Outstanding Performer (10+ years) ---");
  const contextA: RuleContext = {
    employee: {
      id: "EMP010",
      name: "Sarah Johnson",
      status: "active",
      yearsOfService: 12,
    },
    performanceReview: {
      rating: "A",
      hasMetGoals: true,
      reviewDate: "2024-12-31",
    },
    bonus: { eligible: true },
  };
  printContext("Input", contextA);
  const resultA = await engine.evaluate("performance-bonus", contextA);
  console.log("\n✅ Matched Rules:", resultA.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultA.context);

  console.log("\n--- Scenario B: Probation Employee ---");
  const contextB: RuleContext = {
    employee: {
      id: "EMP011",
      name: "Mike Brown",
      status: "probation",
      yearsOfService: 0.5,
    },
    performanceReview: {
      rating: "A",
      hasMetGoals: true,
    },
    bonus: { eligible: true },
  };
  printContext("Input", contextB);
  const resultB = await engine.evaluate("performance-bonus", contextB);
  console.log("\n✅ Matched Rules:", resultB.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultB.context);
}

async function demoOnboarding(): Promise<void> {
  printHeader("USE CASE 3: Employee Onboarding");

  const engine = new RuleEngine();
  const handlers = new HRActionHandlers();
  handlers.getHandlers().forEach((handler, type) => {
    engine.registerActionHandler(type, handler);
  });
  engine.addRuleSet(onboardingRules);

  console.log("\n--- Scenario A: Full-Time Employee (Standard Level) ---");
  const contextA: RuleContext = {
    employee: {
      id: "EMP020",
      name: "Emily Davis",
      employeeType: "full-time",
      department: "Marketing",
      position: { level: 3, title: "Marketing Specialist" },
      startDate: "2025-01-15",
    },
  };
  printContext("Input", contextA);
  const resultA = await engine.evaluate("onboarding", contextA);
  console.log("\n✅ Matched Rules:", resultA.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultA.context);

  console.log("\n--- Scenario B: Senior Executive Hire ---");
  const contextB: RuleContext = {
    employee: {
      id: "EMP021",
      name: "Robert Chen",
      employeeType: "full-time",
      department: "Engineering",
      position: { level: 8, title: "VP of Engineering" },
      startDate: "2025-02-01",
    },
  };
  printContext("Input", contextB);
  const resultB = await engine.evaluate("onboarding", contextB);
  console.log("\n✅ Matched Rules:", resultB.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultB.context);
}

async function demoResignation(): Promise<void> {
  printHeader("USE CASE 4: Resignation Processing");

  const engine = new RuleEngine();
  const handlers = new HRActionHandlers();
  handlers.getHandlers().forEach((handler, type) => {
    engine.registerActionHandler(type, handler);
  });
  engine.addRuleSet(resignationRules);

  console.log("\n--- Scenario A: Standard Employee Resignation ---");
  const contextA: RuleContext = {
    employee: {
      id: "EMP030",
      name: "Lisa Anderson",
      employeeType: "full-time",
      position: { level: 4, title: "Accountant" },
      status: "active",
    },
    resignation: {
      isVoluntary: true,
      isFinal: true,
      submittedDate: "2025-01-10",
    },
  };
  printContext("Input", contextA);
  const resultA = await engine.evaluate("resignation", contextA);
  console.log("\n✅ Matched Rules:", resultA.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultA.context);

  console.log("\n--- Scenario B: Senior Executive Resignation ---");
  const contextB: RuleContext = {
    employee: {
      id: "EMP031",
      name: "Michael Wong",
      employeeType: "full-time",
      position: { level: 9, title: "Chief Technology Officer" },
      status: "active",
    },
    resignation: {
      isVoluntary: true,
      isFinal: true,
      submittedDate: "2025-01-10",
    },
  };
  printContext("Input", contextB);
  const resultB = await engine.evaluate("resignation", contextB);
  console.log("\n✅ Matched Rules:", resultB.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultB.context);
}

async function demoOvertimeEligibility(): Promise<void> {
  printHeader("USE CASE 5: Overtime Eligibility");

  const engine = new RuleEngine();
  const handlers = new HRActionHandlers();
  handlers.getHandlers().forEach((handler, type) => {
    engine.registerActionHandler(type, handler);
  });
  engine.addRuleSet(overtimeEligibilityRules);

  console.log("\n--- Scenario A: Holiday Overtime ---");
  const contextA: RuleContext = {
    employee: {
      id: "EMP040",
      name: "Chris Taylor",
      employeeType: "full-time",
      position: { level: 3, title: "Developer" },
      status: "active",
    },
    overtimeRequest: {
      date: "2025-01-01",
      hours: 8,
      isHoliday: true,
      isWeekend: false,
      totalMonthlyHours: 20,
    },
  };
  printContext("Input", contextA);
  const resultA = await engine.evaluate("overtime-eligibility", contextA);
  console.log("\n✅ Matched Rules:", resultA.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultA.context);

  console.log("\n--- Scenario B: Contractor (Not Eligible for OT) ---");
  const contextB: RuleContext = {
    employee: {
      id: "EMP041",
      name: "Alex Contractor",
      employeeType: "contractor",
      position: { level: 3, title: "Consultant" },
      status: "active",
    },
    overtimeRequest: {
      date: "2025-01-15",
      hours: 4,
      isHoliday: false,
      isWeekend: false,
      totalMonthlyHours: 12,
    },
  };
  printContext("Input", contextB);
  const resultB = await engine.evaluate("overtime-eligibility", contextB);
  console.log("\n✅ Matched Rules:", resultB.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultB.context);
}

async function demoCustomRule(): Promise<void> {
  printHeader("USE CASE 6: Custom Business Rule");

  const engine = new RuleEngine();
  const handlers = new HRActionHandlers();
  handlers.getHandlers().forEach((handler, type) => {
    engine.registerActionHandler(type, handler);
  });

  engine.registerActionHandler("sendPromotionEmail", (action, context) => {
    console.log(`[Custom Action] Sending promotion email to ${context.employee?.email}`);
    context.promotionEmailSent = true;
  });

  engine.registerActionHandler("updateSalary", (action, context) => {
    const newSalary = action.params?.newSalary || 0;
    console.log(`[Custom Action] Updating salary to ${newSalary}`);
    context.newSalary = newSalary;
  });

  const customRuleSet: RuleSet = {
    id: "promotion-rules",
    name: "Promotion Rules",
    description: "Custom promotion eligibility rules",
    rules: [
      {
        id: "promotion-eligibility",
        name: "Promotion Eligibility Check",
        description: "Check if employee is eligible for promotion",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND" as const,
          conditions: [
            { field: "employee.yearsOfService", operator: "gte" as const, value: 3 },
            { field: "performanceReview.rating", operator: "in" as const, values: ["A", "B"] },
            { field: "employee.position.level", operator: "lt" as const, value: 8 },
          ],
        },
        actions: [
          {
            type: "sendPromotionEmail",
          },
          {
            type: "updateSalary",
            params: { newSalary: 85000 },
          },
          {
            type: "notifyHR",
            params: { message: "Employee eligible for promotion" },
          },
        ],
      },
      {
        id: "fast-track-promotion",
        name: "Fast Track Promotion",
        description: "Exceptional performers get fast-track promotion",
        priority: 110,
        enabled: true,
        condition: {
          logicalOperator: "AND" as const,
          conditions: [
            { field: "performanceReview.rating", operator: "eq" as const, value: "A" },
            { field: "performanceReview.isExceedsExpectations", operator: "eq" as const, value: true },
            { field: "employee.yearsOfService", operator: "gte" as const, value: 1 },
          ],
        },
        actions: [
          {
            type: "sendPromotionEmail",
          },
          {
            type: "updateSalary",
            params: { newSalary: 95000 },
          },
          {
            type: "addRemark",
            params: { remark: "Fast-track promotion approved" },
          },
        ],
      },
    ],
  };

  engine.addRuleSet(customRuleSet);

  console.log("\n--- Scenario A: Eligible for Standard Promotion ---");
  const contextA: RuleContext = {
    employee: {
      id: "EMP050",
      name: "David Lee",
      email: "david.lee@company.com",
      yearsOfService: 4,
      position: { level: 4, title: "Senior Analyst" },
      status: "active",
    },
    performanceReview: {
      rating: "B",
      isExceedsExpectations: false,
    },
  };
  printContext("Input", contextA);
  const resultA = await engine.evaluate("promotion-rules", contextA);
  console.log("\n✅ Matched Rules:", resultA.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultA.context);

  console.log("\n--- Scenario B: Fast-Track Promotion ---");
  const contextB: RuleContext = {
    employee: {
      id: "EMP051",
      name: "Jennifer Park",
      email: "jennifer.park@company.com",
      yearsOfService: 2,
      position: { level: 5, title: "Lead Analyst" },
      status: "active",
    },
    performanceReview: {
      rating: "A",
      isExceedsExpectations: true,
    },
  };
  printContext("Input", contextB);
  const resultB = await engine.evaluate("promotion-rules", contextB);
  console.log("\n✅ Matched Rules:", resultB.results.filter(r => r.matched).map(r => r.ruleName));
  printContext("Output Context", resultB.context);
}

async function main(): Promise<void> {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║           HR SYSTEM - JSON-BASED RULE ENGINE DEMO            ║
╚══════════════════════════════════════════════════════════════╝
  `);

  await demoLeaveApproval();
  await demoPerformanceBonus();
  await demoOnboarding();
  await demoResignation();
  await demoOvertimeEligibility();
  await demoCustomRule();

  printHeader("SUMMARY");
  console.log(`
✅ Rule Engine Features Demonstrated:
   • JSON-based rule definition
   • Multiple condition operators (eq, neq, gt, gte, lt, lte, in, exists, etc.)
   • Logical operators (AND, OR, NOT)
   • Priority-based rule evaluation
   • Action execution with context modification
   • Custom action handlers

✅ HR Use Cases Covered:
   • Leave Approval Rules
   • Performance Bonus Calculation
   • Employee Onboarding
   • Resignation Processing
   • Overtime Eligibility
   • Custom Promotion Rules

✅ Supported Operators:
   eq, neq, gt, gte, lt, lte, in, nin, contains, 
   startsWith, endsWith, between, isNull, isNotNull, regex, exists
  `);
}

main().catch(console.error);
