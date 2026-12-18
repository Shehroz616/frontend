export interface Employee {
  _id: string;
  machineId: string;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreditRules {
  total: number;
  late: number;
  shortLeave: number;
  absent: number;
  warning: number;
  leave: number;
  noReport: number;
}


export interface Rules {
  lateAfter: string;
  shortLeaveArrivalFrom: string;
  shortLeaveArrivalUntil: string;
  earlyCheckoutBefore: string;
  checkoutOnlyCutoff: string;
  weeklyOffDays: number[]; // 0 = Sunday ... 6 = Saturday
  credits: CreditRules;
}

export interface Settings extends Rules {
  _id: string;
  updatedAt: string;
}

export type DayStatus = "present" | "late" | "absent" | "leave" | "warning" | "no_report" | "short_leave" | "off";

export interface DayRecord {
  date: string; // YYYY-MM-DD
  checkIn: string | null;
  checkOut: string | null;
  statuses: DayStatus[];
  note?: string;
}

export interface Summary {
  present: number; // days attended (includes late / short leave / warning days)
  late: number;
  absent: number;
  warning: number;
  shortLeave: number;
  off: number;
  leave?: number;
  noReport?: number;
}

export interface EmailState {
  status: "pending" | "sent" | "failed";
  sentAt?: string;
  error?: string;
}

export interface EmployeeReport {
  employee: string; // employee _id
  machineId: string;
  name: string;
  days: DayRecord[];
  summary: Summary;
  email: EmailState;
}

export interface PersonRef {
  machineId: string;
  name: string;
}

export interface Report {
  _id: string;
  title: string;
  month: number;
  year: number;
  sourceFileName?: string;
  rulesSnapshot: Rules;
  records: EmployeeReport[];
  unmatched: PersonRef[]; // in the Excel file, but not added as employees
  missingFromFile: PersonRef[]; // active employees not found in the file
  createdAt: string;
  notices?: string[];
}

export interface ReportListItem {
  _id: string;
  title: string;
  month: number;
  year: number;
  sourceFileName?: string;
  createdAt: string;
  employeeCount: number;
  emailsSent: number;
}

export interface SendResult {
  employeeId: string;
  name: string;
  email?: string;
  status: "sent" | "failed";
  error?: string;
}

export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveEmployee {
  _id: string;
  name: string;
  machineId: string;
  email: string;
  image?: string;
}

export interface Leave {
  _id: string;
  employee: LeaveEmployee | null; // null if the employee was deleted
  startDate: string; // YYYY-MM-DD
  endDate: string; // inclusive
  status: LeaveStatus;
  source: "manual" | "slack";
  note?: string;
  slack?: { text?: string; postedOn?: string };
  createdAt: string;
}

export interface SlackSyncResult {
  scanned: number;
  imported: number;
  alreadyImported: number;
  alreadyCovered: number;
  ignored: number;
  skipped: { postedOn: string; text: string; reason: string }[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}