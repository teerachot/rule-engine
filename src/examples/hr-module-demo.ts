import {
  HRRuleEngineService,
  leaveApprovalRules,
  HRActionHandlers,
} from "./hr-module";
import { RuleContext, ActionHandler } from "../index";

async function basicUsage(): Promise<void> {
  console.log("\n=== Basic Usage ===");
  
  const service = new HRRuleEngineService({ strictMode: false });
  await service.initialize();

  const context: RuleContext = {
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

  const result = await service.evaluate("leave-approval", context);
  console.log("\nResult:", JSON.stringify(result.context, null, 2));
}

async function customActions(): Promise<void> {
  console.log("\n=== Custom Actions ===");
  
  const service = new HRRuleEngineService();
  await service.initialize();

  service.registerActionHandler("sendEmail", async (action, context) => {
    const to = action.params?.to || context.employee?.email || "";
    const subject = action.params?.subject || "";
    console.log(`[Custom] Sending email to ${to}: ${subject}`);
    context.emailSent = true;
  });

  service.registerActionHandler("updateSalary", async (action, context) => {
    const newSalary = action.params?.amount || 0;
    console.log(`[Custom] Updating salary to ${newSalary}`);
    context.updatedSalary = newSalary;
  });

  service.registerActionHandlers({
    logActivity: async (action, context) => {
      console.log(`[Custom] Activity logged for ${context.employee?.name}`);
      context.activityLogged = true;
    },
    createTask: async (action, context) => {
      const taskName = action.params?.name || "Untitled";
      console.log(`[Custom] Creating task: ${taskName}`);
      context.createdTask = taskName;
    },
  });

  const customRuleSet = {
    id: "custom-rules",
    name: "Custom Rules",
    description: "Demo custom rules",
    rules: [
      {
        id: "notify-on-promotion",
        name: "Notify on Promotion",
        description: "Send notification when employee is promoted",
        priority: 100,
        enabled: true,
        condition: {
          logicalOperator: "AND" as const,
          conditions: [
            { field: "promotion.isEligible", operator: "eq" as const, value: true },
          ],
        },
        actions: [
          { type: "sendEmail", params: { subject: "Promotion Notification" } },
          { type: "updateSalary", params: { amount: 90000 } },
          { type: "logActivity" },
        ],
      },
      {
        id: "auto-task-creation",
        name: "Auto Task Creation",
        description: "Create task for new hires",
        priority: 90,
        enabled: true,
        condition: {
          logicalOperator: "AND" as const,
          conditions: [
            { field: "employee.isNewHire", operator: "eq" as const, value: true },
          ],
        },
        actions: [
          { type: "createTask", params: { name: "Complete onboarding" } },
        ],
      },
    ],
  };

  service.addRuleSet(customRuleSet);

  const context1: RuleContext = {
    employee: {
      id: "EMP002",
      name: "Jane Smith",
      email: "jane.smith@company.com",
    },
    promotion: { isEligible: true },
  };

  await service.evaluate("custom-rules", context1);

  const context2: RuleContext = {
    employee: {
      id: "EMP003",
      name: "New Hire",
      isNewHire: true,
    },
  };

  await service.evaluate("custom-rules", context2);
}

async function customRules(): Promise<void> {
  console.log("\n=== Adding Custom Rules ===");
  
  const service = new HRRuleEngineService();
  await service.initialize();

  service.registerActionHandler("grantAccess", async (action, context) => {
    const resource = action.params?.resource || "";
    console.log(`[Custom] Granting access to ${resource}`);
    context.accessGranted = context.accessGranted || [];
    context.accessGranted.push(resource);
  });

  const newRule = {
    id: "remote-access",
    name: "Remote Access",
    description: "Grant VPN access to remote workers",
    priority: 85,
    enabled: true,
    condition: {
      logicalOperator: "AND" as const,
      conditions: [
        { field: "employee.isRemote", operator: "eq" as const, value: true },
        { field: "employee.status", operator: "eq" as const, value: "active" },
      ],
    },
    actions: [
      { type: "grantAccess", params: { resource: "VPN" } },
      { type: "grantAccess", params: { resource: "Cloud Storage" } },
    ],
  };

  const result = service.addRule("leave-approval", newRule);
  if (result.success) {
    console.log("Rule added successfully!");
  } else {
    console.log("Failed to add rule:", result.errors);
  }

  const context: RuleContext = {
    employee: {
      id: "EMP004",
      name: "Remote Worker",
      status: "active",
      isRemote: true,
    },
    leaveRequest: {
      type: "personal",
      duration: 1,
    },
  };

  const evalResult = await service.evaluate("leave-approval", context);
  console.log("Context after evaluation:", evalResult.context);
}

async function exportImportConfig(): Promise<void> {
  console.log("\n=== Export/Import Configuration ===");
  
  const service = new HRRuleEngineService();
  await service.initialize();

  service.registerActionHandler("customAction", async (action, context) => {
    console.log("[Custom] Custom action executed");
  });

  const config = service.exportConfiguration();
  console.log("Exported Configuration:");
  console.log("- Rule Sets:", config.ruleSets.map((rs) => rs.id));
  console.log("- Custom Actions:", config.customActions);

  const service2 = new HRRuleEngineService();
  await service2.initialize();
  
  const importResult = service2.importConfiguration({
    customActions: {
      anotherAction: async (action, context) => {
        console.log("[Custom] Another action executed");
      },
    },
  });
  
  console.log("Import result:", importResult.success ? "Success" : "Failed");
  if (!importResult.success) {
    console.log("Errors:", importResult.errors);
  }
}

async function hrActionHandlersUsage(): Promise<void> {
  console.log("\n=== HR Action Handlers Usage ===");
  
  const handlers = new HRActionHandlers();
  
  console.log("Available HR Action Handlers:");
  const handlerMap = handlers.getHandlers();
  handlerMap.forEach((_, type) => {
    console.log(`  - ${type}`);
  });

  const context: RuleContext = {
    employee: {
      id: "EMP005",
      name: "Test Employee",
      status: "active",
    },
  };

  const handler = handlerMap.get("setApprovalLimit");
  if (handler) {
    await handler({ type: "setApprovalLimit", params: { maxDays: 5 } }, context);
  }

  console.log("Action logs:", handlers.getLogs());
}

async function main(): Promise<void> {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║        HR Rule Engine Service - Usage Examples             ║");
  console.log("╚════════════════════════════════════════════════════════════╝");

  await basicUsage();
  await customActions();
  await customRules();
  await exportImportConfig();
  await hrActionHandlersUsage();

  console.log("\n✓ All examples completed!");
}

main().catch(console.error);
