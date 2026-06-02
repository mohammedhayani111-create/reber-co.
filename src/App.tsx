/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Transaction, Currency, Notification, ViewType } from "./types";
import { INITIAL_USERS, INITIAL_TRANSACTIONS, INITIAL_NOTIFICATIONS } from "./data";
import AuthView from "./components/AuthView";
import DashboardView from "./components/DashboardView";
import TransferView from "./components/TransferView";
import AdminView from "./components/AdminView";
import ProfileView from "./components/ProfileView";
import CurrencyConverter from "./components/CurrencyConverter";
import { Home, ArrowLeftRight, Clock, User as UserIcon, Shield, Bell, HelpCircle, LogOut, Globe } from "lucide-react";

export default function App() {
  // Global Database state
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  
  // Auth state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // UI preferences
  const [activeTab, setActiveTab] = useState<ViewType>("home");
  const [isBalanceHidden, setIsBalanceHidden] = useState<boolean>(false);
  const [isNotifPanelOpen, setIsNotifPanelOpen] = useState<boolean>(false);

  // Sync current user's details if modified in the global users database
  useEffect(() => {
    if (currentUser) {
      const refreshedUser = users.find(u => u.id === currentUser.id);
      if (refreshedUser) {
        // If they get blocked while being logged in, force logout right away!
        if (refreshedUser.isBlocked) {
          handleLogout();
          alert("تنبيه: تم إيقاف وحظر هذا الحساب من قِبل المشرف العام.");
        } else {
          setCurrentUser(refreshedUser);
        }
      }
    }
  }, [users]);

  // Auth actions
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    // Standard default tab
    setActiveTab("home");
  };

  const handleRegisterUser = (newUser: User) => {
    setUsers(prev => [newUser, ...prev]);
    
    // Add success system notification
    const welcomeNotif: Notification = {
      id: `notif-welcome-${Date.now()}`,
      title: "أهلاً بك في خدمات هورايزون المصرفية",
      body: `عزيزنا ${newUser.name}، تم إنشاء محفظة ريبر الآمنة بالمعرّف ${newUser.id} بمبلغ 1,500.00 ر.س ترحيبي.`,
      timeStr: "الآن",
      isRead: false,
      type: "success"
    };
    setNotifications(prev => [welcomeNotif, ...prev]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab("login");
  };

  // State actions
  const handleSimulateDeposit = (amount: number) => {
    if (!currentUser) return;
    
    // Update balance
    onUpdateUserBalance(currentUser.id, currentUser.balance + amount);

    // Create deposit transaction record
    const depositTx: Transaction = {
      id: `tx-dep-${Date.now()}`,
      senderId: "atm-saudi-live",
      senderName: "الإيداع الرقمي السريع",
      recipientId: currentUser.id,
      recipientName: currentUser.name,
      amount: amount,
      currency: currentUser.currency,
      dateStr: "الآن",
      type: "deposit",
      status: "completed",
      category: "صراف آلي / إلكتروني"
    };

    setTransactions(prev => [depositTx, ...prev]);

    // Create notification
    const depNotif: Notification = {
      id: `notif-dep-${Date.now()}`,
      title: "تم استلام إيداع ناجح",
      body: `تم إيداع مبلغ +${amount.toLocaleString()} ${currentUser.currency} في حسابك مع معمل الأمان.`,
      timeStr: "نفس الدقيقة",
      isRead: false,
      type: "success"
    };
    setNotifications(prev => [depNotif, ...prev]);
  };

  const onUpdateUserBalance = (userId: string, newBalance: number) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, balance: newBalance } : u));
  };

  const onToggleBlockUser = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u));
  };

  const onUpdateTransactionStatus = (txId: string, newStatus: "completed" | "rejected") => {
    // Locate the transaction
    const targetTx = transactions.find(t => t.id === txId);
    if (!targetTx) return;

    // Change transaction status
    setTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: newStatus } : t));

    // Handle database balance updates if approved
    if (newStatus === "completed" && targetTx.status === "pending") {
      // Find recipient & sender database records
      setUsers(prev => prev.map(u => {
        if (u.id === targetTx.recipientId) {
          return { ...u, balance: u.balance + targetTx.amount };
        }
        // In case of pending reviews, sender's balance is usually already deducted on submit,
        // but if we are just transitioning existing ones, let's keep it safe.
        return u;
      }));
    }

    // Inform admin/users via notification
    const statusNotif: Notification = {
      id: `notif-status-${Date.now()}`,
      title: newStatus === "completed" ? "اعتماد عملية التحويل" : "رفض حركة مالية",
      body: `العملية بقيمة ${targetTx.amount.toLocaleString()} ${targetTx.currency} للمستلم ${targetTx.recipientName} تم ${newStatus === "completed" ? "اعتمادها والإفراج عنها" : "رفضها إدارياً"}.`,
      timeStr: "الآن",
      isRead: false,
      type: newStatus === "completed" ? "success" : "warning"
    };
    setNotifications(prev => [statusNotif, ...prev]);
  };

  // Money transfer logic
  const onExecuteTransfer = (recipientId: string, amount: number) => {
    if (!currentUser) return;

    const commissionFee = 1.00;
    const totalDeduction = amount + commissionFee;

    // 1. Deduct sender
    const updatedSenderBalance = currentUser.balance - totalDeduction;
    onUpdateUserBalance(currentUser.id, updatedSenderBalance);

    // 2. Add recipient
    const targetRecipient = users.find(u => u.id === recipientId);
    if (targetRecipient) {
      onUpdateUserBalance(recipientId, targetRecipient.balance + amount);
    }

    // 3. Create transaction record
    const newTx: Transaction = {
      id: `tx-tf-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      recipientId: recipientId,
      recipientName: targetRecipient ? targetRecipient.name : "مستلم غير معروف",
      amount: amount,
      currency: currentUser.currency,
      dateStr: "الآن",
      type: "send",
      status: "completed",
      category: "تحويل فوري"
    };

    setTransactions(prev => [newTx, ...prev]);

    // 4. Send notification
    const transferNotif: Notification = {
      id: `notif-tf-${Date.now()}`,
      title: "تم التحويل الفوري بنجاح",
      body: `تم إرسال مبلغ ${amount.toLocaleString()} ${currentUser.currency} لـ ${targetRecipient?.name || recipientId}. الرسوم: 1.00.`,
      timeStr: "الآن",
      isRead: false,
      type: "success"
    };
    setNotifications(prev => [transferNotif, ...prev]);
  };

  // Notification utilities
  const handleMarkNotifRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleMarkAllNotifsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleUpdateCurrentUserDetails = (updatedFields: Partial<User>) => {
    if (!currentUser) return;
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...updatedFields } : u));
  };

  // High contrast fast testing shortcuts to register or switch roles dynamically
  const switchRoleToAdmin = () => {
    const adminUser = users.find(u => u.id === "#1");
    if (adminUser) {
      setCurrentUser(adminUser);
      setActiveTab("admin");
    }
  };

  const switchRoleToAhmed = () => {
    const secondUser = users.find(u => u.id !== "#1");
    if (secondUser) {
      setCurrentUser(secondUser);
      setActiveTab("home");
    }
  };

  // If user is not authenticated, render login/signup page directly
  if (!currentUser) {
    return (
      <AuthView 
        onLoginSuccess={handleLoginSuccess}
        users={users}
        onRegisterUser={handleRegisterUser}
      />
    );
  }

  // Count unread notifications
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] font-sans relative pb-28 md:pb-6" dir="rtl">
      
      {/* Top Application Bar - matches exact screenshots spacing */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 h-16 bg-white border-b border-[#c5c5d3]/40 shadow-sm">
        
        {/* Brand Information and testing switcher */}
        <div className="flex items-center gap-3">
          
          {/* Avatar frame */}
          <button 
            onClick={() => setActiveTab("profile")} 
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#1e3a8a] active:scale-95 transition focus:outline-none cursor-pointer"
          >
            <img 
              alt="الحساب الشخصي" 
              className="w-full h-full object-cover"
              src={currentUser.avatar}
            />
          </button>

          <div>
            <span className="text-[11px] font-bold text-gray-400 block tracking-wider uppercase">Horizon Bank</span>
            <span className="text-[#00236f] text-base font-extrabold tracking-tight select-none">بوابة ريبر المصرفية</span>
          </div>

          {/* EVALUATION ASSISTANT QUICK SWITCH PILL */}
          {users.length > 0 && (
            <div className="hidden lg:flex items-center gap-1 bg-slate-100 border border-slate-200 py-1.5 px-3.5 rounded-full mr-6 select-none shadow-sm text-xs">
              <span className="font-bold text-gray-400 block ml-2">التبديل السريع للمستخدمين المسجلين:</span>
              {users
                .filter(u => u.id !== "#1" || currentUser.id === "#1")
                .map(u => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setCurrentUser(u);
                      setActiveTab(u.id === "#1" ? "admin" : "home");
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition cursor-pointer ${
                      currentUser.id === u.id 
                        ? "bg-[#00236f] text-white shadow" 
                        : u.id === "#1" 
                        ? "text-purple-700 hover:bg-slate-200" 
                        : "text-[#00236f] hover:bg-slate-200"
                    }`}
                  >
                    {u.name} ({u.id === "#1" ? "المشرف" : "عميل"})
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Right controls: Notifications Bell, Logout, Alert panel */}
        <div className="flex items-center gap-3.5 relative">
          
          {/* Notification bell item */}
          <button 
            onClick={() => { setIsNotifPanelOpen(!isNotifPanelOpen); }}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 transition active:scale-95 text-[#00236f] relative cursor-pointer border border-[#c5c5d3]/30"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 left-1.5 bg-red-600 text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Quick logout */}
          <button 
            onClick={handleLogout}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-200/45 hover:bg-red-100 transition active:scale-95 cursor-pointer"
            title="خروج"
          >
            <LogOut className="w-4 h-4" />
          </button>

          {/* Live dropdown panel for fast notifications inspection */}
          {isNotifPanelOpen && (
            <div className="absolute top-12 left-0 w-80 bg-white border border-[#c5c5d3] shadow-2xl rounded-2xl p-4 z-50 space-y-3">
              <div className="flex justify-between items-center border-b pb-2 border-gray-100">
                <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Bell className="w-4 h-4" />
                  <span>تنبيهات المصادقة الفورية ({unreadCount})</span>
                </h4>
                <button 
                  onClick={() => setIsNotifPanelOpen(false)}
                  className="text-[10px] bg-slate-100 p-1 rounded hover:bg-slate-200 font-bold"
                >
                  إغلاق ✕
                </button>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-[10px] text-gray-400 text-center py-4">لا توجد إشعارات جديدة.</p>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => { handleMarkNotifRead(n.id); }}
                      className={`p-2.5 rounded-xl text-xs border text-right cursor-pointer transition ${
                        n.isRead ? "bg-slate-50 opacity-60 border-slate-100" : "bg-blue-50 border-blue-200 hover:border-blue-400"
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between gap-1">
                        <span>{n.title}</span>
                        {!n.isRead && <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>}
                      </div>
                      <p className="text-[10px] mt-0.5 text-gray-500">{n.body}</p>
                    </div>
                  ))
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={() => { handleMarkAllNotifsRead(); setIsNotifPanelOpen(false); }}
                  className="w-full text-center text-[10px] font-bold text-[#00236f] hover:underline"
                >
                  تحديد الكل كقروءة
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main viewport Container */}
      <div className="pt-24 px-6 max-w-5xl mx-auto flex flex-col md:flex-row gap-6">
        
        {/* DESKTOP SIDEBAR NAVIGATION (Shown only on lg screens) */}
        <aside className="hidden md:flex flex-col bg-white border border-[#c5c5d3] rounded-2xl w-60 shadow-sm p-4 shrink-0 h-fit gap-2 sticky top-[88px]">
          <div className="pb-3 border-b border-gray-150 mb-2 px-2 select-none">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest leading-none">لوحة الخدمات</h4>
            <span className="text-[10px] text-gray-400 font-sans mt-0.5 block">Horizon Platform v1.2</span>
          </div>

          {/* Navigation Items */}
          <button 
            onClick={() => setActiveTab("home")}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-right ${
              activeTab === "home" 
                ? "bg-[#1e3a8a] text-white shadow-md shadow-blue-900/10" 
                : "text-gray-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>الرئيسية (الحساب)</span>
          </button>

          <button 
            onClick={() => setActiveTab("transfer")}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-right ${
              activeTab === "transfer" 
                ? "bg-[#1e3a8a] text-white shadow-md shadow-blue-900/10" 
                : "text-gray-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" />
            <span>تحويل الأموال</span>
          </button>

          <button 
            onClick={() => setActiveTab("converter")}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-right ${
              activeTab === "converter" 
                ? "bg-[#1e3a8a] text-white shadow-md shadow-blue-900/10" 
                : "text-gray-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span>محول العملات</span>
          </button>

          {currentUser.id === "#1" && (
            <button 
              onClick={() => setActiveTab("admin")}
              className={`w-full flex items-center gap-3 p-3.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-right ${
                activeTab === "admin" 
                  ? "bg-[#1e3a8a] text-white shadow-md shadow-purple-900/10" 
                  : "text-gray-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span> لوحة المشرف العام</span>
            </button>
          )}

          <button 
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl font-bold text-xs transition-colors cursor-pointer text-right ${
              activeTab === "profile" 
                ? "bg-[#1e3a8a] text-white shadow-md shadow-blue-900/10" 
                : "text-gray-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <UserIcon className="w-4 h-4 shrink-0" />
            <span>الملف الشخصي</span>
          </button>

          <div className="pt-4 border-t border-gray-150 mt-4 px-2">
            <span className="text-[10px] text-gray-400 block leading-relaxed font-semibold">بصمتي آمنة:</span>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-extrabold mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>تشفير AES متصل</span>
            </div>
          </div>
        </aside>

        {/* Dynamic active view body rendering */}
        <main className="flex-1 min-h-[500px]">
          
          {activeTab === "home" && (
            <DashboardView 
              currentUser={currentUser}
              transactions={transactions}
              isBalanceHidden={isBalanceHidden}
              onToggleBalance={() => setIsBalanceHidden(!isBalanceHidden)}
              onNavigateToTab={(tab: ViewType) => setActiveTab(tab)}
              onSimulateDeposit={handleSimulateDeposit}
            />
          )}

          {activeTab === "transfer" && (
            <TransferView 
              currentUser={currentUser}
              users={users}
              onExecuteTransfer={onExecuteTransfer}
              onNavigateToTab={(tab: ViewType) => setActiveTab(tab)}
            />
          )}

          {activeTab === "admin" && currentUser.id === "#1" && (
            <AdminView 
              currentUser={currentUser}
              users={users}
              transactions={transactions}
              onUpdateUserBalance={onUpdateUserBalance}
              onToggleBlockUser={onToggleBlockUser}
              onUpdateTransactionStatus={onUpdateTransactionStatus}
            />
          )}

          {activeTab === "profile" && (
            <ProfileView 
              currentUser={currentUser}
              onLogout={handleLogout}
              onUpdateCurrentUserDetails={handleUpdateCurrentUserDetails}
              notifications={notifications}
              onMarkNotificationRead={handleMarkNotifRead}
              onMarkAllNotificationsRead={handleMarkAllNotifsRead}
            />
          )}

          {activeTab === "converter" && (
            <CurrencyConverter 
              userCurrency={currentUser.currency}
            />
          )}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR (Shown only on small screens) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-3 pt-3 bg-white border-t border-[#c5c5d3]/50 rounded-t-2xl shadow-xl md:hidden">
        
        {/* Navigation Option Home */}
        <button 
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center justify-center p-1.5 rounded-full transition-all cursor-pointer ${
            activeTab === "home"
              ? "bg-[#eff4ff] text-[#00236f] px-5"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">الرئيسية</span>
        </button>

        {/* Navigation Option Transfer */}
        <button 
          onClick={() => setActiveTab("transfer")}
          className={`flex flex-col items-center justify-center p-1.5 rounded-full transition-all cursor-pointer ${
            activeTab === "transfer"
              ? "bg-[#eff4ff] text-[#00236f] px-5"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <ArrowLeftRight className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">التحويل</span>
        </button>

        {/* Navigation Option Converter */}
        <button 
          onClick={() => setActiveTab("converter")}
          className={`flex flex-col items-center justify-center p-1.5 rounded-full transition-all cursor-pointer ${
            activeTab === "converter"
              ? "bg-[#eff4ff] text-[#00236f] px-5"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <Globe className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">المحول</span>
        </button>

        {/* Navigation Option Admin */}
        {currentUser.id === "#1" && (
          <button 
            onClick={() => setActiveTab("admin")}
            className={`flex flex-col items-center justify-center p-1.5 rounded-full transition-all cursor-pointer ${
              activeTab === "admin"
                ? "bg-[#eff4ff] text-purple-700 px-5"
                : "text-gray-400 hover:text-gray-600"
            }`}
            title="المشرف"
          >
            <Shield className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">المشرف</span>
          </button>
        )}

        {/* Navigation Option Profile */}
        <button 
          onClick={() => setActiveTab("profile")}
          className={`flex flex-col items-center justify-center p-1.5 rounded-full transition-all cursor-pointer ${
            activeTab === "profile"
              ? "bg-[#eff4ff] text-[#00236f] px-5"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <UserIcon className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">الحساب</span>
        </button>
      </nav>
      
      {/* Small footer assist with clock */}
      <footer className="w-full text-center py-4 text-[10px] text-gray-300 pointer-events-none select-none select-none pb-20 md:pb-6">
        © 2026 Horizon Bank Inc. جميع الحقوق حصرية بمدرج ريبر الرقمي. نظام مشفر بالثقة والأمن المالي.
      </footer>
    </div>
  );
}

