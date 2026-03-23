import { RuleSet } from "../index";

export const leaveApprovalRules: RuleSet = {
  id: "leave-approval",
  name: "Leave Approval Rules",
  description: "Rules for evaluating leave requests based on employee status and history",
  rules: [
    {
      id: "probation-leave-limit",
      name: "Probation Employee Leave Limit",
      description: "Limit annual leave for employees in probation period",
      priority: 100,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.status", operator: "eq", value: "probation" },
          { field: "leaveRequest.type", operator: "eq", value: "annual" },
        ],
      },
      actions: [
        {
          type: "setApprovalLimit",
          params: { maxDays: 5 },
        },
        {
          type: "requireManagerApproval",
        },
        {
          type: "addRemark",
          params: { remark: "Employee is in probation - limited to 5 annual leave days" },
        },
      ],
    },
    {
      id: "seniority-bonus-leave",
      name: "Seniority-based Extra Leave",
      description: "Grant extra leave days for senior employees",
      priority: 80,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.yearsOfService", operator: "gte", value: 5 },
          { field: "leaveRequest.type", operator: "in", values: ["annual", "personal"] },
        ],
      },
      actions: [
        {
          type: "grantExtraLeave",
          params: { days: 3, reason: "seniority_bonus" },
        },
      ],
    },
    {
      id: "sick-leave-medical-cert",
      name: "Sick Leave Medical Certificate Required",
      description: "Require medical certificate for sick leave > 2 days",
      priority: 90,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "leaveRequest.type", operator: "eq", value: "sick" },
          { field: "leaveRequest.duration", operator: "gt", value: 2 },
        ],
      },
      actions: [
        {
          type: "requireDocument",
          params: { documentType: "medical_certificate" },
        },
      ],
    },
    {
      id: "emergency-leave-auto-approve",
      name: "Emergency Leave Auto Approval",
      description: "Auto approve emergency leave with valid reason",
      priority: 95,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "leaveRequest.type", operator: "eq", value: "emergency" },
          { field: "leaveRequest.reason", operator: "exists" },
          { field: "leaveRequest.duration", operator: "lte", value: 3 },
        ],
      },
      actions: [
        {
          type: "autoApprove",
        },
        {
          type: "notifyHR",
          params: { message: "Emergency leave auto-approved" },
        },
      ],
    },
    {
      id: "leave-balance-check",
      name: "Insufficient Leave Balance",
      description: "Reject request if leave balance is insufficient",
      priority: 110,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "leaveRequest.duration", operator: "gt", value: 0 },
          { field: "employee.leaveBalance.annual", operator: "lt", value: 1 },
        ],
      },
      actions: [
        {
          type: "reject",
          params: { reason: "Insufficient leave balance" },
        },
        {
          type: "notifyEmployee",
          params: { message: "Your leave balance is insufficient for this request" },
        },
      ],
    },
  ],
};

export const overtimeEligibilityRules: RuleSet = {
  id: "overtime-eligibility",
  name: "Overtime Eligibility Rules",
  description: "Rules for determining overtime eligibility and rates",
  rules: [
    {
      id: "overtime-eligible-employees",
      name: "Non-Eligible for Overtime",
      description: "Certain employee types are not eligible for overtime",
      priority: 100,
      enabled: true,
      condition: {
        logicalOperator: "OR",
        conditions: [
          { field: "employee.employeeType", operator: "eq", value: "contractor" },
          { field: "employee.employeeType", operator: "eq", value: "part-time" },
          { field: "employee.position.level", operator: "gte", value: 9 },
        ],
      },
      actions: [
        {
          type: "setOvertimeEligibility",
          params: { eligible: false },
        },
        {
          type: "addRemark",
          params: { remark: "Not eligible for standard overtime rates" },
        },
      ],
    },
    {
      id: "weekend-overtime-rate",
      name: "Weekend Overtime Rate",
      description: "Apply 2x rate for weekend overtime",
      priority: 50,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "overtimeRequest.isWeekend", operator: "eq", value: true },
          { field: "overtimeRequest.hours", operator: "exists" },
        ],
      },
      actions: [
        {
          type: "setOvertimeRate",
          params: { rate: 2.0, reason: "weekend" },
        },
      ],
    },
    {
      id: "holiday-overtime-rate",
      name: "Holiday Overtime Rate",
      description: "Apply 3x rate for public holiday overtime",
      priority: 60,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "overtimeRequest.isHoliday", operator: "eq", value: true },
        ],
      },
      actions: [
        {
          type: "setOvertimeRate",
          params: { rate: 3.0, reason: "holiday" },
        },
        {
          type: "grantCompensation",
          params: { type: "day_off", ratio: "1:1" },
        },
      ],
    },
    {
      id: "overtime-monthly-cap",
      name: "Overtime Monthly Cap",
      description: "Limit overtime to 60 hours per month",
      priority: 90,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "overtimeRequest.totalMonthlyHours", operator: "gte", value: 60 },
        ],
      },
      actions: [
        {
          type: "requireHRApproval",
        },
        {
          type: "addRemark",
          params: { remark: "Monthly overtime cap reached - HR approval required" },
        },
      ],
    },
  ],
};

