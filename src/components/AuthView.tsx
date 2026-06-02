/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Currency } from "../types";
import { Shield, Mail, Lock, Eye, EyeOff, UserPlus, LogIn, ChevronLeft, Calendar, Phone } from "lucide-react";

interface AuthViewProps {
  onLoginSuccess: (user: User) => void;
  users: User[];
  onRegisterUser: (newUser: User) => void;
}

export default function AuthView({ onLoginSuccess, users, onRegisterUser }: AuthViewProps) {
  const [isSignUp, setIsSignUp] = useState<boolean>(users.length === 0);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [dob, setDob] = useState<string>("");
  const [agreeTerms, setAgreeTerms] = useState<boolean>(false);
  const [remember, setRemember] = useState<boolean>(true);
  
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Handler for login submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage("الرجاء إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    setTimeout(() => {
      // Find user by email
      const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (matchedUser) {
        if (matchedUser.isBlocked) {
          setErrorMessage("عذراً، هذا الحساب محظور حالياً من قبل الإدارة.");
          setLoading(false);
          return;
        }
        // Compare password with the database
        if (matchedUser.password && matchedUser.password !== password) {
          setErrorMessage("كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.");
          setLoading(false);
          return;
        }
        onLoginSuccess(matchedUser);
      } else {
        // Since there is no background server, register on the fly for any new email
        const nextId = `#${users.length + 1}`;
        const generatedUser: User = {
          id: nextId,
          registrationNo: users.length + 1,
          name: email.split("@")[0] || "مستخدم جديد",
          email: email,
          phone: "050" + Math.floor(1000000 + Math.random() * 9000000),
          password: password, // Save typed password for on-the-fly registration
          balance: nextId === "#1" ? 999999.00 : 0.00, // Give first user (admin) rich default demo balance, and 0 for others
          currency: Currency.SAR,
          avatar: "https://lh3.googleusercontent.com/aida/AP1WRLuS4Wikf2kAQjM44zQ9xsFb_EjhtECJ1PRh0GxVa0uUD_NRa-4C3KnnGAbXONbr5i_UpcBbcni_4UdHENJ1V_n27Tt8srJ6oMK_BnLYX3OKMjccAQxSPvgvorsiglhJoZoaOzJAKMjv3uJjKcZdjAXK5xcblKMlS8QeaSHXMcgicMA99lp1HJEU-Wp0G7j2P6f0eR9fJoBw-GRMgbZ8P0YOJj9YS8oC3XXpZUU_5p0VEHzxnByZql3x_A"
        };
        onRegisterUser(generatedUser);
        onLoginSuccess(generatedUser);
      }
      setLoading(false);
    }, 1200);
  };

  // Handler for registration submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !email || !password) {
      setErrorMessage("الرجاء تعبئة الحقول الأساسية المطلوبة.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("كلمتا المرور غير متطابقتين.");
      return;
    }
    if (!agreeTerms) {
      setErrorMessage("الرجاء الموافقة على الشروط والأحكام للمتابعة.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    setTimeout(() => {
      const nextId = `#${users.length + 1}`;
      const newUser: User = {
        id: nextId,
        registrationNo: users.length + 1,
        name: fullName,
        email: email,
        phone: phone,
        password: password, // Save the registered password
        balance: nextId === "#1" ? 999999.00 : 0.00, // Rich default balance for admin #1, zero balance for others
        currency: Currency.SAR,
        avatar: Math.random() > 0.5 
          ? "https://lh3.googleusercontent.com/aida/AP1WRLua3dmh240ZzpVVrEWsDAcI5BqaTjFFKUyGvRFQZ2Y1gylQiP_myIYC2ktD36pgY9-Q7roi8KCjRPX_djQEYdDoRkmA-mxbgHtb_k-8V31rrIS2hrOSp9ajriRh4QRjMpAhzMTgAxShNTmCRsVBqFEajb187UJOI0mmSBvOo9Qlb9MyWb87-sefYVRAFknBu7m7rEFMDtDl9A8KJwFlJnjcQzD90mcypEChNz6VqVjCYEAwval5P31gQA"
          : "https://lh3.googleusercontent.com/aida/AP1WRLuS4Wikf2kAQjM44zQ9xsFb_EjhtECJ1PRh0GxVa0uUD_NRa-4C3KnnGAbXONbr5i_UpcBbcni_4UdHENJ1V_n27Tt8srJ6oMK_BnLYX3OKMjccAQxSPvgvorsiglhJoZoaOzJAKMjv3uJjKcZdjAXK5xcblKMlS8QeaSHXMcgicMA99lp1HJEU-Wp0G7j2P6f0eR9fJoBw-GRMgbZ8P0YOJj9YS8oC3XXpZUU_5p0VEHzxnByZql3x_A",
      };

      onRegisterUser(newUser);
      onLoginSuccess(newUser);
      setLoading(false);
    }, 1500);
  };

  // Quick prefill helper as requested or for easy testing
  const prefillAsUser = () => {
    // Registers second user (regular client) if admin registered first
    setEmail("client@horizon.com");
    setPassword("123456");
  };

  const prefillAsAdmin = () => {
    // Registers first user (who becomes absolute admin)
    setEmail("admin@horizon.com");
    setPassword("admin123");
  };

  return (
    <div className="w-full min-h-screen py-12 flex flex-col items-center justify-center relative px-4 overflow-hidden" dir="rtl">
      {/* Decorative Gradients */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-100 rounded-full blur-[120px] opacity-70 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-emerald-50 rounded-full blur-[100px] opacity-50 pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        
        {/* Upper Brand Badge */}
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="flex items-center gap-1.5 mb-2 select-none">
            <span className="text-3xl font-extrabold tracking-tight text-[#00236f]">reber</span>
            <span className="text-[#00236f] text-2xl font-semibold">←</span>
          </div>
          
          <h1 className="font-sans text-xl font-bold text-[#00236f] text-center">
            {isSignUp ? "Horizon Bank" : "مرحباً بك في الخدمات المصرفية الذكية"}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {isSignUp ? "ابدأ رحلتك المالية الآمنة معنا اليوم" : "تسجيل مستقل آمن مشفر تماماً"}
          </p>
        </div>

        {/* Card Frame */}
        <div className="bg-white border border-[#c5c5d3] rounded-2xl shadow-xl p-6 md:p-8 transition-all duration-300">
          
          {/* Security Header Badge */}
          <div className="flex items-center justify-center gap-2 bg-[#eff4ff] py-2 px-4 rounded-xl mb-6 border border-[#c5c5d3]/30">
            <Shield className="w-4 h-4 text-[#00236f]" />
            <span className="text-xs font-semibold text-[#00236f]">تسجيل دخول آمن مشفر (AES-256)</span>
          </div>

          {errorMessage && (
            <div className="p-3 mb-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl text-center font-medium">
              {errorMessage}
            </div>
          )}

          {/* Standard Sign In Form */}
          {!isSignUp ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              
              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 block px-1" htmlFor="login-email">
                  البريد الإلكتروني
                </label>
                <div className="relative group">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757682] group-focus-within:text-[#00236f] transition-colors">
                    <Mail className="w-5 h-5 stroke-[1.8]" />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-12 pr-11 pl-4 bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl font-sans text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 transition-all outline-none"
                    placeholder="name@example.com"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className="text-xs font-bold text-gray-500" htmlFor="login-pass">
                    كلمة المرور
                  </label>
                  <a href="#reset" className="text-xs font-bold text-[#00236f] hover:underline" onClick={(e) => { e.preventDefault(); alert("يمكنك إدخال أي كلمة مرور لتجربة التطبيق الآن!"); }}>
                    نسيت كلمة المرور؟
                  </a>
                </div>
                <div className="relative group">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757682] group-focus-within:text-[#00236f] transition-colors">
                    <Lock className="w-5 h-5 stroke-[1.8]" />
                  </span>
                  <input
                    id="login-pass"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-12 pr-11 pl-12 bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl font-sans text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 transition-all outline-none"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Biometrics Checkbox */}
              <div className="flex items-center gap-2 px-1 pt-1">
                <input
                  id="remember-checkbox"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-[#c5c5d3] text-[#00236f] focus:ring-[#00236f]"
                />
                <label htmlFor="remember-checkbox" className="text-xs text-gray-500 select-none cursor-pointer">
                  تذكرني على هذا الجهاز لاحقاً
                </label>
              </div>

              {/* Submission Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-[#00236f] text-white font-semibold rounded-xl flex items-center justify-center gap-2 inner-glow shadow-md hover:bg-[#001c59] active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>جاري التحقق والمصادقة...</span>
                  </>
                ) : (
                  <>
                    <span>تسجيل الدخول</span>
                    <LogIn className="w-4 h-4 rotate-180" />
                  </>
                )}
              </button>
            </form>
          ) : (
            // SIGN UP FORM
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block px-1" htmlFor="reg-name">
                  الاسم الكامل
                </label>
                <div className="relative group">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757682] group-focus-within:text-[#00236f] transition-colors">
                    <UserPlus className="w-5 h-5 stroke-[1.8]" />
                  </span>
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-12 pr-11 pl-4 bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl font-sans text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 transition-all outline-none"
                    placeholder="أدخل اسمك كما في الهوية"
                    required
                  />
                </div>
              </div>

              {/* Mobile phone */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block px-1" htmlFor="reg-phone">
                  رقم الجوال
                </label>
                <div className="relative group">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757682] group-focus-within:text-[#00236f] transition-colors">
                    <Phone className="w-5 h-5 stroke-[1.8]" />
                  </span>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-12 pr-11 pl-4 bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl font-sans text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 transition-all outline-none text-right"
                    placeholder="05XXXXXXXX"
                    required
                  />
                </div>
              </div>

              {/* DOB */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block px-1" htmlFor="reg-dob">
                  تاريخ الميلاد
                </label>
                <div className="relative group">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757682] group-focus-within:text-[#00236f] transition-colors">
                    <Calendar className="w-5 h-5 stroke-[1.8]" />
                  </span>
                  <input
                    id="reg-dob"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full h-12 pr-11 pl-4 bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl font-sans text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 transition-all outline-none text-right"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block px-1" htmlFor="reg-email">
                  البريد الإلكتروني
                </label>
                <div className="relative group">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757682] group-focus-within:text-[#00236f] transition-colors">
                    <Mail className="w-5 h-5 stroke-[1.8]" />
                  </span>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-12 pr-11 pl-4 bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl font-sans text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 transition-all outline-none"
                    placeholder="name@example.com"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block px-1" htmlFor="reg-pass">
                  كلمة المرور
                </label>
                <div className="relative group">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757682] group-focus-within:text-[#00236f] transition-colors">
                    <Lock className="w-5 h-5 stroke-[1.8]" />
                  </span>
                  <input
                    id="reg-pass"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-12 pr-11 pl-12 bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl font-sans text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 transition-all outline-none"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block px-1" htmlFor="reg-confirm">
                  تأكيد كلمة المرور
                </label>
                <div className="relative group">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757682] group-focus-within:text-[#00236f] transition-colors">
                    <Lock className="w-5 h-5 stroke-[1.8]" />
                  </span>
                  <input
                    id="reg-confirm"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-12 pr-11 pl-12 bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl font-sans text-sm focus:border-[#00236f] focus:ring-2 focus:ring-[#00236f]/10 transition-all outline-none"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Terms Agreement Checkbox */}
              <div className="flex items-start gap-2.5 px-1 py-1">
                <input
                  id="terms-checkbox"
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[#c5c5d3] text-[#00236f] focus:ring-[#00236f]"
                  required
                />
                <label htmlFor="terms-checkbox" className="text-[11px] text-gray-500 select-none cursor-pointer leading-tight">
                  أوافق على{" "}
                  <a href="#terms" className="font-bold text-[#00236f] underline" onClick={(e) => { e.preventDefault(); alert("اتفاقية الترخيص المصرفي: أنت تقر بأن كل العملات والتحويلات تحاكي بيئة اختبارية مصحوبة بذكاء آمن."); }}>الشروط والأحكام</a>
                  {" "}وسياسة الخصوصية الخاصة بـ <span className="font-bold">Horizon Bank</span>.
                </label>
              </div>

              {/* Submission Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-[#00236f] text-white font-semibold rounded-xl flex items-center justify-center gap-2 inner-glow shadow-md hover:bg-[#001c59] active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>جاري تهيئة محفظتك المالية وبطاقة ريبر...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    <span>إنشاء حساب</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Divider and social buttons */}
          <div className="mt-6 pt-5 border-t border-[#c5c5d3] flex flex-col items-center gap-4">
            
            <p className="text-xs text-gray-500 font-medium">
              {!isSignUp ? (
                <>
                  ليس لديك حساب؟
                  <button 
                    onClick={() => { setIsSignUp(true); setErrorMessage(""); }}
                    className="text-[#00236f] font-bold hover:underline mr-1"
                  >
                    افتح حساب الآن
                  </button>
                </>
              ) : (
                <>
                  لديك حساب بالفعل؟
                  <button 
                    onClick={() => { setIsSignUp(false); setErrorMessage(""); }}
                    className="text-[#00236f] font-bold hover:underline mr-1"
                  >
                    تسجيل الدخول
                  </button>
                </>
              )}
            </p>

            {/* Social Logins */}
            {!isSignUp && (
              <div className="grid grid-cols-2 gap-3.5 w-full">
                <button
                  type="button"
                  onClick={() => {
                    const emailKey = "google-user@horizon.com";
                    const existing = users.find(u => u.email === emailKey);
                    if (existing) {
                      onLoginSuccess(existing);
                    } else {
                      const nextId = `#${users.length + 1}`;
                      const newUser: User = {
                        id: nextId,
                        registrationNo: users.length + 1,
                        name: "عميل جوجل الرقمي",
                        email: emailKey,
                        phone: "050" + Math.floor(1000000 + Math.random() * 9000000),
                        password: "oauth",
                        balance: nextId === "#1" ? 999999.00 : 0.00,
                        currency: Currency.SAR,
                        avatar: "https://lh3.googleusercontent.com/aida/AP1WRLtDHxUp7ZT4-LHK00o3D3-GRFirY2nyimDPcfOtmeMnLdF6Nbo1Zn6nCcYnBdW3rKwspa9-_AMzYE2UhpAv8xMw-c8QB4hI0DwjtpPAAwVE7DQasixXcQuuV3yj8plg4VaylCYwBGqfEcdRq8ORtTcLKYMmmBzDRr-FyMdNmHIL8EzXfyPsigTu6LHU_ay9mj2lWqaBpGrnb6SHlh9Dp8DRmThUdLBmFfC4i4AysZJ_M3dddGJErt0k"
                      };
                      onRegisterUser(newUser);
                      onLoginSuccess(newUser);
                    }
                  }}
                  className="flex items-center justify-center gap-2 h-11 border border-[#c5c5d3] rounded-xl text-xs font-semibold hover:bg-[#eff4ff] transition-all cursor-pointer active:scale-95"
                >
                  <img
                    alt="Google"
                    className="w-4 h-4"
                    src="https://lh3.googleusercontent.com/aida/AP1WRLtDHxUp7ZT4-LHK00o3D3-GRFirY2nyimDPcfOtmeMnLdF6Nbo1Zn6nCcYnBdW3rKwspa9-_AMzYE2UhpAv8xMw-c8QB4hI0DwjtpPAAwVE7DQasixXcQuuV3yj8plg4VaylCYwBGqfEcdRq8ORtTcLKYMmmBzDRr-FyMdNmHIL8EzXfyPsigTu6LHU_ay9mj2lWqaBpGrnb6SHlh9Dp8DRmThUdLBmFfC4i4AysZJ_M3dddGJErt0k"
                  />
                  <span>جوجل</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    const emailKey = "apple-user@horizon.com";
                    const existing = users.find(u => u.email === emailKey);
                    if (existing) {
                      onLoginSuccess(existing);
                    } else {
                      const nextId = `#${users.length + 1}`;
                      const newUser: User = {
                        id: nextId,
                        registrationNo: users.length + 1,
                        name: "عميل آبل الرقمي",
                        email: emailKey,
                        phone: "050" + Math.floor(1000000 + Math.random() * 9000000),
                        password: "oauth",
                        balance: nextId === "#1" ? 999999.00 : 0.00,
                        currency: Currency.SAR,
                        avatar: "https://lh3.googleusercontent.com/aida/AP1WRLua3dmh240ZzpVVrEWsDAcI5BqaTjFFKUyGvRFQZ2Y1gylQiP_myIYC2ktD36pgY9-Q7roi8KCjRPX_djQEYdDoRkmA-mxbgHtb_k-8V31rrIS2hrOSp9ajriRh4QRjMpAhzMTgAxShNTmCRsVBqFEajb187UJOI0mmSBvOo9Qlb9MyWb87-sefYVRAFknBu7m7rEFMDtDl9A8KJwFlJnjcQzD90mcypEChNz6VqVjCYEAwval5P31gQA"
                      };
                      onRegisterUser(newUser);
                      onLoginSuccess(newUser);
                    }
                  }}
                  className="flex items-center justify-center gap-2 h-11 border border-[#c5c5d3] rounded-xl text-xs font-semibold hover:bg-[#eff4ff] transition-all cursor-pointer active:scale-95"
                >
                  <span className="text-sm font-semibold"></span>
                  <span>آبل</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Trust Footer */}
        <footer className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-1 text-gray-400 text-xs">
            <Shield className="w-3.5 h-3.5" />
            <span>تشفير AES-256</span>
          </div>
          <div className="flex items-center gap-1 text-gray-400 text-xs font-sans">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>بوابة مرخصة بالكامل</span>
          </div>
        </footer>
      </div>

      {/* Corporate metallic background card resting decoration (Only visible on large screens) */}
      <div className="hidden lg:block absolute left-12 top-1/2 -translate-y-1/2 w-[30%] pointer-events-none select-none">
        <div className="relative w-full aspect-square rounded-3xl overflow-hidden shadow-2xl border-4 border-white rotate-3">
          <img
            className="w-full h-full object-cover"
            alt="A slate-blue credit card"
            src="https://lh3.googleusercontent.com/aida/AP1WRLucQz2rSdATAXpnxm92mOqUpBAjnGfG0VwYWXBJt7dxgcp5QNBRk2BffFlnufqp8bzPTSEML03tn3hp7IzG0ws6EKWBcPuTEKh8pMBe13AK-GYVmwo2eEEQw4TPS6K4fXKJd70fLpCNynpbOyyoRksVw6NAVqTPBYWCWQiblGhDfOlXO2JV7j-qQjX9EPYpOnBpKnx_gOLLESb_oNuN4tPYj6Zs4FFRsC50lm9nWaGnpFQKTrh-QXntkw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#00236f]/60 to-transparent"></div>
        </div>
      </div>
    </div>
  );
}
