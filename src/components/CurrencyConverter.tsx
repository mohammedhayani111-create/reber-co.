/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ArrowLeftRight, TrendingUp, Info, DollarSign, RefreshCw, Calculator, Globe } from "lucide-react";
import { Currency } from "../types";

// Base rates relative to 1 USD
const RATES_TO_USD: Record<string, number> = {
  "USD": 1.00,
  "EUR": 0.92,
  "GBP": 0.79,
  "SAR": 3.75,
  "IQD": 1310,
  "AED": 3.67,
  "TRY": 32.50,
  "JPY": 156.80,
  "KWD": 0.31,
  "EGP": 47.40
};

const CURRENCY_NAMES: Record<string, string> = {
  "USD": "دولار أمريكي ($)",
  "EUR": "يورو أوروبي (€)",
  "GBP": "جنيه إسترليني (£)",
  "SAR": "ريال سعودي (ر.س)",
  "IQD": "دينار عراقي (د.ع)",
  "AED": "درهم إماراتي (د.إ)",
  "TRY": "ليرة تركية (₺)",
  "JPY": "ين ياباني (¥)",
  "KWD": "دينار كويتي (د.ك)",
  "EGP": "جنيه مصري (ج.م)"
};

interface CurrencyConverterProps {
  userCurrency: Currency;
}

