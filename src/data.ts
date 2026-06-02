/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Transaction, Currency, Notification } from "./types";

export const INITIAL_USERS: User[] = [];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_NOTIFICATIONS: Notification[] = [];

export const SECURITY_TIPS = [
  "لا تشارك رمز التحقق الخاص بك (OTP) مع أي شخص، حتى لو ادعى أنه موظف البنك المعتمد.",
  "احرص دائماً على تفعيل خيار الحماية الثنائية ومسح البصمة عند استخدام الأجهزة المشتركة.",
  "يمكنك استخدام رمز المعرّف السري الفريد للتحويل الفوري لمصرف ريبر دون الحاجة للإفصاح عن رقم حسابك البنكي.",
  "تنبيه: لن يطلب منك مصرف Horizon البنكي الإفصاح عن كلمة المرور الخاصة بك هاتفياً بأي حال."
];
