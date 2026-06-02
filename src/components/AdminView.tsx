/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Transaction, Currency } from "../types";
import { Database, Mail, Edit, Download, MoreVertical, Check, X, Search, ShieldAlert, Sparkles, Filter, Ban, Users, CheckCircle, Activity, Shield } from "lucide-react";

interface AdminViewProps {
  currentUser: User;
  users: User[];
  transactions: Transaction[];
  onUpdateUserBalance: (userId: string, newBalance: number) => void;
  onToggleBlockUser: (userId: string) => void;
  onUpdateTransactionStatus: (txId: string, newStatus: "completed" | "rejected") => void;
}

export default function AdminView({
  currentUser,
  users,
  transactions,
  onUpdateUserBalance,
  onToggleBlockUser,
  onUpdateTransactionStatus
}: AdminViewProps) {
  // Search state
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  // Database Modal State
  const [showDbModal, setShowDbModal] = useState<boolean>(false);
  const [selectedDbUser, setSelectedDbUser] = useState<User | null>(null);
  const [editBalanceValue, setEditBalanceValue] = useState<string>("");
  const [dbSuccessMsg, setDbSuccessMsg] = useState<string>("");

  // Email Configuration State
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string>(currentUser.email);
  const [emailSuccessMsg, setEmailSuccessMsg] = useState<string>("");

  // Filter transactions based on search term & status
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = 
      tx.senderName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      tx.recipientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.category?.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === "all" || tx.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleOpenEmailSettings = () => {
    setShowEmailModal(true);
    setEmailSuccessMsg("");
  };

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailSuccessMsg("تم تحديث البريد الإلكتروني بنجاح.");
    setTimeout(() => {
      setShowEmailModal(false);
    }, 1500);
  };

  const handleOpenDbEditor = (user: User) => {
    setSelectedDbUser(user);
    setEditBalanceValue(user.balance.toString());
    setDbSuccessMsg("");
  };

  const handleSaveUserBalance = () => {
    if (selectedDbUser) {
      const amount = parseFloat(editBalanceValue);
      if (!isNaN(amount) && amount >= 0) {
        onUpdateUserBalance(selectedDbUser.id, amount);
        
        // Update local object to reflect right away in modal
        setSelectedDbUser({
          ...selectedDbUser,
          balance: amount
        });
        
        setDbSuccessMsg("تم تعديل قيمة الرصيد بنجاح.");
        setTimeout(() => setDbSuccessMsg(""), 2000);
      }
    }
  };

  const handleToggleBlock = (userId: string) => {
    onToggleBlockUser(userId);
    if (selectedDbUser && selectedDbUser.id === userId) {
      setSelectedDbUser({
        ...selectedDbUser,
        isBlocked: !selectedDbUser.isBlocked
      });
    }
    setDbSuccessMsg("تم تعديل حالة الحظر للمستقر بنجاح.");
    setTimeout(() => setDbSuccessMsg(""), 2000);
  };

  // Export report modal helper
  const handleExportReport = () => {
    alert("تم تصدير تقرير المعاملات بصيغة CSV بنجاح! تم تحميل ملف Horizon-Bank-Transactions.csv في بيئتك.");
  };

  // Stats computation
  const activeUsersCount = users.filter(u => !u.isBlocked).length;
  const blockedCount = users.filter(u => u.isBlocked).length;
  const totalVolumeToday = transactions
    .filter(tx => tx.status === "completed")
    .reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <div className="space-y-6 md:pr-0" dir="rtl">
      
      {/* Dynamic Welcome Heading */}
      <section className="mb-6">
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#0b1c30]">مرحباً، {currentUser.name}</h2>
        <p className="text-xs text-gray-500 font-medium mt-1">إدارة منصة Horizon، وموافقة تحويلات العملات ومحاكاة قاعدة البيانات الحية.</p>
      </section>

      {/* QUICK BENTO GRID ACTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Database access card */}
        <div className="md:col-span-2 group relative overflow-hidden rounded-2xl bg-[#00236f] text-white p-5 shadow-lg flex flex-col justify-between h-44 cursor-pointer hover:scale-[1.01] transition-all">
          <div className="absolute -right-6 -top-6 opacity-10 transform rotate-12 group-hover:rotate-6 transition-all">
            <Database className="w-40 h-40" />
          </div>

          <div className="relative z-10 space-y-1">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-300" />
              <h3 className="text-base font-extrabold text-white">قاعدة البيانات الرقمية</h3>
            </div>
            
            <p className="text-xs text-blue-200/80 font-medium max-w-sm">
              الوصول الفوري لسجلات المستخدمين، والتحكم في أرصدة الحسابات وتوزيع الصلاحيات أو حظر الدخول.
            </p>
          </div>

          <button 
            onClick={() => { setShowDbModal(true); handleOpenDbEditor(users[0] || currentUser); }}
            className="relative z-10 self-start bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1 shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <span>فتح محرك الحسابات</span>
            <Database className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Email configurations card */}
        <div className="rounded-2xl bg-white p-5 shadow-sm border border-[#c5c5d3] flex flex-col justify-between h-44 cursor-pointer hover:bg-slate-50 transition-colors">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#eff4ff] flex items-center justify-center text-[#00236f]">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0b1c30]">إعدادات البريد</h3>
              <p className="text-[11px] text-gray-400 font-medium leading-relaxed mt-0.5">
                تعديل البريد الرسمي لإشعارات الحركات المصرفية.
              </p>
            </div>
          </div>

          <button 
            onClick={handleOpenEmailSettings}
            className="text-xs font-bold text-[#00236f] flex items-center gap-1 hover:underline self-start cursor-pointer"
          >
            <span>تعديل الآن</span>
            <Edit className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* RECENT TRANSACTIONS TABLE SECTION */}
      <section className="space-y-4">
        
        {/* Top Header of Table */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
          <h3 className="text-base font-bold text-[#0b1c30]">سجل المعاملات والتحويلات الحالية</h3>
          
          <button 
            onClick={handleExportReport}
            className="bg-[#006c49] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm hover:bg-[#005539] active:scale-95 transition-all cursor-pointer self-start"
          >
            <Download className="w-4 h-4" />
            <span>تصدير التقرير المالي</span>
          </button>
        </div>

        {/* Search and filter panel */}
        <div className="bg-slate-50 border border-[#c5c5d3] rounded-2xl p-4 gap-3 flex flex-col sm:flex-row items-center justify-between">
          
          {/* Search bar */}
          <div className="relative w-full sm:max-w-xs">
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text"
              placeholder="البحث بالاسم أو الرقم أو الفئة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs bg-white border border-[#c5c5d3] outline-none pr-9 pl-3 py-2.5 rounded-xl focus:border-[#00236f]"
            />
          </div>

          {/* Status filter selectors */}
          <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { id: "all", label: "الكل" },
              { id: "completed", label: "مكتملة" },
              { id: "pending", label: "قيد الانتظار" },
              { id: "rejected", label: "مرفوضة" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg shrink-0 transition-all cursor-pointer ${
                  statusFilter === tab.id 
                    ? "bg-[#0b1c30] text-white shadow-sm" 
                    : "bg-white text-gray-500 border border-gray-200 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* The data table frame */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#c5c5d3] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#eff4ff] border-b border-[#c5c5d3]/60 text-[#0b1c30]/70">
                  <th className="px-5 py-3.5 text-xs font-bold">المستقر / العملية</th>
                  <th className="px-5 py-3.5 text-xs font-bold">المسار / العملة</th>
                  <th className="px-5 py-3.5 text-xs font-bold">المبلغ المدفوع</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-center">أمن الحالة</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-center">إجراء إداري</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-sans">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-gray-400 text-xs">
                      لا توجد سجلات مطابقة لخيارات الفرز الحالية.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => {
                    const statusClass = tx.status === "completed" 
                      ? "bg-slate-100 text-gray-500" 
                      : tx.status === "pending" 
                      ? "bg-amber-100 text-amber-800" 
                      : "bg-red-50 text-red-600";
                    
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/50 transition-all">
                        {/* Column 1: Client Metadata */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#e5eeff] text-[#00236f] flex items-center justify-center font-bold font-sans text-xs shrink-0">
                              {tx.senderName.substring(0, 2)}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{tx.senderName}</p>
                              <p className="text-[10px] text-gray-400">{tx.category || "حركة معتمدة"}</p>
                            </div>
                          </div>
                        </td>

                        {/* Column 2: Conversion detail */}
                        <td className="px-5 py-3.5 text-xs text-gray-500">
                          {tx.currency} → {tx.currency}
                        </td>

                        {/* Column 3: Value */}
                        <td className="px-5 py-3.5 font-bold text-slate-800 font-sans text-xs">
                          {tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </td>

                        {/* Column 4: Status Indicator */}
                        <td className="px-5 py-3.5 text-center">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${statusClass}`}>
                            {tx.status === "completed" ? "مكتمل" : tx.status === "pending" ? "قيد الانتظار" : "مرفوض"}
                          </span>
                        </td>

                        {/* Column 5: Decision Controller */}
                        <td className="px-5 py-3.5 text-center">
                          {tx.status === "pending" ? (
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => onUpdateTransactionStatus(tx.id, "completed")}
                                className="p-1 px-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[10px] font-bold flex items-center gap-0.5 cursor-pointer active:scale-95 transition"
                                title="موافقة وإفراج"
                              >
                                <Check className="w-3 h-3" />
                                <span>موافقة</span>
                              </button>
                              <button
                                onClick={() => onUpdateTransactionStatus(tx.id, "rejected")}
                                className="p-1 px-2.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-lg text-[10px] font-bold flex items-center gap-0.5 cursor-pointer active:scale-95 transition"
                                title="رفض وإعادة الرصيد"
                              >
                                <X className="w-3 h-3" />
                                <span>رفض</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-400">لا يوجد قرارات معلقة</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Grid Metadata details footer */}
          <div className="px-5 py-3 bg-slate-50 flex justify-between items-center border-t border-[#c5c5d3]/50 text-xs">
            <span className="text-gray-400">عرض {filteredTransactions.length} سجل مالي معتمد</span>
            <div className="flex gap-1.5">
              <button className="px-3 py-1 border border-gray-200 bg-white text-gray-500 rounded-lg active:scale-95 transition-all text-[11px] font-bold" onClick={() => alert("هذا مجسم تفاعلي لقاعدة البيانات الحالية.")}>التالي</button>
              <button className="px-3 py-1 border border-gray-200 bg-white text-gray-500 rounded-lg active:scale-95 transition-all text-[11px] font-bold" onClick={() => alert("هذا مجسم تفاعلي لقاعدة البيانات الحالية.")}>السابق</button>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM METRIC SUMMARY CARDS FOR METRIC BALANCE */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 pb-20">
        
        <div className="bg-white p-4.5 rounded-2xl shadow-sm border border-[#c5c5d3] flex flex-col gap-1">
          <span className="text-[#0b1c30]/50 text-[10px] font-extrabold uppercase shrink-0">إجمالي التحويلات المحاكاة</span>
          <span className="text-sm font-black text-[#00236f] font-sans shrink-0">{totalVolumeToday.toLocaleString()} {currentUser.currency}</span>
        </div>

        <div className="bg-white p-4.5 rounded-2xl shadow-sm border border-[#c5c5d3] flex flex-col gap-1">
          <span className="text-[#0b1c30]/50 text-[10px] font-extrabold uppercase shrink-0">مستخدمين نشطين بالبوابة</span>
          <span className="text-sm font-black text-slate-800 font-sans shrink-0">{activeUsersCount}</span>
        </div>

        <div className="bg-white p-4.5 rounded-2xl shadow-sm border border-[#c5c5d3] flex flex-col gap-1">
          <span className="text-[#0b1c30]/50 text-[10px] font-extrabold uppercase shrink-0">أداء خوادم Reber</span>
          <span className="text-sm font-black text-emerald-600 font-sans shrink-0">99.9%</span>
        </div>

        <div className="bg-white p-4.5 rounded-2xl shadow-sm border border-[#c5c5d3] flex flex-col gap-1">
          <span className="text-[#0b1c30]/50 text-[10px] font-extrabold uppercase shrink-0">تنبيهات الحظر والتقييد</span>
          <span className="text-sm font-black text-amber-600 font-sans shrink-0">{blockedCount}</span>
        </div>
      </section>

      {/* DATABASE ACCESS MODAL PANEL */}
      {showDbModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" dir="rtl">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col md:flex-row h-[500px]">
            
            {/* Sidebar with users */}
            <div className="bg-[#f8f9ff] border-l border-gray-150 p-4 w-full md:w-60 flex flex-col shrink-0 overflow-y-auto">
              <h4 className="text-xs font-bold text-[#00236f] mb-3 pb-2 border-b border-gray-200">مستخدمو قاعدة البيانات</h4>
              <div className="space-y-1.5 flex-1">
                {users.map(u => (
                  <button
                    key={u.id}
                    onClick={() => { setSelectedDbUser(u); setEditBalanceValue(u.balance.toString()); setDbSuccessMsg(""); }}
                    className={`w-full flex items-center gap-2 p-2 rounded-xl transition text-right text-xs cursor-pointer ${
                      selectedDbUser?.id === u.id 
                        ? "bg-[#0b1c30] text-white" 
                        : "hover:bg-slate-200/50 text-[#0b1c30]"
                    }`}
                  >
                    <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-full border bg-white object-cover group" />
                    <div className="overflow-hidden">
                      <p className="font-bold truncate">{u.name}</p>
                      <p className="text-[10px] opacity-70 font-sans">{u.id} {u.isBlocked ? "(محظور)" : ""}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Main area with controls */}
            <div className="p-6 flex-1 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                  <h3 className="font-black text-slate-800 text-sm">محرر حساب: {selectedDbUser?.name}</h3>
                  <button onClick={() => setShowDbModal(false)} className="text-gray-400 hover:text-gray-600 text-sm font-bold">إغلاق ✕</button>
                </div>

                {selectedDbUser && (
                  <div className="space-y-4 pt-4">
                    {dbSuccessMsg && (
                      <div className="p-2.5 bg-emerald-50 text-emerald-700 text-xs rounded-xl font-bold font-sans">
                        {dbSuccessMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-gray-400">كود المعرف السري:</span>
                        <p className="font-sans font-bold text-[#00236f]">{selectedDbUser.id}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">الرقم المربوط:</span>
                        <p className="font-sans font-bold text-slate-800">{selectedDbUser.phone}</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 block">تعديل قيمة رصيد الحساب المالي:</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={editBalanceValue}
                          onChange={(e) => setEditBalanceValue(e.target.value)}
                          className="bg-slate-50 border border-[#c5c5d3] max-w-[150px] p-2 rounded-xl text-center text-sm font-bold font-sans text-[#00236f]"
                          placeholder="0.00"
                        />
                        <span className="text-xs font-bold text-gray-400">{selectedDbUser.currency}</span>
                        <button
                          onClick={handleSaveUserBalance}
                          className="bg-[#00236f] hover:bg-[#001440] text-white font-bold p-2 px-3 rounded-xl text-xs active:scale-95 transition cursor-pointer"
                        >
                          تحديث الرصيد
                        </button>
                      </div>
                    </div>

                    {/* Block status control */}
                    <div className="p-4 bg-slate-50 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">حالة الأمن العام للدخول</h4>
                        <p className="text-[10px] text-gray-400 mt-0.5">يمكنك تجميد حساب العميل لإيقاف المعاملات.</p>
                      </div>

                      <button
                        onClick={() => handleToggleBlock(selectedDbUser.id)}
                        className={`font-bold p-2 px-4 rounded-xl text-xs transition active:scale-95 flex items-center gap-1 cursor-pointer ${
                          selectedDbUser.isBlocked 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100" 
                            : "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                        }`}
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>{selectedDbUser.isBlocked ? "تفعيل حساب العميل" : "حظر الحساب بالكامل"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-gray-400 leading-tight">
                * ملاحظة: هذا المحرر يغير بيانات الحسابات محلياً في الذاكرة لتمثيل البيئة المصرفية لـ Horizon بشكل كامل وفعال.
              </div>
            </div>

          </div>
        </div>
      )}

      {/* EMAIL SETTINGS MODAL */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-gray-100">
            <div className="bg-[#00236f] text-white p-4.5 flex justify-between items-center">
              <span className="font-bold text-sm">تكوين إعدادات البريد الإلكتروني</span>
              <button onClick={() => setShowEmailModal(false)} className="text-white hover:opacity-80">✕</button>
            </div>
            
            <form onSubmit={handleSaveEmail} className="p-5 space-y-4">
              {emailSuccessMsg && (
                <div className="p-2 bg-emerald-50 text-emerald-700 text-xs rounded-lg font-bold text-center">
                  {emailSuccessMsg}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-bold block">البريد الإلكتروني للإشعارات الرسمية:</label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-right"
                  required
                />
              </div>

              <p className="text-[11px] text-gray-400 font-medium">سيتم تحويل كافة إشعارات العملات والموافقة العامة نحو البريد المذكور أعلاه.</p>

              <button
                type="submit"
                className="w-full bg-[#00236f] text-white p-2.5 font-bold rounded-xl text-xs hover:bg-[#00174a] transition text-center cursor-pointer"
              >
                تحديث الإعدادات
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