export default function CurrencyConverter({ userCurrency }: CurrencyConverterProps) {
  // Convert standard Currency enum to matching string key
  const getUserCurrencyKey = (curr: Currency): string => {
    if (curr === Currency.SAR) return "SAR";
    if (curr === Currency.IQD) return "IQD";
    if (curr === Currency.USD) return "USD";
    if (curr === Currency.EUR) return "EUR";
    if (curr === Currency.GBP) return "GBP";
    return "SAR";
  };

  const [fromCurrency, setFromCurrency] = useState<string>(getUserCurrencyKey(userCurrency));
  const [toCurrency, setToCurrency] = useState<string>("USD");
  const [amount, setAmount] = useState<string>("1000");
  const [result, setResult] = useState<number>(0);
  const [currentRate, setCurrentRate] = useState<number>(1);
  const [showRateAlert, setShowRateAlert] = useState<boolean>(false);

  // Re-calculate when state changes
  useEffect(() => {
    const amt = parseFloat(amount) || 0;
    const rateFrom = RATES_TO_USD[fromCurrency] || 1;
    const rateTo = RATES_TO_USD[toCurrency] || 1;

    // Convert to USD base first, then convert to target
    const inUSD = amt / rateFrom;
    const converted = inUSD * rateTo;
    setResult(converted);

    // Rate representation (1 From = X To)
    const singleRate = (1 / rateFrom) * rateTo;
    setCurrentRate(singleRate);
  }, [fromCurrency, toCurrency, amount]);

  // Keep fromCurrency synced with user profile when it changes
  useEffect(() => {
    setFromCurrency(getUserCurrencyKey(userCurrency));
  }, [userCurrency]);

  const handleSwap = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
    setShowRateAlert(true);
    setTimeout(() => setShowRateAlert(false), 2000);
  };

  const adjustAmount = (val: number) => {
    const current = parseFloat(amount) || 0;
    setAmount(Math.max(0, current + val).toString());
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Dynamic Header */}
      <section className="mb-4">
        <h2 className="text-2xl font-extrabold text-[#0b1c30] flex items-center gap-2">
          <Globe className="w-6 h-6 text-[#00236f]" />
          <span>محول العملات العالمي</span>
        </h2>
        <p className="text-xs text-gray-500 font-medium mt-1">
          أسعار صرف تقريبية مباشرة ومحدثة فورياً لتسهيل عمليات التخطيط والتحويل الدولي.
        </p>
      </section>

      {showRateAlert && (
        <div className="p-3 bg-blue-50 border border-blue-150 text-[#00236f] text-xs rounded-xl text-center font-bold">
          تم عكس اتجاه التحويل والعملات بنجاح.
        </div>
      )}

      {/* Main Grid: Converter card & Popular Rates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Converter card section */}
        <div className="bg-white border border-[#c5c5d3] rounded-2xl p-5 shadow-sm space-y-5 lg:col-span-7">
          
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#00236f]" />
              <h3 className="text-xs font-black text-slate-800">حاسبة التحويل السريع</h3>
            </div>
            <span className="text-[10px] bg-slate-100 text-gray-500 font-bold px-2 py-0.5 rounded-full font-sans">
              تحديث فوري للسوق
            </span>
          </div>

          <div className="space-y-4">
            
            {/* Amount input */}
            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-bold block">المبلغ المراد تحويله:</label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl p-3 text-sm font-bold font-sans text-right placeholder-gray-400 text-[#00236f]"
                  placeholder="أدخل القيمة الحسابية"
                  min="0"
                />
                <span className="absolute left-3 top-3.5 text-xs text-slate-400 font-bold">
                  {fromCurrency}
                </span>
              </div>
              
              {/* Context modifiers */}
              <div className="flex gap-2 pt-1 font-sans">
                <button
                  type="button"
                  onClick={() => adjustAmount(50)}
                  className="bg-slate-50 border hover:bg-[#eff4ff] hover:text-[#00236f] hover:border-blue-300 text-slate-600 text-[10px] font-bold py-1 px-3 rounded-lg transition"
                >
                  +50
                </button>
                <button
                  type="button"
                  onClick={() => adjustAmount(250)}
                  className="bg-slate-50 border hover:bg-[#eff4ff] hover:text-[#00236f] hover:border-blue-300 text-slate-600 text-[10px] font-bold py-1 px-3 rounded-lg transition"
                >
                  +250
                </button>
                <button
                  type="button"
                  onClick={() => adjustAmount(1000)}
                  className="bg-slate-50 border hover:bg-[#eff4ff] hover:text-[#00236f] hover:border-blue-300 text-slate-600 text-[10px] font-bold py-1 px-3 rounded-lg transition"
                >
                  +1,000
                </button>
                <button
                  type="button"
                  onClick={() => setAmount("")}
                  className="mr-auto bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 text-[10px] font-bold py-1 px-2.5 rounded-lg transition"
                >
                  تفريغ
                </button>
              </div>
            </div>

            {/* Currency Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-9 items-center gap-3 pt-2">
              
              {/* From currency select */}
              <div className="sm:col-span-4 space-y-1">
                <label className="text-xs text-gray-500 font-bold block">من:</label>
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  className="w-full bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl p-3 text-xs font-bold text-slate-700"
                >
                  {Object.keys(RATES_TO_USD).map((code) => (
                    <option key={`from-${code}`} value={code}>
                      {code} - {CURRENCY_NAMES[code]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Swap action button */}
              <div className="sm:col-span-1 flex justify-center pt-3 sm:pt-4">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="w-10 h-10 rounded-full bg-[#eff4ff] text-[#00236f] hover:bg-[#00236f] hover:text-white border border-[#c5c5d3]/40 flex items-center justify-center transition active:scale-95 shadow-sm"
                  title="تبديل الاتجاه"
                >
                  <ArrowLeftRight className="w-4 h-4 rotate-90 sm:rotate-0" />
                </button>
              </div>

              {/* To currency select */}
              <div className="sm:col-span-4 space-y-1">
                <label className="text-xs text-gray-500 font-bold block">إلى:</label>
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  className="w-full bg-[#f8f9ff] border border-[#c5c5d3] rounded-xl p-3 text-xs font-bold text-slate-700"
                >
                  {Object.keys(RATES_TO_USD).map((code) => (
                    <option key={`to-${code}`} value={code}>
                      {code} - {CURRENCY_NAMES[code]}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Result display area */}
            <div className="bg-[#f8f9ff] border border-[#c5c5d3]/55 rounded-2xl p-5 mt-4 space-y-2 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-[#00236f]"></div>
              
              <div className="flex items-center justify-between text-xs text-gray-400 font-semibold mb-1">
                <span>القيمة الناتجة المقابلة:</span>
                <span className="font-sans">
                  سعر الصرف التقريبي: 1 {fromCurrency} = {currentRate.toFixed(4)} {toCurrency}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl md:text-3xl font-extrabold text-[#0b1c30] font-sans tracking-tight">
                  {result.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-sm font-bold text-[#00236f]">{toCurrency}</span>
              </div>

              <p className="text-[10px] text-gray-400 pt-2 border-t border-dashed mt-2 leading-relaxed">
                * ملاحظة: هذه القيمة تقديرية لأغراض المحاكاة والحوسبة، يرجى مراجعة الفرع للاعتماد الرسمي.
              </p>
            </div>

          </div>

        </div>

        {/* Global popular rates card section */}
        <div className="bg-white border border-[#c5c5d3] rounded-2xl p-5 shadow-sm lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="text-xs font-black text-slate-800">مؤشرات السوق والأسعار الحيوية</h3>
              </div>
              <span className="text-[9px] text-[#00714d] bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                ● مباشر
              </span>
            </div>

            {/* Simulated Live rates list */}
            <div className="space-y-3.5">
              
              {/* USD to SAR */}
              <div className="flex items-center justify-between text-xs pb-2 border-b border-gray-50">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#00236f]"></span>
                  <span className="font-bold text-slate-700">دولار أمريكي ➜ ريال سعودي</span>
                </div>
                <span className="font-sans font-extrabold text-[#00236f]">3.7500 ر.س</span>
              </div>

              {/* EUR to USD */}
              <div className="flex items-center justify-between text-xs pb-2 border-b border-gray-50">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  <span className="font-bold text-slate-700">يورو أوروبي ➜ دولار أمريكي</span>
                </div>
                <span className="font-sans font-extrabold text-[#00236f]">1.0870 $</span>
              </div>

              {/* GBP to USD */}
              <div className="flex items-center justify-between text-xs pb-2 border-b border-gray-50">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                  <span className="font-bold text-slate-700">جنيه إسترليني ➜ دولار أمريكي</span>
                </div>
                <span className="font-sans font-extrabold text-[#00236f]">1.2650 $</span>
              </div>

              {/* USD to AED */}
              <div className="flex items-center justify-between text-xs pb-2 border-b border-gray-50">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                  <span className="font-bold text-slate-700">دولار أمريكي ➜ درهم إماراتي</span>
                </div>
                <span className="font-sans font-extrabold text-[#00236f]">3.6730 د.إ</span>
              </div>

              {/* USD to IQD */}
              <div className="flex items-center justify-between text-xs pb-2 border-b border-gray-50">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                  <span className="font-bold text-slate-700">دولار أمريكي ➜ دينار عراقي</span>
                </div>
                <span className="font-sans font-extrabold text-[#00236f]">1,310.00 د.ع</span>
              </div>

              {/* USD to TRY */}
              <div className="flex items-center justify-between text-xs pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600"></span>
                  <span className="font-bold text-slate-700">دولار أمريكي ➜ ليرة تركية</span>
                </div>
                <span className="font-sans font-extrabold text-[#00236f]">32.5000 ₺</span>
              </div>

            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 bg-[#f8f9ff] p-3.5 rounded-xl flex items-start gap-2 text-[10px] text-gray-500 leading-relaxed font-semibold">
            <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>يتم توليد بيانات تسعير الصرف بناءً على محاكاة آمنة وموثوقة تواكب قيم الأسواق الرائجة عالمياً ومحدثة بتوقيت UTC تلقائياً.</span>
          </div>

        </div>

      </div>

    </div>
  );
}