export const performanceBonusRules: RuleSet = {
  id: "performance-bonus",
  name: "Performance Bonus Rules",
  description: "Rules for calculating and awarding performance bonuses",
  rules: [
    {
      id: "probation-no-bonus",
      name: "Probation No Bonus",
      description: "Employees in probation are not eligible for performance bonus",
      priority: 100,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.status", operator: "eq", value: "probation" },
        ],
      },
      actions: [
        {
          type: "setBonusEligibility",
          params: { eligible: false },
        },
        {
          type: "addRemark",
          params: { remark: "Employee is in probation period" },
        },
      ],
    },
    {
      id: "outstanding-performance-bonus",
      name: "Outstanding Performance Bonus",
      description: "Employees with rating A get 30% bonus",
      priority: 50,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "performanceReview.rating", operator: "eq", value: "A" },
          { field: "performanceReview.hasMetGoals", operator: "eq", value: true },
        ],
      },
      actions: [
        {
          type: "calculateBonus",
          params: { percentage: 30, type: "performance" },
        },
        {
          type: "grantAward",
          params: { awardType: "outstanding_performer" },
        },
      ],
    },
    {
      id: "good-performance-bonus",
      name: "Good Performance Bonus",
      description: "Employees with rating B get 20% bonus",
      priority: 60,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "performanceReview.rating", operator: "eq", value: "B" },
          { field: "performanceReview.hasMetGoals", operator: "eq", value: true },
        ],
      },
      actions: [
        {
          type: "calculateBonus",
          params: { percentage: 20, type: "performance" },
        },
      ],
    },
    {
      id: "needs-improvement-no-bonus",
      name: "Needs Improvement No Bonus",
      description: "Employees with rating D or E get no bonus",
      priority: 70,
      enabled: true,
      condition: {
        logicalOperator: "OR",
        conditions: [
          { field: "performanceReview.rating", operator: "eq", value: "D" },
          { field: "performanceReview.rating", operator: "eq", value: "E" },
        ],
      },
      actions: [
        {
          type: "calculateBonus",
          params: { percentage: 0, type: "performance" },
        },
        {
          type: "createActionPlan",
          params: { required: true },
        },
      ],
    },
    {
      id: "tenure-bonus",
      name: "Tenure Bonus",
      description: "Additional 5% bonus for employees with 10+ years",
      priority: 40,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.yearsOfService", operator: "gte", value: 10 },
          { field: "bonus.eligible", operator: "eq", value: true },
        ],
      },
      actions: [
        {
          type: "calculateBonus",
          params: { percentage: 5, type: "tenure" },
        },
      ],
    },
  ],
};

