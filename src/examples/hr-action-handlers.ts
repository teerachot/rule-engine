import { ActionHandler, RuleAction, RuleContext } from "../index";

export interface ActionLog {
  action: RuleAction;
  timestamp: Date;
  result: any;
}

export class HRActionHandlers {
  private actionLogs: ActionLog[] = [];

  getHandlers(): Map<string, ActionHandler> {
    const handlers = new Map<string, ActionHandler>();

    handlers.set("setApprovalLimit", this.setApprovalLimit.bind(this));
    handlers.set("requireManagerApproval", this.requireManagerApproval.bind(this));
    handlers.set("requireHRApproval", this.requireHRApproval.bind(this));
    handlers.set("addRemark", this.addRemark.bind(this));
    handlers.set("grantExtraLeave", this.grantExtraLeave.bind(this));
    handlers.set("requireDocument", this.requireDocument.bind(this));
    handlers.set("autoApprove", this.autoApprove.bind(this));
    handlers.set("notifyHR", this.notifyHR.bind(this));
    handlers.set("reject", this.reject.bind(this));
    handlers.set("notifyEmployee", this.notifyEmployee.bind(this));
    handlers.set("setOvertimeEligibility", this.setOvertimeEligibility.bind(this));
    handlers.set("setOvertimeRate", this.setOvertimeRate.bind(this));
    handlers.set("grantCompensation", this.grantCompensation.bind(this));
    handlers.set("setBonusEligibility", this.setBonusEligibility.bind(this));
    handlers.set("calculateBonus", this.calculateBonus.bind(this));
    handlers.set("grantAward", this.grantAward.bind(this));
    handlers.set("createActionPlan", this.createActionPlan.bind(this));
    handlers.set("provisionEquipment", this.provisionEquipment.bind(this));
    handlers.set("createEmailAccount", this.createEmailAccount.bind(this));
    handlers.set("addToGroups", this.addToGroups.bind(this));
    handlers.set("setProbationPeriod", this.setProbationPeriod.bind(this));
    handlers.set("scheduleReview", this.scheduleReview.bind(this));
    handlers.set("assignTraining", this.assignTraining.bind(this));
    handlers.set("setNoticePeriod", this.setNoticePeriod.bind(this));
    handlers.set("initiateExitChecklist", this.initiateExitChecklist.bind(this));
    handlers.set("notifyExecutive", this.notifyExecutive.bind(this));
    handlers.set("calculateOutstandingBalance", this.calculateOutstandingBalance.bind(this));
    handlers.set("deductFromFinalSettlement", this.deductFromFinalSettlement.bind(this));
    handlers.set("assignKnowledgeTransfer", this.assignKnowledgeTransfer.bind(this));
    handlers.set("createDocumentation", this.createDocumentation.bind(this));
    handlers.set("scheduleExitInterview", this.scheduleExitInterview.bind(this));
    handlers.set("grantAccess", this.grantAccess.bind(this));
    handlers.set("setAccessExpiry", this.setAccessExpiry.bind(this));
    handlers.set("sendWarning", this.sendWarning.bind(this));
    handlers.set("deductFromLeave", this.deductFromLeave.bind(this));
    handlers.set("escalate", this.escalate.bind(this));
    handlers.set("sendNotification", this.sendNotification.bind(this));
    handlers.set("requireApproval", this.requireApproval.bind(this));
    handlers.set("grantFlexTime", this.grantFlexTime.bind(this));

    return handlers;
  }

  getLogs(): ActionLog[] {
    return this.actionLogs;
  }

  clearLogs(): void {
    this.actionLogs = [];
  }

  private log(action: RuleAction, result: any): void {
    this.actionLogs.push({
      action,
      timestamp: new Date(),
      result,
    });
    console.log(`[Action: ${action.type}]`, action.params || "", "=>", result);
  }

  private setApprovalLimit(action: RuleAction, context: RuleContext): void {
    const maxDays = action.params?.maxDays || 0;
    context.approvalLimit = maxDays;
    this.log(action, { maxDays });
  }

  private requireManagerApproval(action: RuleAction, context: RuleContext): void {
    context.requiresManagerApproval = true;
    context.approvalStatus = "pending_manager";
    this.log(action, "Manager approval required");
  }

  private requireHRApproval(action: RuleAction, context: RuleContext): void {
    context.requiresHRApproval = true;
    context.approvalStatus = "pending_hr";
    this.log(action, "HR approval required");
  }

