/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Notification, Currency } from "../types";
import { User as UserIcon, Shield, Bell, Check, Edit2, LogOut, Key, CheckCircle, Smartphone } from "lucide-react";
import { INITIAL_NOTIFICATIONS } from "../data";

interface ProfileViewProps {
  currentUser: User;
  onLogout: () => void;
  onUpdateCurrentUserDetails: (updatedFields: Partial<User>) => void;
  notifications: Notification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
}

export default function ProfileView({
  currentUser,
  onLogout,
  onUpdateCurrentUserDetails,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead
}: ProfileViewProps) {
  const [phoneInput, setPhoneInput] = useState<string>(currentUser.phone);
  const [nameInput, setNameInput] = useState<string>(currentUser.name);
  const [balanceInput, setBalanceInput] = useState<string>(currentUser.balance.toString());
  const [currencyInput, setCurrencyInput] = useState<Currency>(currentUser.currency);
  
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [biometricsStatus, setBiometricsStatus] = useState<boolean>(true);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const balanceNum = parseFloat(balanceInput);
    
    onUpdateCurrentUserDetails({
      name: nameInput,
      phone: phoneInput,
      balance: isNaN(balanceNum) ? currentUser.balance : balanceNum,
      currency: currencyInput
    });

    setSuccessMsg("تم تعديل تفاصيل الملف بنجاح.");
    setTimeout(() => setSuccessMsg(""), 2000);
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Welcome header in Arabic */}
      <section className="mb-4">
        <h2 className="text-2xl font-extrabold text-[#0b1c30]">الملف الشخصي والإشعارات</h2>
        <p className="text-xs text-gray-500 font-medium mt-1">تعديل الإعدادات المصرفية وتتبع إشعارات الأمان الفورية ومحاكاة المقاييس الحيوية.</p>
      </section>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl text-center font-bold font-sans">
          {successMsg}
        </div>
      )}

      {/* Main Grid: Info Edit & Notifications log */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Info editor panel Card */}
        <div className="bg-white border border-[#c5c5d3] rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-150">
            <UserIcon className="w-5 h-5 text-[#00236f]" />
            <h3 className="text-sm font-extrabold text-slate-800">تفاصيل الحساب المالي</h3>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            {/* Name */}
            <div className="space-y-1">
              <label className="text-xs text-gray-500 font-bold block">الاسم المصرفي المعتمد:</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl p-2.5 text-xs text-right font-semibold"
                required
              />
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label className="text-xs text-gray-500 font-bold block">رقم الجوال:</label>
              <input
                type="text"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl p-2.5 text-xs text-right font-sans"
                required
              />
            </div>

            {/* Sandbox balance modifier */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs text-gray-500 font-bold block">حقن الرصيد (محاكاة):</label>
                <input
                  type="number"
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  className="w-full bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl p-2.5 text-xs text-center font-bold font-sans text-[#00236f]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-500 font-bold block">العملة الافتراضية:</label>
                <select
                  value={currencyInput}
                  onChange={(e) => setCurrencyInput(e.target.value as Currency)}
                  className="w-full bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl p-2.5 text-xs text-center font-bold"
                >
                  <option value={Currency.SAR}>ر.س (Saudi Riyal)</option>
                  <option value={Currency.IQD}>د.ع (Iraqi Dinar)</option>
                  <option value={Currency.USD}>USD ($)</option>
                  <option value={Currency.EUR}>EUR (€)</option>
                  <option value={Currency.GBP}>GBP (£)</option>
                </select>
              </div>
            </div>

            {/* Biometrics modifier */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl">
              <div>
                <span className="text-xs font-bold text-slate-800 block">المصادقة بمقاييس حيوية الجوال:</span>
                <span className="text-[10px] text-gray-400">بصمة الوجه / الإصبع سريعة ومحمية مشفرة.</span>
              </div>
              
              <button
                type="button"
                onClick={() => setBiometricsStatus(!biometricsStatus)}
                className={`font-semibold p-1 px-3 rounded-lg text-[10px] cursor-pointer transition ${
                  biometricsStatus ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-gray-100 text-gray-500 border"
                }`}
              >
                {biometricsStatus ? "✓ مفعلة بنجاح" : "معطلة"}
              </button>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 bg-[#00236f] text-white p-3.5 font-bold rounded-xl text-xs hover:bg-[#00174a] transition active:scale-95"
              >
                تحديث وحفظ التغييرات
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="p-3 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition rounded-xl text-xs font-bold flex items-center gap-1.5"
                title="تسجيل الخروج"
              >
                <LogOut className="w-4 h-4" />
                <span>الخروج</span>
              </button>
            </div>
          </form>
        </div>

        {/* Notifications and Security center */}
        <div className="bg-white border border-[#c5c5d3] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-150 mb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#00236f]" />
                <h3 className="text-sm font-extrabold text-slate-800">إشعارات عمليات الأمان</h3>
              </div>

              {notifications.some(n => !n.isRead) && (
                <button
                  onClick={onMarkAllNotificationsRead}
                  className="text-[10px] font-bold text-[#00236f] underline hover:text-blue-500"
                >
                  تحديد الكل كقروءة
                </button>
              )}
            </div>

            {/* Notifications log */}
            <div className="space-y-3 max-h-[250px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  لا توجد إشعارات مصرفية جديدة حالياً.
                </div>
              ) : (
                notifications.map(notif => (
                  <div
                    key={notif.id}
                    onClick={() => onMarkNotificationRead(notif.id)}
                    className={`p-3 rounded-xl border transition-all relative ${
                      notif.isRead 
                        ? "bg-slate-50 border-slate-100 opacity-70" 
                        : "bg-[#eff4ff] border-[#00236f]/15 hover:border-[#00236f]/30 cursor-pointer"
                    }`}
                  >
                    {!notif.isRead && (
                      <span className="absolute top-3 left-3 bg-blue-600 w-2 h-2 rounded-full"></span>
                    )}

                    <div className="flex items-start gap-2 max-w-[90%]">
                      <div className="mt-0.5 select-none shrink-0">
                        {notif.type === "success" ? (
                          <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-50" />
                        ) : (
                          <Bell className="w-4 h-4 text-blue-500" />
                        )}
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-slate-800">{notif.title}</h4>
                        <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{notif.body}</p>
                        <span className="text-[9px] text-gray-400 font-sans mt-1.5 block">{notif.timeStr}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 mt-4 bg-slate-50 p-3.5 rounded-xl flex items-center gap-2.5 text-[11px] text-gray-500 font-semibold select-none leading-relaxed">
            <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>خادم المصادقة متصل ونشط بالكامل. آخر حظر فوري للأجهزة: اليوم في 12:44 م.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