export const onboardingRules: RuleSet = {
  id: "onboarding",
  name: "Onboarding Rules",
  description: "Rules for employee onboarding process",
  rules: [
    {
      id: "it-equipment-fulltime",
      name: "IT Equipment for Full-Time",
      description: "Full-time employees get standard IT equipment",
      priority: 80,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.employeeType", operator: "eq", value: "full-time" },
        ],
      },
      actions: [
        {
          type: "provisionEquipment",
          params: {
            equipment: ["laptop", "monitor", "keyboard", "mouse"],
            budgetCode: "IT-001",
          },
        },
        {
          type: "createEmailAccount",
        },
        {
          type: "addToGroups",
          params: { groups: ["all-employees", "dept-default"] },
        },
      ],
    },
    {
      id: "it-equipment-contractor",
      name: "IT Equipment for Contractor",
      description: "Contractors get limited equipment",
      priority: 80,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.employeeType", operator: "eq", value: "contractor" },
        ],
      },
      actions: [
        {
          type: "provisionEquipment",
          params: {
            equipment: ["laptop"],
            budgetCode: "IT-002",
          },
        },
        {
          type: "setAccessExpiry",
          params: { duration: "contract_end" },
        },
      ],
    },
    {
      id: "probation-period-setup",
      name: "Probation Period Setup",
      description: "Set probation period based on role level",
      priority: 90,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.position.level", operator: "lte", value: 4 },
        ],
      },
      actions: [
        {
          type: "setProbationPeriod",
          params: { months: 3 },
        },
        {
          type: "scheduleReview",
          params: { atMonth: 2, reviewType: "mid_probation" },
        },
      ],
    },
    {
      id: "senior-hire-shorter-probation",
      name: "Senior Hire Shorter Probation",
      description: "Senior hires (level 7+) have 1 month probation",
      priority: 95,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.position.level", operator: "gte", value: 7 },
        ],
      },
      actions: [
        {
          type: "setProbationPeriod",
          params: { months: 1 },
        },
      ],
    },
    {
      id: "compliance-training",
      name: "Mandatory Compliance Training",
      description: "Schedule mandatory compliance training",
      priority: 70,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.department", operator: "exists" },
        ],
      },
      actions: [
        {
          type: "assignTraining",
          params: {
            courses: ["code_of_conduct", "safety_101", "data_privacy"],
            deadline: "30_days",
          },
        },
      ],
    },
  ],
};

export const resignationRules: RuleSet = {
  id: "resignation",
  name: "Resignation Processing Rules",
  description: "Rules for processing employee resignations",
  rules: [
    {
      id: "notice-period-standard",
      name: "Standard Notice Period",
      description: "Standard 1 month notice for all employees",
      priority: 100,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.employeeType", operator: "eq", value: "full-time" },
        ],
      },
      actions: [
        {
          type: "setNoticePeriod",
          params: { weeks: 4 },
        },
        {
          type: "initiateExitChecklist",
        },
      ],
    },
    {
      id: "notice-period-senior",
      name: "Extended Notice Period for Senior",
      description: "Senior employees require 3 months notice",
      priority: 110,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.position.level", operator: "gte", value: 8 },
        ],
      },
      actions: [
        {
          type: "setNoticePeriod",
          params: { weeks: 12 },
        },
        {
          type: "notifyExecutive",
        },
      ],
    },
    {
      id: "outstanding-balance-check",
      name: "Check Outstanding Balances",
      description: "Check for outstanding leave, loans, equipment",
      priority: 90,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "resignation.isFinal", operator: "eq", value: true },
        ],
      },
      actions: [
        {
          type: "calculateOutstandingBalance",
          params: {
            items: ["leave", "loans", "equipment", "training_costs"],
          },
        },
        {
          type: "deductFromFinalSettlement",
        },
      ],
    },
    {
      id: "knowledge-transfer",
      name: "Knowledge Transfer Required",
      description: "Require knowledge transfer for senior positions",
      priority: 80,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.position.level", operator: "gte", value: 6 },
        ],
      },
      actions: [
        {
          type: "assignKnowledgeTransfer",
          params: {
            required: true,
            deadline: "notice_end",
          },
        },
        {
          type: "createDocumentation",
        },
      ],
    },
    {
      id: "exit-interview",
      name: "Schedule Exit Interview",
      description: "Schedule exit interview for all resignations",
      priority: 70,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "resignation.isVoluntary", operator: "eq", value: true },
        ],
      },
      actions: [
        {
          type: "scheduleExitInterview",
          params: {
            interviewer: "hr",
            when: "last_week",
          },
        },
      ],
    },
  ],
};

