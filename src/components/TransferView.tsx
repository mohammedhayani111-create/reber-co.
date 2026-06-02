/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Transaction, Currency } from "../types";
import { ChevronLeft, Check, AlertCircle, RefreshCw, Send, ArrowLeft, ArrowRight, UserCheck, Shield } from "lucide-react";

interface TransferViewProps {
  currentUser: User;
  users: User[];
  onExecuteTransfer: (recipientId: string, amount: number) => void;
  onNavigateToTab: (tab: "home" | "transfer" | "admin" | "profile") => void;
}

export default function TransferView({
  currentUser,
  users,
  onExecuteTransfer,
  onNavigateToTab
}: TransferViewProps) {
  const [step, setStep] = useState<number>(1);
  const [recipientIdInput, setRecipientIdInput] = useState<string>("");
  const [targetRecipient, setTargetRecipient] = useState<User | null>(null);
  
  const [transferAmountString, setTransferAmountString] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successRecipientName, setSuccessRecipientName] = useState<string>("");
  const [successAmount, setSuccessAmount] = useState<number>(0);

  // Constant commission fee
  const MANDATORY_FEE = 1.00;

  // Filter possible targets to prevent transferring to oneself, and hide admin (#1) from normal clients
  const suggestedContacts = users.filter(u => {
    if (u.id === currentUser.id) return false;
    if (u.id === "#1" && currentUser.id !== "#1") return false;
    return true;
  });

  const handleConfirmRecipient = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!recipientIdInput.trim()) {
      setErrorMessage("الرجاء إدخال المعرف الفريد أولاً.");
      return;
    }

    setErrorMessage("");
    // Standardize input format (handling spaces, hashes)
    const formattedInput = recipientIdInput.trim();
    const cleanId = formattedInput.startsWith("#") ? formattedInput : `#${formattedInput}`;

    // Search for recipient, hiding admin (#1) from normal clients
    const recipient = users.find(u => {
      if (u.id === "#1" && currentUser.id !== "#1") return false;
      return u.id === cleanId;
    });
    
    if (recipient) {
      if (recipient.id === currentUser.id) {
        setErrorMessage("عذراً، لا يمكنك تحويل الأموال إلى حسابك الشخصي.");
        return;
      }
      setTargetRecipient(recipient);
      setStep(2);
    } else {
      setErrorMessage("عذراً، المعرف غير مسجل لدينا في قاعدة بيانات Horizon.");
    }
  };

  const handleSelectSuggested = (contact: User) => {
    setRecipientIdInput(contact.id);
    setErrorMessage("");
    // Auto validate receipt
    setTargetRecipient(contact);
    setStep(2);
  };

  const handleProceedToAmount = () => {
    setStep(3);
  };

  const handleProcessTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(transferAmountString);

    if (isNaN(amountVal) || amountVal <= 0) {
      setErrorMessage("الرجاء إدخال مبلغ تحويل صحيح.");
      return;
    }

    const totalRequired = amountVal + MANDATORY_FEE;

    if (totalRequired > currentUser.balance) {
      setErrorMessage(`رصيدك غير كافٍ لإتمام هذه العملية. المبلغ المطلوب مع الرسوم: ${totalRequired.toLocaleString()} ${currentUser.currency}`);
      return;
    }

    // Success process
    onExecuteTransfer(targetRecipient!.id, amountVal);
    setSuccessRecipientName(targetRecipient!.name);
    setSuccessAmount(amountVal);
    setStep(4);
    
    // Reset wizard fields
    setRecipientIdInput("");
    setTransferAmountString("");
    setErrorMessage("");
  };

  const handleGoBack = (prevStep: number) => {
    setErrorMessage("");
    setStep(prevStep);
  };

  const resetFlow = () => {
    setStep(1);
    setTargetRecipient(null);
    onNavigateToTab("home");
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Top Balance Overview Card - matching screens layout */}
      <section className="glass-card rounded-2xl p-6 border border-[#c5c5d3] shadow-sm flex flex-col items-center">
        <span className="text-xs text-[#0b1c30]/60 font-semibold mb-1">رصيدك الحالي المتاح للتحويل</span>
        
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-extrabold text-[#00236f] font-sans antialiased">
            {currentUser.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </span>
          <span className="text-sm font-bold text-[#00236f]">{currentUser.currency}</span>
        </div>
      </section>

      {/* Main Multi-Step Box */}
      <div className="bg-white border border-[#c5c5d3] rounded-2xl shadow-md p-6 relative overflow-hidden min-h-[380px]">
        {errorMessage && (
          <div className="p-3 mb-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: Recipient ID Setup */}
        {step === 1 && (
          <div className="step-transition space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#0b1c30]">تحويل الأموال الفوري</h2>
              <p className="text-xs text-gray-500 leading-relaxed font-medium">أدخل المعرف الفريد السري للمستقر (رقم الحساب أو معرف ريبر) لبدء المعاملة.</p>
            </div>

            <form onSubmit={handleConfirmRecipient} className="space-y-4">
              <div className="space-y-1.5 mt-2">
                <label className="text-xs font-bold text-[#00236f] block px-1">المعرف الفريد للمستلم</label>
                <div className="relative">
                  <input
                    type="text"
                    value={recipientIdInput}
                    onChange={(e) => setRecipientIdInput(e.target.value)}
                    placeholder="مثال: #12345 أو #1"
                    className="w-full bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl p-3.5 text-center font-sans tracking-widest text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#00236f] text-white font-bold p-3.5 rounded-xl text-xs hover:bg-[#001c59] transition shadow-md active:scale-[0.98] flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>تأكيد المستلم</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Contact suggestions layout */}
            <div className="space-y-2 pt-4 border-t border-gray-100">
              <h4 className="text-[11px] text-gray-400 font-bold">اتصالات مفضلة سريعة</h4>
              <div className="grid grid-cols-2 gap-2">
                {suggestedContacts.slice(0, 4).map(contact => (
                  <button
                    key={contact.id}
                    onClick={() => handleSelectSuggested(contact)}
                    className="flex items-center gap-2.5 p-2 bg-slate-50 border border-slate-100 rounded-xl hover:border-[#00236f] hover:bg-[#eff4ff] text-right text-xs transition cursor-pointer"
                  >
                    <img 
                      src={contact.avatar} 
                      alt={contact.name} 
                      className="w-8 h-8 rounded-full border border-gray-100 object-cover shrink-0" 
                    />
                    <div className="overflow-hidden shrink">
                      <p className="font-bold text-gray-800 truncate">{contact.name}</p>
                      <p className="text-[10px] text-gray-400 font-sans">{contact.id}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Identity Verification */}
        {step === 2 && targetRecipient && (
          <div className="step-transition space-y-6">
            <div className="space-y-1 text-center">
              <h2 className="text-lg font-bold text-[#0b1c30]">التحقق من الهوية المصرفية</h2>
              <p className="text-xs text-gray-400 font-medium">الرجاء التحقق من صحة الاسم الكامل للمستقر قبل كتابة المبلغ.</p>
            </div>

            {/* Recipient Details display card */}
            <div className="bg-[#f8f9ff] rounded-2xl p-5 border border-[#c5c5d3]/50 flex flex-col items-center justify-center text-center space-y-3">
              <div className="relative">
                <img 
                  src={targetRecipient.avatar} 
                  alt={targetRecipient.name} 
                  className="w-16 h-16 rounded-full border-2 border-[#00236f] object-cover shadow-md"
                />
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-full border-2 border-white">
                  <UserCheck className="w-3.5 h-3.5 fill-current" />
                </div>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-[#00236f]">{targetRecipient.name}</h3>
                <p className="text-xs font-semibold text-gray-400 font-sans mt-0.5">{targetRecipient.email}</p>
              </div>

              {/* Status block info */}
              <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full font-sans">
                الحساب معتمد ومفعل للتحويل الفوري
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleProceedToAmount}
                className="w-full bg-[#00236f] text-white font-bold p-3.5 rounded-xl text-xs hover:bg-[#001c59] transition shadow-md active:scale-[0.98] cursor-pointer"
              >
                المتابعة وإدخال المبلغ
              </button>
              
              <button
                onClick={() => handleGoBack(1)}
                className="w-full bg-slate-50 text-[#00236f] font-bold py-3 border border-[#c5c5d3]/60 rounded-xl text-xs hover:bg-slate-100 transition active:scale-[0.98] cursor-pointer"
              >
                تحديث المعرّف / رجوع
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Enter Amount */}
        {step === 3 && targetRecipient && (
          <div className="step-transition space-y-5">
            <h2 className="text-lg font-bold text-[#pb1c30] text-center">أدخل المبلغ المطلوب</h2>

            <form onSubmit={handleProcessTransfer} className="space-y-5">
              
              <div className="flex flex-col items-center gap-1.5 py-4 my-2 border-b-2 border-[#00236f]/10 max-w-[280px] mx-auto focus-within:border-[#00236f] transition-all">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={transferAmountString}
                    onChange={(e) => setTransferAmountString(e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                    className="w-full text-center text-3xl font-extrabold text-[#00236f] bg-transparent outline-none font-sans"
                    min="1"
                    autoFocus
                    required
                  />
                  <span className="text-lg font-extrabold text-[#00236f] font-sans shrink-0">{currentUser.currency}</span>
                </div>
              </div>

              {/* Mandatory transfer fee layout */}
              <div className="bg-[#f8f9ff] py-2.5 px-4 rounded-xl flex justify-between items-center text-xs">
                <span className="text-gray-500 font-medium">رسوم التحويل الإلزامية لمصرف Reber:</span>
                <span className="text-red-600 font-bold font-sans">+{MANDATORY_FEE.toFixed(2)} {currentUser.currency}</span>
              </div>

              {/* Total required computed pill */}
              {transferAmountString && !isNaN(parseFloat(transferAmountString)) && (
                <div className="text-center text-xs text-[#0b1c30]/80">
                  سعر الخصم الإجمالي: <span className="font-bold underline text-[#00236f] font-sans">{(parseFloat(transferAmountString) + MANDATORY_FEE).toLocaleString()} {currentUser.currency}</span>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-3">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 text-white font-bold p-3.5 rounded-xl text-xs hover:bg-emerald-700 transition shadow-lg active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4 rotate-180" />
                  <span>تأكيد وإتمام التحويل الفوري</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => handleGoBack(2)}
                  className="w-full py-2.5 text-gray-400 hover:text-gray-600 transition text-xs font-semibold"
                >
                  إلغاء والعودة لبيانات المستلم
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 4: Transfer Success View */}
        {step === 4 && (
          <div className="step-transition flex flex-col items-center justify-center text-center py-6 space-y-6">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center animate-bounce shadow-md">
              <Check className="w-10 h-10 stroke-[3]" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-black text-emerald-700">تم التحويل بنجاح!</h2>
              <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed font-medium">
                تم تحويل مبلغ <span className="font-extrabold text-[#00236f] font-sans">{successAmount.toLocaleString()} {currentUser.currency}</span> بنجاح إلى المستلم <span className="font-bold text-[#00236f]">{successRecipientName}</span>.
              </p>
              <p className="text-[11px] text-gray-400 font-sans leading-tight">
                تم خصم {MANDATORY_FEE.toFixed(2)} {currentUser.currency} كرسوم تشغيل إجبارية لبوابة Reber المصرفية.
              </p>
            </div>

            <button
              onClick={resetFlow}
              className="w-full max-w-xs bg-slate-100 hover:bg-slate-200 text-[#00236f] font-bold py-3.5 rounded-xl text-xs transition active:scale-[0.98]"
            >
              العودة للرئيسية ومتابعة الرصيد
            </button>
          </div>
        )}
      </div>

      {/* Safety tip sidebar */}
      <section className="bg-amber-50 border border-amber-200/50 rounded-2xl p-4 flex items-start gap-3">
        <Shield className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <h4 className="text-xs font-bold text-amber-800">حماية فائقة من الاحتيال</h4>
          <p className="text-[11px] text-amber-700 leading-relaxed leading-tight">نحن لا نطلب منك رمز الأمان أو كلمة المرور أبداً. لضمان أمان أموالك، تحقق دائماً من جهة الاتصال والاسم الذي تظهر به شاشة التحقق الرسمية.</p>
        </div>
      </section>
    </div>
  );
}
