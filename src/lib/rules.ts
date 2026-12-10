import type { Rules } from "@/types";

export function rulesEqual(a: Rules, b: Rules) {
  return (
    a.lateAfter === b.lateAfter &&
    a.shortLeaveArrivalFrom === b.shortLeaveArrivalFrom &&
    a.shortLeaveArrivalUntil === b.shortLeaveArrivalUntil &&
    a.earlyCheckoutBefore === b.earlyCheckoutBefore &&
    a.checkoutOnlyCutoff === b.checkoutOnlyCutoff &&
    a.weeklyOffDays.length === b.weeklyOffDays.length &&
    a.weeklyOffDays.every((d, i) => d === b.weeklyOffDays[i])
  );
}