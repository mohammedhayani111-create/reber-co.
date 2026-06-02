/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Transaction, Currency } from "../types";
import { Send, ArrowDownLeft, Shield, Eye, EyeOff, Info, ArrowUpRight, ArrowDownRight, ShoppingBag, Plus, Sparkles, X, CheckCircle } from "lucide-react";
import { SECURITY_TIPS } from "../data";

interface DashboardViewProps {
  currentUser: User;
  transactions: Transaction[];
  isBalanceHidden: boolean;
  onToggleBalance: () => void;
  onNavigateToTab: (tab: "home" | "transfer" | "admin" | "profile") => void;
  onSimulateDeposit: (amount: number) => void;
}

export default function DashboardView({
  currentUser,
  transactions,
  isBalanceHidden,
  onToggleBalance,
  onNavigateToTab,
  onSimulateDeposit
}: DashboardViewProps) {
  const [showReceiveModal, setShowReceiveModal] = useState<boolean>(false);
  const [depositAmount, setDepositAmount] = useState<string>("500.00");
  const [depositSuccess, setDepositSuccess] = useState<boolean>(false);
  const [tipIndex, setTipIndex] = useState<number>(0);

  // Filter transactions belonging to the current user
  const userTransactions = transactions.filter(
    tx => tx.senderId === currentUser.id || tx.recipientId === currentUser.id
  );

  // Calculate today's aggregate sent amount dynamically!
  const todaySentSum = userTransactions
    .filter(tx => tx.senderId === currentUser.id && tx.type === "send" && tx.status === "completed")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(depositAmount);
    if (!isNaN(amountNum) && amountNum > 0) {
      onSimulateDeposit(amountNum);
      setDepositSuccess(true);
      setTimeout(() => {
        setDepositSuccess(false);
        setShowReceiveModal(false);
      }, 1500);
    }
  };

  const rotateTip = () => {
    setTipIndex((prev) => (prev + 1) % SECURITY_TIPS.length);
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Hello User Screen Greeting */}
      <section className="mb-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0b1c30]">
              أهلاً، {currentUser.name}
            </h2>
            <span className="animate-pulse bg-emerald-500 w-2 h-2 rounded-full"></span>
          </div>
          
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[#444651] bg-[#e5eeff] px-3 py-1 rounded-full w-fit font-sans">
              رقم المستخدم: {currentUser.id}
            </span>
            <span className="text-xs font-semibold text-purple-800 bg-purple-50 px-3 py-1 rounded-full w-fit font-sans border border-purple-200">
              رقم التسجيل: {currentUser.registrationNo || currentUser.id.replace('#', '')}
            </span>
            {currentUser.id === "#1" && (
              <span className="text-xs font-bold text-white bg-purple-600 px-2.5 py-0.5 rounded-full">
                مسؤول النظام
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Account Balance Banner View - Bento Layout styling */}
      <section className="relative overflow-hidden rounded-2xl bg-[#1e3a8a] text-white p-6 shadow-lg border border-[#c5c5d3]/20">
        {/* Abstract futuristic secure circle decorations */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-[0.03] rounded-full -mr-16 -mt-16 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-t from-emerald-500 to-transparent opacity-[0.06] rounded-full -ml-20 -mb-20 pointer-events-none"></div>

        <div className="flex flex-col gap-2 relative z-10">
          <span className="text-xs text-blue-200 font-semibold uppercase tracking-wider">الرصيد الحالي</span>
          
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl md:text-4xl font-bold font-sans tracking-tight transition-all duration-300">
              {isBalanceHidden ? "••••••" : currentUser.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
            <span className="text-lg text-blue-200 font-semibold">{currentUser.currency}</span>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between relative z-10 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-emerald-300">
            <Shield className="w-4 h-4 fill-emerald-300/20" />
            <span className="text-xs text-blue-100 font-medium font-sans">حساب مصرفي محمي بتشفير عالي</span>
          </div>
          
          <button 
            onClick={onToggleBalance} 
            className="p-1.5 hover:bg-white/10 rounded-full transition-all text-blue-100 active:scale-95"
            title={isBalanceHidden ? "عرض الرصيد" : "إخفاء الرصيد"}
          >
            {isBalanceHidden ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
        </div>
      </section>

      {/* Instant Action Navigation shortcuts */}
      <section className="flex flex-col">
        {/* Send Action */}
        <button 
          onClick={() => onNavigateToTab("transfer")}
          className="inner-glow flex flex-col items-center justify-center gap-3 py-5 rounded-2xl bg-[#00236f] text-white hover:bg-[#001c59] active:scale-95 transition-all shadow-md group cursor-pointer w-full"
        >
          <div className="p-3 bg-white/10 rounded-full group-hover:scale-110 transition-transform">
            <Send className="w-6 h-6 rotate-180" />
          </div>
          <span className="text-sm font-bold tracking-tight">إرسال أموال</span>
        </button>
      </section>

      {/* Recent History log section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-bold text-[#0b1c30]">سجل الحركات المصرفية الأخيرة</h3>
          
          <div className="bg-[#6cf8bb]/15 text-[#00714d] border border-[#6cf8bb]/30 px-3 py-1 rounded-full text-xs font-bold font-sans">
            مجموع المرسل اليوم: {todaySentSum} {currentUser.currency}
          </div>
        </div>

        {/* Transactions list frame */}
        <div className="flex flex-col gap-3.5">
          {userTransactions.length === 0 ? (
            <div className="text-center p-8 bg-white border border-[#c5c5d3] rounded-2xl space-y-2 text-gray-400">
              <Sparkles className="w-8 h-8 mx-auto stroke-[1.2] text-gray-300" />
              <p className="text-xs">لا توجد عمليات مصرفية مسجلة بعد.</p>
              <button 
                onClick={() => onNavigateToTab("transfer")}
                className="text-xs font-bold text-[#00236f] underline hover:text-[#001a54]"
              >
                اصنع أول عملية تحويل الآن
              </button>
            </div>
          ) : (
            userTransactions.map((tx) => {
              // Determine directional indicator
              const isOutgoing = tx.senderId === currentUser.id;
              
              return (
                <div 
                  key={tx.id} 
                  className="bg-white/80 p-4 rounded-xl flex items-center justify-between gap-3 border border-[#c5c5d3]/60 shadow-sm hover:border-[#00236f]/60 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    
                    {/* Leading Avatar / Category Bubble */}
                    {tx.type === "shopping" ? (
                      <div className="w-11 h-11 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-5 h-5 shrink-0" />
                      </div>
                    ) : isOutgoing ? (
                      <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                        <ArrowUpRight className="w-5 h-5 shrink-0" />
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <ArrowDownLeft className="w-5 h-5 shrink-0" />
                      </div>
                    )}

                    {/* Metadata column */}
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-[#0b1c30] group-hover:text-[#00236f] transition-colors">
                        {tx.type === "shopping" ? tx.recipientName : isOutgoing ? `تحويل إلى ${tx.recipientName}` : `إيداع وارد من ${tx.senderName}`}
                      </span>
                      <span className="text-[11px] text-gray-400 font-sans">{tx.dateStr}</span>
                    </div>
                  </div>

                  {/* Right side alignment (Balance summary and status badge) */}
                  <div className="flex flex-col items-end">
                    <span className={`text-[#0b1c30] font-sans font-semibold text-sm ${isOutgoing ? "text-red-600" : "text-emerald-600"}`}>
                      {isOutgoing ? "-" : "+"}
                      {tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} {tx.currency}
                    </span>
                    
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full mt-1 shrink-0 ${
                      tx.status === "completed" 
                        ? "bg-slate-100 text-gray-500" 
                        : tx.status === "pending" 
                        ? "bg-amber-100 text-amber-700 font-medium" 
                        : "bg-red-100 text-red-700 font-medium"
                    }`}>
                      {tx.status === "completed" ? "مكتمل" : tx.status === "pending" ? "قيد المراجعة" : "مرفوض"}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Security advice rotating component */}
      <section className="bg-[#eff4ff]/60 border border-[#00236f]/10 rounded-2xl p-5 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="p-2 bg-white rounded-xl text-[#00236f] border border-[#eff4ff]">
            <Info className="w-5 h-5 shrink-0" />
          </div>
          
          <div className="flex flex-col gap-1 w-full">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-[#00236f]">نصيحة الأمان الرقمي اليومية</h4>
              
              <button 
                onClick={rotateTip}
                className="text-[10px] text-[#00236f] underline hover:text-blue-500 font-semibold"
              >
                تحديث النصيحة
              </button>
            </div>
            
            <p className="text-xs text-gray-600 font-medium leading-relaxed mt-1">
              {SECURITY_TIPS[tipIndex]}
            </p>
          </div>
        </div>
      </section>

      {/* Elegant Deposit/Receive Interactive QR Simulation Modal */}
      {showReceiveModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-gray-100">
            
            {/* Header */}
            <div className="bg-[#00236f] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <h3 className="text-sm font-bold">بوابة الشحن السريع والإيداع</h3>
              </div>
              <button 
                onClick={() => setShowReceiveModal(false)}
                className="p-1 hover:bg-white/10 rounded-full text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content info */}
            <div className="p-6 space-y-5 text-center">
              {!depositSuccess ? (
                <form onSubmit={handleDeposit} className="space-y-4">
                  <p className="text-xs text-gray-500 font-medium">
                    قم بإيداع نقدي فوري لمحاكاة المعاملات المالية في رصيدك. أدخل المبلغ المراد إضافته:
                  </p>

                  <div className="flex justify-center items-center gap-2 border-b-2 border-[#00236f] py-2 max-w-[200px] mx-auto">
                    <input 
                      type="number" 
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="w-full text-center text-xl font-bold text-[#00236f] bg-transparent outline-none font-sans"
                      placeholder="0.00"
                      min="10"
                      max="100000"
                      required
                    />
                    <span className="text-sm font-bold text-gray-400 font-sans">{currentUser.currency}</span>
                  </div>

                  {/* Simulated QR illustration with CSS */}
                  <div className="bg-[#f8f9ff] border-2 border-[#c5c5d3]/40 w-32 h-32 mx-auto rounded-xl flex flex-col items-center justify-center p-3 relative group">
                    {/* Simulated QR blocks */}
                    <div className="grid grid-cols-3 gap-1 opacity-50">
                      {[...Array(9)].map((_, i) => (
                        <div key={i} className={`w-6 h-6 ${i % 2 === 0 ? "bg-[#00236f]" : "bg-gray-300"} rounded-sm`}></div>
                      ))}
                    </div>
                    {/* Padlock emblem */}
                    <div className="absolute inset-0 m-auto bg-[#00236f] text-white w-8 h-8 rounded-full flex items-center justify-center">
                      <Shield className="w-4 h-4" />
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-400">
                    رقم معرف المستلم السريع: <span className="font-bold underline text-[#00236f] font-sans">{currentUser.id}</span>
                  </p>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-emerald-600 text-white font-bold rounded-xl shadow-md hover:bg-emerald-700 transition active:scale-95 text-xs"
                  >
                    تبديل وإيداع فوري
                  </button>
                </form>
              ) : (
                <div className="py-6 flex flex-col items-center gap-3">
                  <CheckCircle className="w-16 h-16 text-emerald-500 animate-bounce" />
                  <h4 className="font-bold text-slate-800 text-lg">تم الإيداع المحاكي بنجاح!</h4>
                  <p className="text-xs text-gray-500 font-sans">
                    تمت إضافة +{parseFloat(depositAmount).toLocaleString()} {currentUser.currency} إلى حسابك المالي.
                  </p>
                </div>
              )}
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}