  private addRemark(action: RuleAction, context: RuleContext): void {
    const remark = action.params?.remark || "";
    context.remarks = context.remarks || [];
    context.remarks.push(remark);
    this.log(action, remark);
  }

  private grantExtraLeave(action: RuleAction, context: RuleContext): void {
    const days = action.params?.days || 0;
    const reason = action.params?.reason || "";
    context.extraLeaveGranted = { days, reason };
    this.log(action, { days, reason });
  }

  private requireDocument(action: RuleAction, context: RuleContext): void {
    const docType = action.params?.documentType || "";
    context.requiredDocuments = context.requiredDocuments || [];
    context.requiredDocuments.push(docType);
    this.log(action, `Required document: ${docType}`);
  }

  private autoApprove(action: RuleAction, context: RuleContext): void {
    context.approvalStatus = "auto_approved";
    context.approved = true;
    this.log(action, "Request auto-approved");
  }

  private notifyHR(action: RuleAction, context: RuleContext): void {
    const message = action.params?.message || "";
    context.notifications = context.notifications || [];
    context.notifications.push({ to: "hr", message });
    this.log(action, `Notified HR: ${message}`);
  }

  private reject(action: RuleAction, context: RuleContext): void {
    const reason = action.params?.reason || "Rejected by system";
    context.approvalStatus = "rejected";
    context.approved = false;
    context.rejectionReason = reason;
    this.log(action, `Rejected: ${reason}`);
  }

  private notifyEmployee(action: RuleAction, context: RuleContext): void {
    const message = action.params?.message || "";
    context.notifications = context.notifications || [];
    context.notifications.push({ to: "employee", message });
    this.log(action, `Notified employee: ${message}`);
  }

  private setOvertimeEligibility(action: RuleAction, context: RuleContext): void {
    const eligible = action.params?.eligible ?? false;
    context.overtimeEligible = eligible;
    this.log(action, { eligible });
  }

  private setOvertimeRate(action: RuleAction, context: RuleContext): void {
    const rate = action.params?.rate || 1.5;
    const reason = action.params?.reason || "";
    context.overtimeRate = rate;
    context.overtimeRateReason = reason;
    this.log(action, { rate, reason });
  }

  private grantCompensation(action: RuleAction, context: RuleContext): void {
    const type = action.params?.type || "";
    const ratio = action.params?.ratio || "";
    context.compensation = { type, ratio };
    this.log(action, { type, ratio });
  }

  private setBonusEligibility(action: RuleAction, context: RuleContext): void {
    const eligible = action.params?.eligible ?? false;
    context.bonusEligible = eligible;
    this.log(action, { eligible });
  }

  private calculateBonus(action: RuleAction, context: RuleContext): void {
    const percentage = action.params?.percentage || 0;
    const type = action.params?.type || "";
    context.bonusCalculation = context.bonusCalculation || { total: 0 };
    context.bonusCalculation.total += percentage;
    context.bonusCalculation[type] = percentage;
    this.log(action, { percentage, type });
  }

  private grantAward(action: RuleAction, context: RuleContext): void {
    const awardType = action.params?.awardType || "";
    context.awards = context.awards || [];
    context.awards.push(awardType);
    this.log(action, `Award granted: ${awardType}`);
  }

  private createActionPlan(action: RuleAction, context: RuleContext): void {
    const required = action.params?.required ?? true;
    context.actionPlanRequired = required;
    context.actionPlan = { status: "pending", createdAt: new Date() };
    this.log(action, `Action plan required: ${required}`);
  }

  private provisionEquipment(action: RuleAction, context: RuleContext): void {
    const equipment = action.params?.equipment || [];
    const budgetCode = action.params?.budgetCode || "";
    context.equipmentToProvision = equipment;
    context.equipmentBudgetCode = budgetCode;
    this.log(action, { equipment, budgetCode });
  }

  private createEmailAccount(action: RuleAction, context: RuleContext): void {
    const email = `${context.employee?.email || context.employee?.username}@company.com`;
    context.emailAccount = { email, created: true };
    this.log(action, `Email account created: ${email}`);
  }

  private addToGroups(action: RuleAction, context: RuleContext): void {
    const groups = action.params?.groups || [];
    context.groups = groups;
    this.log(action, `Added to groups: ${groups.join(", ")}`);
  }

  private setProbationPeriod(action: RuleAction, context: RuleContext): void {
    const months = action.params?.months || 3;
    context.probationPeriod = months;
    this.log(action, { months });
  }