export const accessControlRules: RuleSet = {
  id: "access-control",
  name: "Access Control Rules",
  description: "Rules for system and building access control",
  rules: [
    {
      id: "building-access-standard",
      name: "Standard Building Access",
      description: "All active employees get standard building access",
      priority: 100,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.status", operator: "eq", value: "active" },
        ],
      },
      actions: [
        {
          type: "grantAccess",
          params: {
            resource: "building",
            level: "standard",
            hours: "business_hours",
          },
        },
      ],
    },
    {
      id: "sensitive-area-restricted",
      name: "Sensitive Area Access",
      description: "Restrict sensitive areas to authorized personnel",
      priority: 90,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.department", operator: "in", values: ["IT", "Security", "Finance"] },
          { field: "employee.position.level", operator: "gte", value: 5 },
        ],
      },
      actions: [
        {
          type: "grantAccess",
          params: {
            resource: "server_room",
            level: "restricted",
          },
        },
      ],
    },
    {
      id: " contractor-limited-access",
      name: "Contractor Limited Access",
      description: "Contractors have limited access with expiry",
      priority: 95,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.employeeType", operator: "eq", value: "contractor" },
        ],
      },
      actions: [
        {
          type: "grantAccess",
          params: {
            resource: "building",
            level: "contractor",
            hours: "daytime_only",
          },
        },
        {
          type: "setAccessExpiry",
          params: { duration: "contract_end" },
        },
      ],
    },
    {
      id: "remote-access-policy",
      name: "Remote Access Policy",
      description: "VPN access based on role requirements",
      priority: 80,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.position.requiresRemoteAccess", operator: "eq", value: true },
          { field: "employee.status", operator: "eq", value: "active" },
        ],
      },
      actions: [
        {
          type: "grantAccess",
          params: {
            resource: "vpn",
            level: "full",
          },
        },
      ],
    },
  ],
};

export const attendanceRules: RuleSet = {
  id: "attendance",
  name: "Attendance Rules",
  description: "Rules for attendance tracking and policies",
  rules: [
    {
      id: "late-arrival-warning",
      name: "Late Arrival Warning",
      description: "Warn when employee arrives more than 15 mins late",
      priority: 80,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "attendance.status", operator: "eq", value: "late" },
          { field: "attendance.lateMinutes", operator: "gt", value: 15 },
        ],
      },
      actions: [
        {
          type: "sendWarning",
          params: { type: "late_arrival", severity: "low" },
        },
        {
          type: "deductFromLeave",
          params: { hours: 0.5 },
        },
      ],
    },
    {
      id: "absent-escalation",
      name: "Absent Escalation",
      description: "Escalate when employee is absent without notice",
      priority: 90,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "attendance.status", operator: "eq", value: "absent" },
          { field: "attendance.hasNotice", operator: "eq", value: false },
        ],
      },
      actions: [
        {
          type: "escalate",
          params: { to: "manager", priority: "high" },
        },
        {
          type: "sendNotification",
          params: { message: "Employee absent without notice" },
        },
      ],
    },
    {
      id: "overtime-approval-required",
      name: "Overtime Approval Required",
      description: "Require approval for overtime > 2 hours",
      priority: 70,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "attendance.overtimeHours", operator: "gt", value: 2 },
        ],
      },
      actions: [
        {
          type: "requireApproval",
          params: { approver: "manager" },
        },
      ],
    },
    {
      id: "flex-time-eligible",
      name: "Flex Time Eligible",
      description: "Senior employees eligible for flex time",
      priority: 60,
      enabled: true,
      condition: {
        logicalOperator: "AND",
        conditions: [
          { field: "employee.position.level", operator: "gte", value: 6 },
          { field: "employee.status", operator: "eq", value: "active" },
        ],
      },
      actions: [
        {
          type: "grantFlexTime",
          params: { enabled: true },
        },
      ],
    },
  ],
};

export const allHRRuleSets: RuleSet[] = [
  leaveApprovalRules,
  overtimeEligibilityRules,
  performanceBonusRules,
  onboardingRules,
  resignationRules,
  accessControlRules,
  attendanceRules,
];
