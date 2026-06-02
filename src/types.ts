/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Currency {
  SAR = "ر.س",
  IQD = "د.ع",
  USD = "$",
  EUR = "€",
  GBP = "£",
}

export interface User {
  id: string; // e.g. "#42" or "#1"
  registrationNo: number; // counter starting from 1 for each new user
  name: string;
  email: string;
  phone: string;
  password?: string;
  balance: number;
  currency: Currency;
  avatar: string;
  isBlocked?: boolean;
}

export interface Transaction {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  amount: number;
  currency: Currency;
  dateStr: string; // e.g., "اليوم، 02:45 م"
  type: "send" | "receive" | "deposit" | "withdrawal" | "shopping";
  status: "completed" | "pending" | "rejected";
  category?: string; // e.g., "سفر", "متاجر", "صراف آلية"
}

export interface SystemLog {
  id: string;
  user: string;
  action: string;
  timeStr: string;
  details: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  timeStr: string;
  isRead: boolean;
  type: "info" | "success" | "warning";
}

export type ViewType = "login" | "signup" | "home" | "transfer" | "admin" | "profile" | "converter";