  private scheduleReview(action: RuleAction, context: RuleContext): void {
    const atMonth = action.params?.atMonth || 1;
    const reviewType = action.params?.reviewType || "";
    context.scheduledReviews = context.scheduledReviews || [];
    context.scheduledReviews.push({ atMonth, reviewType });
    this.log(action, { atMonth, reviewType });
  }

  private assignTraining(action: RuleAction, context: RuleContext): void {
    const courses = action.params?.courses || [];
    const deadline = action.params?.deadline || "";
    context.trainingCourses = courses;
    context.trainingDeadline = deadline;
    this.log(action, { courses, deadline });
  }

  private setNoticePeriod(action: RuleAction, context: RuleContext): void {
    const weeks = action.params?.weeks || 4;
    context.noticePeriod = weeks;
    this.log(action, { weeks });
  }

  private initiateExitChecklist(action: RuleAction, context: RuleContext): void {
    context.exitChecklist = {
      items: [
        "return_equipment",
        "clear_desk",
        "knowledge_transfer",
        "exit_interview",
        "final_settlement",
      ],
      initiated: true,
    };
    this.log(action, "Exit checklist initiated");
  }

  private notifyExecutive(action: RuleAction, context: RuleContext): void {
    context.notifications = context.notifications || [];
    context.notifications.push({
      to: "executive",
      message: "Senior employee resignation notice",
    });
    this.log(action, "Executive notified");
  }

  private calculateOutstandingBalance(action: RuleAction, context: RuleContext): void {
    const items = action.params?.items || [];
    context.outstandingBalance = {
      leave: context.employee?.leaveBalance?.annual || 0,
      loans: 0,
      equipment: items.includes("equipment") ? 1 : 0,
      trainingCosts: 0,
    };
    this.log(action, context.outstandingBalance);
  }

  private deductFromFinalSettlement(action: RuleAction, context: RuleContext): void {
    context.deductionFromSettlement = true;
    this.log(action, "Will deduct from final settlement");
  }

  private assignKnowledgeTransfer(action: RuleAction, context: RuleContext): void {
    const required = action.params?.required ?? true;
    const deadline = action.params?.deadline || "";
    context.knowledgeTransfer = { required, deadline, status: "pending" };
    this.log(action, { required, deadline });
  }

  private createDocumentation(action: RuleAction, context: RuleContext): void {
    context.documentationRequired = true;
    this.log(action, "Documentation required");
  }

  private scheduleExitInterview(action: RuleAction, context: RuleContext): void {
    const interviewer = action.params?.interviewer || "hr";
    const when = action.params?.when || "end";
    context.exitInterview = { interviewer, when, scheduled: false };
    this.log(action, { interviewer, when });
  }

  private grantAccess(action: RuleAction, context: RuleContext): void {
    const resource = action.params?.resource || "";
    const level = action.params?.level || "";
    const hours = action.params?.hours || "";
    context.accessGranted = context.accessGranted || [];
    context.accessGranted.push({ resource, level, hours });
    this.log(action, { resource, level, hours });
  }

  private setAccessExpiry(action: RuleAction, context: RuleContext): void {
    const duration = action.params?.duration || "";
    context.accessExpiry = duration;
    this.log(action, { duration });
  }

  private sendWarning(action: RuleAction, context: RuleContext): void {
    const type = action.params?.type || "";
    const severity = action.params?.severity || "low";
    context.warnings = context.warnings || [];
    context.warnings.push({ type, severity, timestamp: new Date() });
    this.log(action, { type, severity });
  }

  private deductFromLeave(action: RuleAction, context: RuleContext): void {
    const hours = action.params?.hours || 0;
    context.leaveDeduction = hours;
    this.log(action, { hours });
  }

  private escalate(action: RuleAction, context: RuleContext): void {
    const to = action.params?.to || "";
    const priority = action.params?.priority || "normal";
    context.escalation = { to, priority, timestamp: new Date() };
    this.log(action, { to, priority });
  }

  private sendNotification(action: RuleAction, context: RuleContext): void {
    const message = action.params?.message || "";
    context.notifications = context.notifications || [];
    context.notifications.push({ to: "system", message });
    this.log(action, message);
  }

  private requireApproval(action: RuleAction, context: RuleContext): void {
    const approver = action.params?.approver || "manager";
    context.approvalRequired = { approver, status: "pending" };
    this.log(action, `Approval required from: ${approver}`);
  }

  private grantFlexTime(action: RuleAction, context: RuleContext): void {
    const enabled = action.params?.enabled ?? false;
    context.flexTimeEnabled = enabled;
    this.log(action, { enabled });
  }
}
