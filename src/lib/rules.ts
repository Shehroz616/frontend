import type { CreditRules, Rules } from "@/types";

function creditsEqual(a?: CreditRules, b?: CreditRules) {
  if (!a || !b) return false; // old reports have no credits saved: counts as changed
  return (
    a.total === b.total &&
    a.late === b.late &&
    a.shortLeave === b.shortLeave &&
    a.absent === b.absent &&
    a.leave === b.leave &&
    a.noReport === b.noReport &&
    a.warning === b.warning
  );
}

export function rulesEqual(a: Rules, b: Rules) {
  return (
    a.lateAfter === b.lateAfter &&
    a.shortLeaveArrivalFrom === b.shortLeaveArrivalFrom &&
    a.shortLeaveArrivalUntil === b.shortLeaveArrivalUntil &&
    a.earlyCheckoutBefore === b.earlyCheckoutBefore &&
    a.checkoutOnlyCutoff === b.checkoutOnlyCutoff &&
    a.weeklyOffDays.length === b.weeklyOffDays.length &&
    a.weeklyOffDays.every((d, i) => d === b.weeklyOffDays[i]) &&
    creditsEqual(a.credits, b.credits)
  );
}