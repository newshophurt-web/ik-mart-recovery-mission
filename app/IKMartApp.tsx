'use client';
import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard, Wallet, Building2, Smartphone, ShoppingCart, Receipt,
  Landmark, Truck, Users, UserCheck, Scale, TrendingUp, Target,
  FileSpreadsheet, ShieldCheck, Menu, X, Plus, CheckCircle2,
  AlertTriangle, Download, Lock, Trash2, RotateCcw, Award, Flame, Sparkles, Pencil
} from 'lucide-react';

const formatINR = (amount: any) => {
  const num = Number(amount) || 0;
  const isNeg = num < 0;
  const abs = Math.abs(num);
  return `${isNeg ? '-' : ''}₹${abs.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatINRCompact = (amount: any) => {
  const num = Number(amount) || 0;
  const isNeg = num < 0;
  const abs = Math.abs(num);
  let str = '';
  if (abs >= 10000000) str = `₹${(abs / 10000000).toFixed(2)} Cr`;
  else if (abs >= 100000) str = `₹${(abs / 100000).toFixed(2)} L`;
  else str = `₹${abs.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  return `${isNeg ? '-' : ''}${str}`;
};

const formatDateDDMMYYYY = (isoStr: string) => {
  if (!isoStr) return '-';
  const parts = isoStr.split('T')[0].split('-');
  return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : isoStr;
};

const addMonthsToISO = (isoStr: string, months = 1) => {
  if (!isoStr) return new Date().toISOString().split('T')[0];
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
};

const TODAY_ISO = new Date().toISOString().split('T')[0];

const INITIAL_DATA: any = {
  businessSettings: {
    dailySalesTarget: 65000,
    monthlyDebtReductionTarget: 185000,
    weeklySavingsTarget: 45000,
    monthlyExpenseCap: 240000,
    monthlyEmiTarget: 112500,
    openingCash: 84500,
    openingBank: 342800,
    openingUpi: 46200,
    openingRechargeWallet: 12500,
  },
  employees: [
    { id: 'EMP-01', name: 'Ikbal', role: 'OWNER', designation: 'Managing Director', baseSalary: 0, monthlyTarget: 500000, targetBonus: 0, achievedSales: 412000, upsellCount: 24, upsellBonusPerItem: 0, presentDays: 9, lateDays: 0, absentDays: 0, bonus: 0 },
    { id: 'EMP-02', name: 'Rajesh Sharma', role: 'MANAGER', designation: 'Store Operations Manager', baseSalary: 28000, monthlyTarget: 650000, targetBonus: 6000, achievedSales: 548000, upsellCount: 19, upsellBonusPerItem: 75, presentDays: 9, lateDays: 1, absentDays: 0, bonus: 2500 },
    { id: 'EMP-03', name: 'Mujahidul', role: 'STAFF', designation: 'Senior Floor Executive', baseSalary: 16500, monthlyTarget: 350000, targetBonus: 4000, achievedSales: 312500, upsellCount: 28, upsellBonusPerItem: 50, presentDays: 8, lateDays: 2, absentDays: 1, bonus: 1200 },
    { id: 'EMP-04', name: 'Sneha Patel', role: 'STAFF', designation: 'Billing & Counter Executive', baseSalary: 15500, monthlyTarget: 320000, targetBonus: 3500, achievedSales: 334000, upsellCount: 34, upsellBonusPerItem: 50, presentDays: 9, lateDays: 0, absentDays: 0, bonus: 1800 },
    { id: 'EMP-05', name: 'Priya Nair, CA', role: 'ACCOUNTANT', designation: 'Chief Financial Accountant', baseSalary: 32000, monthlyTarget: 0, targetBonus: 0, achievedSales: 0, upsellCount: 0, upsellBonusPerItem: 0, presentDays: 9, lateDays: 0, absentDays: 0, bonus: 0 },
  ],
  attendance: [
    { id: 'ATT-101', empId: 'EMP-02', empName: 'Rajesh Sharma', date: TODAY_ISO, checkIn: '09:02 AM', checkOut: '08:45 PM', status: 'PRESENT', late: false },
    { id: 'ATT-102', empId: 'EMP-03', empName: 'Mujahidul', date: TODAY_ISO, checkIn: '09:24 AM', checkOut: '08:30 PM', status: 'LATE', late: true },
    { id: 'ATT-103', empId: 'EMP-04', empName: 'Sneha Patel', date: TODAY_ISO, checkIn: '08:55 AM', checkOut: '08:40 PM', status: 'PRESENT', late: false },
  ],
  ledgerTransactions: [
    { id: 'TXN-004', date: TODAY_ISO, account: 'CASH', type: 'INFLOW', category: 'Cash Sales', amount: 29800, ref: 'CSH-8845', desc: 'Morning & Afternoon Cash Sales', user: 'Sneha Patel', status: 'APPROVED' },
    { id: 'TXN-005', date: TODAY_ISO, account: 'CASH', type: 'INFLOW', category: 'Customer Udhar Recovery', amount: 6500, ref: 'UDH-119', desc: 'Cash Recovery - Metro Bakers', user: 'Rajesh Sharma', status: 'APPROVED' },
    { id: 'TXN-006', date: TODAY_ISO, account: 'CASH', type: 'OUTFLOW', category: 'Cash Expenses', amount: 1850, ref: 'EXP-409', desc: 'Packaging Bags & Thermal Rolls', user: 'Mujahidul', status: 'APPROVED' },
    { id: 'TXN-104', date: TODAY_ISO, account: 'BANK', type: 'INFLOW', category: 'Bank Sales Receipts', amount: 14600, ref: 'POS-7749', desc: 'Card & NetBanking Receipts', user: 'Sneha Patel', status: 'APPROVED' },
    { id: 'TXN-105', date: TODAY_ISO, account: 'BANK', type: 'OUTFLOW', category: 'EMI Deduction', amount: 28450, ref: 'NACH-UJJ-09', desc: 'Ujjivan SFB Business Loan EMI', user: 'Priya Nair, CA', status: 'APPROVED' },
    { id: 'TXN-203', date: TODAY_ISO, account: 'UPI', type: 'INFLOW', category: 'UPI Sales', amount: 24950, ref: 'PPE-5542', desc: 'PhonePe / GPay QR Receipts', user: 'Mujahidul', status: 'APPROVED' },
  ],
  dailySales: [
    { id: 'DS-20261209', date: TODAY_ISO, staffId: 'EMP-03', staffName: 'Mujahidul', openingCash: 84500, cashSales: 29800, upiSales: 24950, bankSales: 14600, creditSales: 3100, udharRecoveredToday: 4200, rechargeSales: 3600, rechargeWalletBalance: 11850, adminDailyProfit: 14900, refunds: 650, cogs: 49800, actualClosingCash: 118950, upsellItems: 11, remarks: 'Closing shift report submitted for owner audit.', status: 'PENDING', syncedToLedger: false },
  ],
  expenses: [
    { id: 'EXP-403', date: TODAY_ISO, category: 'Packaging', amount: 1850, method: 'CASH', desc: 'Eco carry bags & barcode labels', receipt: 'receipt_403.jpg', submittedBy: 'Mujahidul', isPersonal: false, status: 'APPROVED' },
    { id: 'EXP-404', date: TODAY_ISO, category: 'Personal Withdrawal', amount: 12000, method: 'BANK', desc: 'Owner family medical & home draw', receipt: 'self_draw.pdf', submittedBy: 'Ikbal', isPersonal: true, status: 'APPROVED' },
    { id: 'EXP-405', date: TODAY_ISO, category: 'Electricity', amount: 8450, method: 'UPI', desc: 'Commercial Meter Bill - APDCL', receipt: 'apdcl_dec.pdf', submittedBy: 'Rajesh Sharma', isPersonal: false, status: 'PENDING' },
  ],
  loans: [
    { id: 'LN-01', lender: 'Ujjivan Small Finance Bank', type: 'Business Term Loan', originalAmount: 850000, outstandingPrincipal: 512000, interestRate: 15.5, totalInstallments: 36, paidInstallments: 15, emiAmount: 28450, principalComponent: 21800, interestComponent: 6650, nextDueDate: '2027-01-09', lateFees: 0, penalties: 0, status: 'ACTIVE', paymentHistory: [{ date: TODAY_ISO, amount: 28450, principal: 21800, interest: 6650, ref: 'NACH-UJJ-09', mode: 'BANK' }] },
    { id: 'LN-02', lender: 'Snapmint Merchant Credit', type: 'Working Capital BNPL', originalAmount: 240000, outstandingPrincipal: 96000, interestRate: 18.0, totalInstallments: 12, paidInstallments: 7, emiAmount: 21400, principalComponent: 19200, interestComponent: 2200, nextDueDate: '2026-12-12', lateFees: 0, penalties: 0, status: 'UPCOMING', paymentHistory: [] },
  ],
  suppliers: [
    { id: 'SUP-01', name: 'Hindustan Wholesale FMCG', contact: '+91 98640 22190', gstin: '18AABCH4412K1Z5', openingOutstanding: 185000, newPurchases: 92000, paymentsMade: 115000, returnsAdjustments: 4500, dueDate: '2026-12-14', history: [] },
  ],
  customers: [
    { id: 'CUS-01', name: 'Metro Bakers & Confectionery', phone: '+91 98642 11004', totalCredit: 48500, recovered: 31500, lastPaymentDate: TODAY_ISO, nextFollowUp: '2026-12-12', history: [] },
  ],
  auditLogs: [
    { id: 'AUD-901', timestamp: `${TODAY_ISO} 19:45`, user: 'Mujahidul (STAFF)', action: 'SUBMIT_DAILY_SALES', entity: 'DS-20261209', details: 'Submitted closing report ₹71,800 net sales' },
  ],
};

const ROLE_CONFIG: any = {
  OWNER: { label: 'Owner / Admin', user: 'Ikbal', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', allowedTabs: ['dashboard', 'recovery', 'ledgers', 'sales', 'reconciliation', 'expenses', 'loans', 'suppliers', 'customers', 'staff', 'pnl', 'reports', 'audit'], canApprove: true, canSeeSensitive: true },
  MANAGER: { label: 'Store Manager', user: 'Rajesh Sharma', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40', allowedTabs: ['dashboard', 'sales', 'reconciliation', 'expenses', 'suppliers', 'customers', 'staff', 'reports'], canApprove: false, canSeeSensitive: false },
  ACCOUNTANT: { label: 'Accountant', user: 'Priya Nair, CA', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', allowedTabs: ['dashboard', 'ledgers', 'sales', 'reconciliation', 'expenses', 'loans', 'suppliers', 'customers', 'pnl', 'reports', 'audit'], canApprove: false, canSeeSensitive: true },
  STAFF: { label: 'Floor / Billing Staff', user: 'Mujahidul', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40', allowedTabs: ['staff_portal', 'sales', 'expenses'], canApprove: false, canSeeSensitive: false },
};

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Owner Command', icon: LayoutDashboard },
  { id: 'staff_portal', label: 'My Shift & Targets', icon: UserCheck },
  { id: 'recovery', label: 'Recovery Mission', icon: Target },
  { id: 'ledgers', label: '3-Way Ledgers', icon: Wallet },
  { id: 'sales', label: 'Daily Sales', icon: ShoppingCart },
  { id: 'reconciliation', label: 'Cash Reconciliation', icon: Scale },
  { id: 'expenses', label: 'Expenses & Draws', icon: Receipt },
  { id: 'loans', label: 'Loans & EMI Tracker', icon: Landmark },
  { id: 'suppliers', label: 'Supplier Payables', icon: Truck },
  { id: 'customers', label: 'Customer Udhar', icon: Users },
  { id: 'staff', label: 'Staff & Targets', icon: UserCheck },
  { id: 'pnl', label: 'Profit & Loss (COGS)', icon: TrendingUp },
  { id: 'reports', label: 'Reports & Export', icon: FileSpreadsheet },
  { id: 'audit', label: 'Approvals & Audit', icon: ShieldCheck },
];

export default function IKMartRecoveryMission() {
  const [role, setRole] = useState('OWNER');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [db, setDb] = useState<any>(INITIAL_DATA);
  const [toast, setToast] = useState<any>(null);

  const [showSalesModal, setShowSalesModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showEmiModal, setShowEmiModal] = useState<any>(null);
  const [showEditLoanModal, setShowEditLoanModal] = useState<any>(null);
  const [showSupplierPayModal, setShowSupplierPayModal] = useState<any>(null);
  const [showEditSupplierModal, setShowEditSupplierModal] = useState<any>(null);
  const [showCustomerModal, setShowCustomerModal] = useState<any>(null);
  const [showEditCustomerModal, setShowEditCustomerModal] = useState<any>(null);
  const [showLedgerModal, setShowLedgerModal] = useState(false);
  const [showNewLoanModal, setShowNewLoanModal] = useState(false);
  const [showNewSupplierModal, setShowNewSupplierModal] = useState(false);
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [showNewEmployeeModal, setShowNewEmployeeModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showTargetModal, setShowTargetModal] = useState<any>(null);

  const notify = (message: string, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const allowed = ROLE_CONFIG[role].allowedTabs;
    if (!allowed.includes(activeTab)) setActiveTab(allowed[0]);
  }, [role, activeTab]);

  const metrics = useMemo(() => {
    const computeLedger = (accountCode: string, openingBal: number) => {
      const txns = db.ledgerTransactions.filter((t: any) => t.account === accountCode && t.status === 'APPROVED');
      const inflow = txns.filter((t: any) => t.type === 'INFLOW').reduce((s: number, t: any) => s + t.amount, 0);
      const outflow = txns.filter((t: any) => t.type === 'OUTFLOW').reduce((s: number, t: any) => s + t.amount, 0);
      return { opening: openingBal, inflow, outflow, closing: openingBal + inflow - outflow, txns };
    };
    const cashLedger = computeLedger('CASH', db.businessSettings.openingCash);
    const bankLedger = computeLedger('BANK', db.businessSettings.openingBank);
    const upiLedger = computeLedger('UPI', db.businessSettings.openingUpi);

    const todaySalesRecords = db.dailySales.filter((s: any) => s.date === TODAY_ISO);
    const totalSalesToday = todaySalesRecords.reduce((s: number, r: any) => s + (r.cashSales + r.upiSales + r.bankSales + r.creditSales + (Number(r.rechargeSales) || 0) - r.refunds), 0);
    const totalSalesMonth = db.dailySales.reduce((s: number, r: any) => s + (r.cashSales + r.upiSales + r.bankSales + r.creditSales + (Number(r.rechargeSales) || 0) - r.refunds), 0);
    const totalRechargeSalesToday = todaySalesRecords.reduce((s: number, r: any) => s + (Number(r.rechargeSales) || 0), 0);
    const totalRechargeSalesMonth = db.dailySales.reduce((s: number, r: any) => s + (Number(r.rechargeSales) || 0), 0);
    const totalUdharGivenToday = todaySalesRecords.reduce((s: number, r: any) => s + (Number(r.creditSales) || 0), 0);
    const totalUdharRecoveredToday = todaySalesRecords.reduce((s: number, r: any) => s + (Number(r.udharRecoveredToday) || 0), 0);
    const adminDailyProfitToday = todaySalesRecords.reduce((s: number, r: any) => s + (Number(r.adminDailyProfit) || 0), 0);
    const adminDailyProfitMonth = db.dailySales.reduce((s: number, r: any) => s + (Number(r.adminDailyProfit) || 0), 0);

    const latestWithWallet = [...db.dailySales].reverse().find((s: any) => s.rechargeWalletBalance !== undefined && s.rechargeWalletBalance !== '' && s.rechargeWalletBalance !== null);
    const rechargePaymentsTotal = db.ledgerTransactions
      .filter((t: any) => t.category === 'Recharge Supplier Payment' && t.status === 'APPROVED')
      .reduce((s: number, t: any) => s + t.amount, 0);
    const currentRechargeWallet = latestWithWallet
      ? Number(latestWithWallet.rechargeWalletBalance)
      : (Number(db.businessSettings.openingRechargeWallet) || 0) + rechargePaymentsTotal - totalRechargeSalesMonth;

    const totalCOGS = db.dailySales.reduce((s: number, r: any) => s + (Number(r.cogs) || 0), 0);
    const operatingExpenses = db.expenses.filter((e: any) => e.status === 'APPROVED' && !e.isPersonal && e.category !== 'Loan EMI' && e.category !== 'Supplier Payment').reduce((s: number, e: any) => s + e.amount, 0);
    const personalWithdrawals = db.expenses.filter((e: any) => e.status === 'APPROVED' && e.isPersonal).reduce((s: number, e: any) => s + e.amount, 0);
    const totalOutstandingLoans = db.loans.reduce((s: number, l: any) => s + l.outstandingPrincipal + (l.lateFees || 0) + (l.penalties || 0), 0);
    const totalOriginalLoans = db.loans.reduce((s: number, l: any) => s + l.originalAmount, 0);
    const totalMonthlyEmi = db.loans.reduce((s: number, l: any) => s + l.emiAmount, 0);
    const totalLoanInterestPaid = db.loans.reduce((s: number, l: any) => s + l.paymentHistory.reduce((ps: number, p: any) => ps + (p.interest || 0), 0), 0);
    const grossProfit = adminDailyProfitMonth > 0 ? adminDailyProfitMonth : totalSalesMonth - totalCOGS;
    const netProfit = grossProfit - operatingExpenses - totalLoanInterestPaid;

    const supplierDetails = db.suppliers.map((sup: any) => ({ ...sup, remaining: sup.openingOutstanding + sup.newPurchases - sup.paymentsMade - sup.returnsAdjustments }));
    const totalSupplierOutstanding = supplierDetails.reduce((s: number, sup: any) => s + sup.remaining, 0);
    const customerDetails = db.customers.map((c: any) => ({ ...c, remaining: c.totalCredit - c.recovered }));
    const totalCustomerUdhar = customerDetails.reduce((s: number, c: any) => s + c.remaining, 0);
    const totalCustomerRecovered = customerDetails.reduce((s: number, c: any) => s + c.recovered, 0);
    const totalCustomerCreditGiven = customerDetails.reduce((s: number, c: any) => s + c.totalCredit, 0);
    const recoveryPercentage = totalCustomerCreditGiven > 0 ? ((totalCustomerRecovered / totalCustomerCreditGiven) * 100).toFixed(1) : '0.0';

    const latestSales = db.dailySales[db.dailySales.length - 1] || { date: TODAY_ISO, openingCash: db.businessSettings.openingCash, cashSales: 0, actualClosingCash: db.businessSettings.openingCash };
    const dayCashExpenses = db.ledgerTransactions.filter((t: any) => t.date === latestSales.date && t.account === 'CASH' && t.type === 'OUTFLOW' && t.category !== 'Cash Deposited to Bank' && t.status === 'APPROVED').reduce((s: number, t: any) => s + t.amount, 0);
    const dayCashDeposited = db.ledgerTransactions.filter((t: any) => t.date === latestSales.date && t.account === 'CASH' && t.type === 'OUTFLOW' && t.category === 'Cash Deposited to Bank' && t.status === 'APPROVED').reduce((s: number, t: any) => s + t.amount, 0);
    const expectedClosingCash = latestSales.openingCash + latestSales.cashSales - dayCashExpenses - dayCashDeposited;
    const cashDifference = latestSales.actualClosingCash - expectedClosingCash;
    const totalBusinessDebt = totalOutstandingLoans + totalSupplierOutstanding;
    const availableLiquidCash = cashLedger.closing + bankLedger.closing + upiLedger.closing;
    const actualDebtRecoveredMonth = db.loans.reduce((s: number, l: any) => s + l.paymentHistory.reduce((ps: number, p: any) => ps + (p.principal || 0), 0), 0) + db.suppliers.reduce((s: number, sup: any) => s + sup.paymentsMade, 0);

    return {
      cashLedger, bankLedger, upiLedger, totalSalesToday, totalSalesMonth, totalRechargeSalesToday, totalRechargeSalesMonth,
      totalUdharGivenToday, totalUdharRecoveredToday, adminDailyProfitToday, adminDailyProfitMonth, currentRechargeWallet,
      rechargePaymentsTotal, totalCOGS, operatingExpenses, personalWithdrawals, grossProfit, netProfit, totalLoanInterestPaid,
      totalOutstandingLoans, totalOriginalLoans, totalMonthlyEmi, supplierDetails, totalSupplierOutstanding,
      customerDetails, totalCustomerUdhar, totalCustomerRecovered, recoveryPercentage,
      latestSales, dayCashExpenses, dayCashDeposited, expectedClosingCash, cashDifference,
      pendingSales: db.dailySales.filter((s: any) => s.status === 'PENDING'),
      pendingExpenses: db.expenses.filter((e: any) => e.status === 'PENDING'),
      presentCount: db.attendance.filter((a: any) => a.date === TODAY_ISO).length,
      totalBusinessDebt, availableLiquidCash, actualDebtRecoveredMonth,
      overdueLoans: db.loans.filter((l: any) => l.status === 'OVERDUE'),
      upcomingLoans: db.loans.filter((l: any) => l.status === 'UPCOMING' || l.status === 'ACTIVE'),
    };
  }, [db]);

  const appendAudit = (action: string, entity: string, details: string) => ({
    id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: `${TODAY_ISO} ${new Date().toTimeString().slice(0, 5)}`,
    user: `${ROLE_CONFIG[role].user} (${role})`,
    action, entity, details,
  });

  const handleApproveSales = (saleId: string, decision: string) => {
    const targetSale = db.dailySales.find((s: any) => s.id === saleId);
    if (!targetSale) return;
    setDb((prev: any) => {
      const newLedgerEntries: any[] = [];
      if (decision === 'APPROVED' && !targetSale.syncedToLedger) {
        if (targetSale.cashSales > 0) newLedgerEntries.push({ id: `TXN-C-${Date.now()}`, date: targetSale.date, account: 'CASH', type: 'INFLOW', category: 'Cash Sales', amount: targetSale.cashSales, ref: `${targetSale.id}-CASH`, desc: `Approved Daily Cash Sales (${targetSale.staffName})`, user: targetSale.staffName, status: 'APPROVED' });
        if (targetSale.upiSales > 0) newLedgerEntries.push({ id: `TXN-U-${Date.now() + 1}`, date: targetSale.date, account: 'UPI', type: 'INFLOW', category: 'UPI Sales', amount: targetSale.upiSales, ref: `${targetSale.id}-UPI`, desc: `Approved Daily UPI Sales (${targetSale.staffName})`, user: targetSale.staffName, status: 'APPROVED' });
        if (targetSale.bankSales > 0) newLedgerEntries.push({ id: `TXN-B-${Date.now() + 2}`, date: targetSale.date, account: 'BANK', type: 'INFLOW', category: 'Bank Sales Receipts', amount: targetSale.bankSales, ref: `${targetSale.id}-BANK`, desc: `Approved Daily Bank Sales (${targetSale.staffName})`, user: targetSale.staffName, status: 'APPROVED' });
        if ((Number(targetSale.udharRecoveredToday) || 0) > 0) newLedgerEntries.push({ id: `TXN-R-${Date.now() + 3}`, date: targetSale.date, account: 'CASH', type: 'INFLOW', category: 'Customer Udhar Recovery', amount: Number(targetSale.udharRecoveredToday), ref: `${targetSale.id}-UDH`, desc: `Daily Udhar Recovery (${targetSale.staffName})`, user: targetSale.staffName, status: 'APPROVED' });
      }
      const netSaleVal = targetSale.cashSales + targetSale.upiSales + targetSale.bankSales + targetSale.creditSales + (Number(targetSale.rechargeSales) || 0) - targetSale.refunds;
      const updatedEmployees = decision === 'APPROVED' && !targetSale.syncedToLedger
        ? prev.employees.map((emp: any) => emp.name === targetSale.staffName ? { ...emp, achievedSales: (emp.achievedSales || 0) + netSaleVal, upsellCount: (emp.upsellCount || 0) + (Number(targetSale.upsellItems) || 0) } : emp)
        : prev.employees;
      return {
        ...prev,
        employees: updatedEmployees,
        dailySales: prev.dailySales.map((s: any) => s.id === saleId ? { ...s, status: decision, syncedToLedger: decision === 'APPROVED' ? true : s.syncedToLedger } : s),
        ledgerTransactions: [...prev.ledgerTransactions, ...newLedgerEntries],
        auditLogs: [appendAudit(`SALES_${decision}`, saleId, `Marked ${saleId} as ${decision}`), ...prev.auditLogs],
      };
    });
    notify(`Daily Sales ${saleId} ${decision}.`);
  };

  const handleApproveExpense = (expId: string, decision: string) => {
    const targetExp = db.expenses.find((e: any) => e.id === expId);
    if (!targetExp) return;
    setDb((prev: any) => ({
      ...prev,
      expenses: prev.expenses.map((e: any) => e.id === expId ? { ...e, status: decision } : e),
      ledgerTransactions: decision === 'APPROVED'
        ? [...prev.ledgerTransactions, { id: `TXN-${Date.now()}`, date: targetExp.date, account: targetExp.method, type: 'OUTFLOW', category: targetExp.isPersonal ? 'Personal Withdrawal' : targetExp.category, amount: targetExp.amount, ref: expId, desc: targetExp.desc, user: targetExp.submittedBy, status: 'APPROVED' }]
        : prev.ledgerTransactions,
      auditLogs: [appendAudit(`EXPENSE_${decision}`, expId, `Expense ${expId} ${decision}`), ...prev.auditLogs],
    }));
    notify(`Expense ${expId} ${decision}.`);
  };

  const exportCSV = (title: string, rows: any[]) => {
    if (!rows || rows.length === 0) return notify('No rows to export.', 'error');
    const headers = Object.keys(rows[0]).join(',');
    const body = rows.map((r) => Object.values(r).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([`${headers}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IK_MART_${title.replace(/\s+/g, '_')}_${TODAY_ISO}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`${title} exported!`);
  };

  const visibleNav = NAV_ITEMS.filter((item) => ROLE_CONFIG[role].allowedTabs.includes(item.id));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row font-sans">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-bold shadow-2xl ${toast.type === 'error' ? 'bg-rose-950 border-rose-500 text-rose-200' : 'bg-emerald-950 border-emerald-500 text-emerald-200'}`}>
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between bg-[#0a1122] border-b border-amber-500/20 px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-black">IK</div>
          <span className="font-bold text-sm text-white">IK MART RECOVERY MISSION</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg bg-slate-900 border border-slate-800">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`${mobileMenuOpen ? 'fixed inset-0 z-30 block' : 'hidden'} lg:block w-full lg:w-72 bg-[#080e1d] border-r border-slate-800 flex-shrink-0 overflow-y-auto`}>
        <div className="p-6 border-b border-slate-800 hidden lg:flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black text-lg">IK</div>
          <div>
            <h1 className="text-base font-extrabold text-white">IK MART</h1>
            <p className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest">Recovery Mission OS</p>
          </div>
        </div>

        <div className="p-4 m-3 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase text-slate-400 font-bold">Active Session</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${ROLE_CONFIG[role].badge}`}>{role}</span>
          </div>
          <p className="text-sm font-bold text-white mb-2">{ROLE_CONFIG[role].user}</p>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white">
            <option value="OWNER">Owner / Admin</option>
            <option value="MANAGER">Store Manager</option>
            <option value="ACCOUNTANT">Accountant</option>
            <option value="STAFF">Floor Staff</option>
          </select>
        </div>

        <nav className="px-3 pb-6 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${isActive ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:bg-slate-900'}`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Workspace */}
      <main className="flex-1 min-w-0">
        <header className="bg-[#0b1326] border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div>
            <h2 className="text-lg font-bold text-white">{NAV_ITEMS.find((n) => n.id === activeTab)?.label}</h2>
            <p className="text-xs text-slate-400">Date: <span className="text-amber-400 font-bold">{formatDateDDMMYYYY(TODAY_ISO)}</span></p>
          </div>
          <div className="flex flex-wrap gap-2">
            {role === 'OWNER' && (
              <button onClick={() => setShowResetModal(true)} className="flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-bold">
                <RotateCcw className="w-3.5 h-3.5" /> Reset / Real Setup
              </button>
            )}
            <button onClick={() => setShowSalesModal(true)} className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">
              <Plus className="w-4 h-4" /> Daily Closing &amp; Recharge
            </button>
            <button onClick={() => setShowExpenseModal(true)} className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-800 text-white border border-slate-700 text-xs font-bold">
              <Plus className="w-4 h-4 text-amber-400" /> Expense / Recharge Pay
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <>
              {ROLE_CONFIG[role].canSeeSensitive && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30">
                    <span className="text-xs font-bold text-emerald-400 uppercase">Cash in Hand</span>
                    <p className="text-2xl font-black text-white mt-1">{formatINR(metrics.cashLedger.closing)}</p>
                  </div>
                  <div className="p-5 rounded-2xl bg-slate-900 border border-sky-500/30">
                    <span className="text-xs font-bold text-sky-400 uppercase">Bank Current Balance</span>
                    <p className="text-2xl font-black text-white mt-1">{formatINR(metrics.bankLedger.closing)}</p>
                  </div>
                  <div className="p-5 rounded-2xl bg-slate-900 border border-purple-500/30">
                    <span className="text-xs font-bold text-purple-400 uppercase">PhonePe / UPI Balance</span>
                    <p className="text-2xl font-black text-white mt-1">{formatINR(metrics.upiLedger.closing)}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/30"><span className="text-[11px] text-slate-400 uppercase">Total Sale Today</span><p className="text-xl font-black mt-1">{formatINR(metrics.totalSalesToday)}</p></div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-sky-500/30"><span className="text-[11px] text-slate-400 uppercase">Udhar Given / Recovered</span><p className="text-base font-black mt-1">{formatINRCompact(metrics.totalUdharGivenToday)} / {formatINRCompact(metrics.totalUdharRecoveredToday)}</p></div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/30"><span className="text-[11px] text-slate-400 uppercase">Recharge Sale &amp; Wallet</span><p className="text-base font-black mt-1">{formatINR(metrics.totalRechargeSalesToday)} <span className="text-xs text-emerald-400">(Bal: {formatINRCompact(metrics.currentRechargeWallet)})</span></p></div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-rose-500/30"><span className="text-[11px] text-slate-400 uppercase">Operating Expenses</span><p className="text-xl font-black mt-1">{formatINR(metrics.operatingExpenses)}</p></div>
                {ROLE_CONFIG[role].canSeeSensitive && (
                  <>
                    <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/30"><span className="text-[11px] text-slate-400 uppercase">Admin Daily Profit</span><p className="text-xl font-black text-emerald-400 mt-1">{formatINR(metrics.adminDailyProfitToday)}</p></div>
                    <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/30"><span className="text-[11px] text-slate-400 uppercase">True Net Profit</span><p className="text-xl font-black mt-1">{formatINR(metrics.netProfit)}</p></div>
                    <div className="p-4 rounded-2xl bg-slate-900 border border-rose-500/30"><span className="text-[11px] text-slate-400 uppercase">Outstanding Loans</span><p className="text-xl font-black mt-1">{formatINR(metrics.totalOutstandingLoans)}</p></div>
                    <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/30"><span className="text-[11px] text-slate-400 uppercase">Supplier Payables</span><p className="text-xl font-black mt-1">{formatINR(metrics.totalSupplierOutstanding)}</p></div>
                  </>
                )}
              </div>
            </>
          )}

          {activeTab === 'staff_portal' && (() => {
            const st = db.employees.find((e: any) => e.name === ROLE_CONFIG[role].user) || db.employees[2] || db.employees[0];
            const pct = st.monthlyTarget > 0 ? Math.min(100, (st.achievedSales / st.monthlyTarget) * 100) : 0;
            const unlocked = st.monthlyTarget > 0 && st.achievedSales >= st.monthlyTarget;
            const upsellBonus = (st.upsellCount || 0) * (st.upsellBonusPerItem || 50);
            return (
              <div className="p-6 rounded-2xl bg-slate-900 border border-amber-500/40 space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-black text-white">Welcome, {st.name}</h3>
                    <p className="text-xs text-amber-400">Monthly Target: {formatINR(st.monthlyTarget)} • Completion Bonus: {formatINR(st.targetBonus)}</p>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 font-bold text-xs">
                    {unlocked ? '🎉 Extra Bonus Unlocked!' : `${formatINR(Math.max(0, st.monthlyTarget - st.achievedSales))} left for Bonus`}
                  </span>
                </div>
                <div className="w-full h-5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-sky-300">
                  🔥 Up-Selling Booster: {st.upsellCount || 0} combos sold = <strong>+{formatINR(upsellBonus)}</strong> extra incentive!
                </p>
              </div>
            );
          })()}

          {activeTab === 'recovery' && ROLE_CONFIG[role].canSeeSensitive && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white">Recovery Mission & Debt Reduction</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-950"><p className="text-slate-400">Total Business Debt</p><p className="text-lg font-black text-rose-400">{formatINR(metrics.totalBusinessDebt)}</p></div>
                <div className="p-4 rounded-xl bg-slate-950"><p className="text-slate-400">Customer Udhar Receivables</p><p className="text-lg font-black text-sky-400">{formatINR(metrics.totalCustomerUdhar)}</p></div>
                <div className="p-4 rounded-xl bg-slate-950"><p className="text-slate-400">Available Liquid Cash</p><p className="text-lg font-black text-emerald-400">{formatINR(metrics.availableLiquidCash)}</p></div>
              </div>
            </div>
          )}

          {activeTab === 'ledgers' && ROLE_CONFIG[role].canSeeSensitive && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-white">3-Way Segregated Ledgers (Cash / Bank / PhonePe)</h3>
                <button onClick={() => setShowLedgerModal(true)} className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">+ Post Entry</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400"><tr><th className="p-3">Date</th><th className="p-3">Mode</th><th className="p-3">Category</th><th className="p-3">Ref</th><th className="p-3 text-right">Amount</th></tr></thead>
                  <tbody className="divide-y divide-slate-800">
                    {db.ledgerTransactions.map((t: any) => (
                      <tr key={t.id}><td className="p-3">{formatDateDDMMYYYY(t.date)}</td><td className="p-3 font-bold">{t.account}</td><td className="p-3">{t.category}</td><td className="p-3 text-amber-400">{t.ref}</td><td className="p-3 text-right font-bold">{t.type === 'INFLOW' ? '+' : '-'}{formatINR(t.amount)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'sales' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white">Daily Closing &amp; Recharge Submissions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400">
                    <tr>
                      <th className="p-3">Date &amp; Staff</th>
                      <th className="p-3">Cash / UPI / Udhar / Recovery</th>
                      <th className="p-3">Recharge &amp; Wallet</th>
                      <th className="p-3">Total Sale</th>
                      {role === 'OWNER' && <th className="p-3">Admin Profit</th>}
                      <th className="p-3">Status</th>
                      {ROLE_CONFIG[role].canApprove && <th className="p-3">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {db.dailySales.map((s: any) => (
                      <tr key={s.id}>
                        <td className="p-3"><p className="font-bold text-white">{formatDateDDMMYYYY(s.date)}</p><p className="text-slate-400">{s.staffName}</p></td>
                        <td className="p-3 text-[11px]">
                          <p>Cash: <span className="text-emerald-400">{formatINR(s.cashSales)}</span> | UPI: <span className="text-purple-400">{formatINR(s.upiSales)}</span></p>
                          <p>Udhar: <span className="text-amber-400">{formatINR(s.creditSales)}</span> | Recov: <span className="text-sky-400">{formatINR(s.udharRecoveredToday || 0)}</span></p>
                        </td>
                        <td className="p-3 text-[11px]">
                          <p>Recharge: <span className="text-emerald-300 font-bold">{formatINR(s.rechargeSales || 0)}</span></p>
                          <p className="text-slate-400">Wallet: {s.rechargeWalletBalance !== undefined && s.rechargeWalletBalance !== '' ? formatINR(s.rechargeWalletBalance) : 'Optional'}</p>
                        </td>
                        <td className="p-3 font-bold text-white">{formatINR(s.cashSales + s.upiSales + s.bankSales + s.creditSales + (Number(s.rechargeSales) || 0) - s.refunds)}</td>
                        {role === 'OWNER' && <td className="p-3 font-bold text-emerald-400">{formatINR(s.adminDailyProfit || 0)}</td>}
                        <td className="p-3">{s.status}</td>
                        {ROLE_CONFIG[role].canApprove && (
                          <td className="p-3">
                            {s.status === 'PENDING' ? (
                              <button onClick={() => handleApproveSales(s.id, 'APPROVED')} className="px-2.5 py-1 rounded bg-emerald-500 text-slate-950 font-bold">Approve</button>
                            ) : <Lock className="w-3.5 h-3.5 text-slate-500" />}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'reconciliation' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <h3 className="text-base font-bold text-white">Daily Cash Reconciliation</h3>
              <p>Expected Closing Cash: <strong className="text-amber-400">{formatINR(metrics.expectedClosingCash)}</strong></p>
              <p>Actual Physical Cash: <strong className="text-white">{formatINR(metrics.latestSales.actualClosingCash)}</strong></p>
              <p>Variance: <strong className={metrics.cashDifference === 0 ? 'text-emerald-400' : 'text-rose-400'}>{formatINR(metrics.cashDifference)}</strong></p>
            </div>
          )}

          {activeTab === 'expenses' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white">Daily Expenses &amp; Recharge Supplier Payments</h3>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400"><tr><th className="p-3">Date</th><th className="p-3">Category</th><th className="p-3">Mode</th><th className="p-3">Amount</th><th className="p-3">Status</th>{ROLE_CONFIG[role].canApprove && <th className="p-3">Action</th>}</tr></thead>
                <tbody className="divide-y divide-slate-800">
                  {db.expenses.map((e: any) => (
                    <tr key={e.id}>
                      <td className="p-3">{formatDateDDMMYYYY(e.date)}</td>
                      <td className="p-3">{e.category}</td>
                      <td className="p-3">{e.method}</td>
                      <td className="p-3 font-bold text-rose-400">{formatINR(e.amount)}</td>
                      <td className="p-3">{e.status}</td>
                      {ROLE_CONFIG[role].canApprove && (
                        <td className="p-3">{e.status === 'PENDING' ? <button onClick={() => handleApproveExpense(e.id, 'APPROVED')} className="px-2 py-1 rounded bg-emerald-500 text-slate-950 font-bold">Approve</button> : 'Locked'}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'loans' && ROLE_CONFIG[role].canSeeSensitive && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-white">Loans &amp; EMI Tracker</h3>
                <button onClick={() => setShowNewLoanModal(true)} className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">+ Add New Loan</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {db.loans.map((l: any) => (
                  <div key={l.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
                    <div className="flex justify-between items-start gap-2 font-bold text-white">
                      <div>
                        <span className="text-[10px] text-amber-400 uppercase block">{l.type}</span>
                        <span className="text-sm">{l.lender}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setShowEditLoanModal(l)} className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold flex items-center gap-1">
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                        {role === 'OWNER' && (
                          <button onClick={() => { setDb({ ...db, loans: db.loans.filter((x: any) => x.id !== l.id) }); notify('Loan removed.'); }} className="p-1.5 rounded-lg bg-slate-950 text-rose-400 border border-slate-800">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-slate-300">Principal Due: <strong className="text-rose-400">{formatINR(l.outstandingPrincipal)}</strong> • Monthly EMI: <strong>{formatINR(l.emiAmount)}</strong></p>
                    <p className="text-slate-400">Paid: {l.paidInstallments}/{l.totalInstallments} EMIs • Next Due: <strong className="text-amber-400">{formatDateDDMMYYYY(l.nextDueDate)}</strong></p>
                    <button onClick={() => setShowEmiModal(l)} className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold">Verify &amp; Pay EMI</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'suppliers' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-white">Supplier Outstanding</h3>
                <button onClick={() => setShowNewSupplierModal(true)} className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">+ Add Supplier</button>
              </div>
              {metrics.supplierDetails.map((s: any) => (
                <div key={s.id} className="p-3.5 rounded-xl bg-slate-950 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <div>
                    <p className="font-bold text-white">{s.name} <span className="text-slate-400 font-normal">({s.contact})</span></p>
                    <p className="text-rose-400 font-bold">Remaining Due: {formatINR(s.remaining)} <span className="text-slate-400 font-normal">• Due Date: {formatDateDDMMYYYY(s.dueDate)}</span></p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => setShowSupplierPayModal(s)} className="px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-bold">Pay / Purchase</button>
                    <button onClick={() => setShowEditSupplierModal(s)} className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold flex items-center gap-1">
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    {role === 'OWNER' && (
                      <button onClick={() => { setDb({ ...db, suppliers: db.suppliers.filter((x: any) => x.id !== s.id) }); notify('Supplier removed.'); }} className="p-1.5 rounded-lg bg-slate-900 text-rose-400 border border-slate-800">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-white">Customer Udhar &amp; Recovery</h3>
                <button onClick={() => setShowNewCustomerModal(true)} className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">+ Add Customer</button>
              </div>
              {metrics.customerDetails.map((c: any) => (
                <div key={c.id} className="p-3.5 rounded-xl bg-slate-950 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <div>
                    <p className="font-bold text-white">{c.name} ({c.phone})</p>
                    <p className="text-amber-400 font-bold">Remaining Udhar: {formatINR(c.remaining)} <span className="text-slate-400 font-normal">• Follow-up: {formatDateDDMMYYYY(c.nextFollowUp)}</span></p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => setShowCustomerModal(c)} className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold">Recover / Credit</button>
                    <button onClick={() => setShowEditCustomerModal(c)} className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold flex items-center gap-1">
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    {role === 'OWNER' && (
                      <button onClick={() => { setDb({ ...db, customers: db.customers.filter((x: any) => x.id !== c.id) }); notify('Customer removed.'); }} className="p-1.5 rounded-lg bg-slate-900 text-rose-400 border border-slate-800">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'staff' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-white">Staff Selling Targets, Up-Selling &amp; Extra Bonus</h3>
                {role === 'OWNER' && <button onClick={() => setShowNewEmployeeModal(true)} className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">+ Add Staff</button>}
              </div>
              {db.employees.map((emp: any) => (
                <div key={emp.id} className="p-4 rounded-xl bg-slate-950 flex flex-wrap justify-between items-center gap-3 text-xs">
                  <div>
                    <p className="font-bold text-white">{emp.name} ({emp.role})</p>
                    <p className="text-slate-400">Achieved: {formatINR(emp.achievedSales)} / Target: {formatINR(emp.monthlyTarget)} • Extra Bonus: {formatINR(emp.targetBonus)}</p>
                  </div>
                  {role === 'OWNER' && (
                    <button onClick={() => setShowTargetModal(emp)} className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">Edit Name &amp; Target</button>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'pnl' && ROLE_CONFIG[role].canSeeSensitive && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-sm">
              <h3 className="font-bold text-white mb-2">Profit &amp; Loss Statement (COGS &amp; Interest Isolated)</h3>
              <p>Total Revenue: <strong>{formatINR(metrics.totalSalesMonth)}</strong></p>
              <p className="text-rose-400">Less COGS: -{formatINR(metrics.totalCOGS)}</p>
              <p className="text-emerald-400 font-bold">Gross Profit: {formatINR(metrics.grossProfit)}</p>
              <p className="text-rose-400">Less OPEX: -{formatINR(metrics.operatingExpenses)}</p>
              <p className="text-lg font-black text-white pt-2 border-t border-slate-800">Net Profit: {formatINR(metrics.netProfit)}</p>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap gap-3">
              <button onClick={() => exportCSV('Daily_Sales', db.dailySales)} className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">Export Sales CSV</button>
              <button onClick={() => exportCSV('Ledgers', db.ledgerTransactions)} className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 text-xs font-bold">Export Ledgers CSV</button>
              <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold">Print / PDF</button>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <h3 className="text-base font-bold text-white mb-2">Immutable Audit Logs</h3>
              {db.auditLogs.map((l: any) => (
                <div key={l.id} className="p-2.5 rounded bg-slate-950 flex justify-between"><span>[{l.action}] {l.details}</span><span className="text-slate-400">{l.user}</span></div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({
              ...db,
              businessSettings: { ...db.businessSettings, openingCash: Number(fd.get('cash')), openingBank: Number(fd.get('bank')), openingUpi: Number(fd.get('upi')) },
              ledgerTransactions: [], dailySales: [], expenses: [], loans: [], suppliers: [], customers: [],
            });
            setShowResetModal(false);
            notify('Demo data wiped! Real balances initialized.');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Reset Demo Data &amp; Set Real Opening Balances</h3>
            <input name="cash" type="number" placeholder="Opening Cash (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="bank" type="number" placeholder="Opening Bank (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="upi" type="number" placeholder="Opening PhonePe/UPI (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-rose-600 text-white font-bold">Wipe &amp; Start Fresh</button>
              <button type="button" onClick={() => setShowResetModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showSalesModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const cash = Number(fd.get('cash')) || 0;
            const upi = Number(fd.get('upi')) || 0;
            const udhar = Number(fd.get('credit')) || 0;
            const recov = Number(fd.get('udharRecov')) || 0;
            const rech = Number(fd.get('recharge')) || 0;
            const walletRaw = String(fd.get('walletBal') || '').trim();
            const manualTotal = Number(fd.get('totalSell')) || 0;
            const sumParts = cash + upi + udhar + rech;
            const bank = manualTotal > sumParts ? manualTotal - sumParts : 0;
            setDb({
              ...db,
              dailySales: [...db.dailySales, {
                id: `DS-${Date.now().toString().slice(-5)}`, date: TODAY_ISO, staffName: ROLE_CONFIG[role].user,
                openingCash: Number(fd.get('openCash')) || 0, cashSales: cash, upiSales: upi,
                bankSales: bank, creditSales: udhar, udharRecoveredToday: recov, rechargeSales: rech,
                rechargeWalletBalance: walletRaw === '' ? '' : Number(walletRaw),
                adminDailyProfit: role === 'OWNER' ? (Number(fd.get('adminProfit')) || 0) : 0,
                refunds: 0, cogs: 0,
                actualClosingCash: Number(fd.get('closeCash')) || (Number(fd.get('openCash')) + cash + recov),
                upsellItems: 0, status: role === 'OWNER' ? 'APPROVED' : 'PENDING', syncedToLedger: false,
              }],
            });
            setShowSalesModal(false);
            notify('Daily Closing & Recharge report saved!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-2.5 text-xs">
            <h3 className="text-base font-bold text-white">Daily Closing &amp; Recharge Entry</h3>
            <div className="grid grid-cols-2 gap-2">
              <input name="totalSell" type="number" placeholder="Total Sale (Billing Software ₹)" className="w-full bg-slate-950 border border-amber-500/40 rounded-lg p-2 text-white font-bold" />
              <input name="openCash" type="number" defaultValue={metrics.cashLedger.closing} placeholder="Opening Cash (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="cash" type="number" placeholder="Total Cash Sale (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="upi" type="number" placeholder="Total UPI Sale (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="credit" type="number" placeholder="Total Udhar Today (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="udharRecov" type="number" placeholder="Daily Udhar Recovery (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="recharge" type="number" placeholder="Recharge Sale (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="walletBal" type="number" placeholder="Recharge Wallet Bal (Optional)" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            </div>
            {role === 'OWNER' && (
              <input name="adminProfit" type="number" placeholder="🔒 Daily Profit Entry (Admin Only ₹)" className="w-full bg-emerald-950/50 border border-emerald-500/50 rounded-lg p-2 text-emerald-200 font-bold" />
            )}
            <input name="closeCash" type="number" placeholder="Actual Closing Cash in Safe (₹)" required className="w-full bg-slate-950 border border-amber-500/40 rounded-lg p-2 text-white" />
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Closing</button>
              <button type="button" onClick={() => setShowSalesModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showExpenseModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const cat = String(fd.get('category'));
            setDb({
              ...db,
              expenses: [...db.expenses, {
                id: `EXP-${Date.now().toString().slice(-4)}`, date: TODAY_ISO, category: cat,
                amount: Number(fd.get('amount')), method: String(fd.get('method')), desc: String(fd.get('desc')),
                submittedBy: ROLE_CONFIG[role].user, isPersonal: cat === 'Personal Withdrawal', status: 'PENDING',
              }],
            });
            setShowExpenseModal(false);
            notify('Expense / Recharge payment recorded!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Daily Expense / Recharge Supplier Payment</h3>
            <select name="category" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white">
              <option>Recharge Supplier Payment</option><option>Shop Rent</option><option>Electricity</option><option>Staff Salary</option><option>Transport</option><option>Packaging</option><option>Maintenance</option><option>Personal Withdrawal</option><option>Other Expenses</option>
            </select>
            <select name="method" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white">
              <option value="CASH">CASH</option><option value="BANK">BANK</option><option value="UPI">PHONEPE / UPI</option>
            </select>
            <input name="amount" type="number" placeholder="Amount (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="desc" type="text" placeholder="Description" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Expense</button>
              <button type="button" onClick={() => setShowExpenseModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showNewLoanModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const emi = Number(fd.get('emi'));
            setDb({
              ...db,
              loans: [...db.loans, {
                id: `LN-${Date.now().toString().slice(-4)}`, lender: String(fd.get('lender')), type: String(fd.get('type')),
                originalAmount: Number(fd.get('principal')), outstandingPrincipal: Number(fd.get('principal')), interestRate: 15,
                totalInstallments: Number(fd.get('inst')), paidInstallments: 0, emiAmount: emi,
                principalComponent: Math.round(emi * 0.8), interestComponent: Math.round(emi * 0.2),
                nextDueDate: String(fd.get('due')), status: 'ACTIVE', paymentHistory: [],
              }],
            });
            setShowNewLoanModal(false);
            notify('New Loan added!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Add Loan / EMI</h3>
            <input name="lender" placeholder="Lender Name (e.g. Ujjivan SFB)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="type" placeholder="Loan Type (e.g. Business Loan)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="principal" type="number" placeholder="Outstanding Principal (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="emi" type="number" placeholder="Monthly EMI (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="inst" type="number" placeholder="Total Installments" defaultValue="24" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="due" type="date" defaultValue={TODAY_ISO} required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Add Loan</button>
              <button type="button" onClick={() => setShowNewLoanModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showEditLoanModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const emi = Number(fd.get('emi'));
            setDb({
              ...db,
              loans: db.loans.map((l: any) => l.id === showEditLoanModal.id ? {
                ...l,
                lender: String(fd.get('lender')).trim() || l.lender,
                type: String(fd.get('type')).trim() || l.type,
                outstandingPrincipal: Number(fd.get('principal')) || 0,
                emiAmount: emi,
                principalComponent: Math.round(emi * 0.8),
                interestComponent: Math.round(emi * 0.2),
                totalInstallments: Number(fd.get('totalInst')) || l.totalInstallments,
                paidInstallments: Number(fd.get('paidInst')) || 0,
                nextDueDate: String(fd.get('due')) || l.nextDueDate,
                status: String(fd.get('status')) || l.status,
              } : l),
            });
            setShowEditLoanModal(null);
            notify('Loan details updated!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-2.5 text-xs">
            <h3 className="text-base font-bold text-white">Edit Loan — {showEditLoanModal.lender}</h3>
            <input name="lender" defaultValue={showEditLoanModal.lender} placeholder="Lender Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold" />
            <input name="type" defaultValue={showEditLoanModal.type} placeholder="Loan Category" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="principal" type="number" defaultValue={showEditLoanModal.outstandingPrincipal} placeholder="Outstanding Principal (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="emi" type="number" defaultValue={showEditLoanModal.emiAmount} placeholder="Monthly EMI (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="grid grid-cols-2 gap-2">
              <input name="paidInst" type="number" defaultValue={showEditLoanModal.paidInstallments} placeholder="Paid EMIs" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="totalInst" type="number" defaultValue={showEditLoanModal.totalInstallments} placeholder="Total EMIs" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input name="due" type="date" defaultValue={showEditLoanModal.nextDueDate} required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <select name="status" defaultValue={showEditLoanModal.status} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white">
                <option value="ACTIVE">ACTIVE</option><option value="UPCOMING">UPCOMING</option><option value="OVERDUE">OVERDUE</option><option value="CLOSED">CLOSED</option>
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Loan</button>
              <button type="button" onClick={() => setShowEditLoanModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showEmiModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const ref = String(fd.get('ref'));
            const mode = String(fd.get('mode'));
            setDb({
              ...db,
              loans: db.loans.map((l: any) => l.id === showEmiModal.id ? { ...l, paidInstallments: l.paidInstallments + 1, outstandingPrincipal: Math.max(0, l.outstandingPrincipal - l.principalComponent), nextDueDate: addMonthsToISO(l.nextDueDate, 1), paymentHistory: [...l.paymentHistory, { date: TODAY_ISO, amount: l.emiAmount, principal: l.principalComponent, interest: l.interestComponent, ref, mode }] } : l),
              ledgerTransactions: [...db.ledgerTransactions, { id: `TXN-${Date.now()}`, date: TODAY_ISO, account: mode, type: 'OUTFLOW', category: 'EMI Deduction', amount: showEmiModal.emiAmount, ref, desc: `EMI: ${showEmiModal.lender}`, user: ROLE_CONFIG[role].user, status: 'APPROVED' }],
            });
            setShowEmiModal(null);
            notify('Verified EMI recorded!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Verify EMI — {showEmiModal.lender} ({formatINR(showEmiModal.emiAmount)})</h3>
            <select name="mode" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"><option value="BANK">BANK</option><option value="UPI">UPI</option><option value="CASH">CASH</option></select>
            <input name="ref" placeholder="Mandatory Bank UTR / Reference #" required className="w-full bg-slate-950 border border-amber-500/40 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold">Confirm EMI</button>
              <button type="button" onClick={() => setShowEmiModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showNewSupplierModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({ ...db, suppliers: [...db.suppliers, { id: `SUP-${Date.now().toString().slice(-4)}`, name: String(fd.get('name')), contact: String(fd.get('phone')), openingOutstanding: Number(fd.get('dueAmt')), newPurchases: 0, paymentsMade: 0, returnsAdjustments: 0, dueDate: TODAY_ISO, history: [] }] });
            setShowNewSupplierModal(false);
            notify('Supplier added!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Add Supplier</h3>
            <input name="name" placeholder="Supplier Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="phone" placeholder="Phone Number" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="dueAmt" type="number" placeholder="Opening Outstanding (₹)" defaultValue="0" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save</button>
              <button type="button" onClick={() => setShowNewSupplierModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showEditSupplierModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({
              ...db,
              suppliers: db.suppliers.map((s: any) => s.id === showEditSupplierModal.id ? {
                ...s,
                name: String(fd.get('name')).trim() || s.name,
                contact: String(fd.get('phone')).trim() || s.contact,
                openingOutstanding: Number(fd.get('opening')) || 0,
                newPurchases: Number(fd.get('purchases')) || 0,
                paymentsMade: Number(fd.get('paid')) || 0,
                dueDate: String(fd.get('dueDate')) || s.dueDate,
              } : s),
            });
            setShowEditSupplierModal(null);
            notify('Supplier details updated!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-2.5 text-xs">
            <h3 className="text-base font-bold text-white">Edit Supplier — {showEditSupplierModal.name}</h3>
            <input name="name" defaultValue={showEditSupplierModal.name} placeholder="Supplier Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold" />
            <input name="phone" defaultValue={showEditSupplierModal.contact} placeholder="Phone Number" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="opening" type="number" defaultValue={showEditSupplierModal.openingOutstanding} placeholder="Opening Due (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="grid grid-cols-2 gap-2">
              <input name="purchases" type="number" defaultValue={showEditSupplierModal.newPurchases} placeholder="Purchases (+)" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="paid" type="number" defaultValue={showEditSupplierModal.paymentsMade} placeholder="Paid (-)" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            </div>
            <input name="dueDate" type="date" defaultValue={showEditSupplierModal.dueDate} required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Supplier</button>
              <button type="button" onClick={() => setShowEditSupplierModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showSupplierPayModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const amt = Number(fd.get('amt'));
            setDb({ ...db, suppliers: db.suppliers.map((s: any) => s.id === showSupplierPayModal.id ? { ...s, paymentsMade: s.paymentsMade + amt } : s) });
            setShowSupplierPayModal(null);
            notify('Supplier payment recorded!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Pay Supplier — {showSupplierPayModal.name}</h3>
            <input name="amt" type="number" placeholder="Payment Amount (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold">Record Payment</button>
              <button type="button" onClick={() => setShowSupplierPayModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showNewCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({ ...db, customers: [...db.customers, { id: `CUS-${Date.now().toString().slice(-4)}`, name: String(fd.get('name')), phone: String(fd.get('phone')), totalCredit: Number(fd.get('credit')), recovered: 0, nextFollowUp: TODAY_ISO, history: [] }] });
            setShowNewCustomerModal(false);
            notify('Customer Udhar added!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Add Customer Udhar</h3>
            <input name="name" placeholder="Customer Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="phone" placeholder="Mobile Number" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="credit" type="number" placeholder="Opening Udhar Amount (₹)" defaultValue="0" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save</button>
              <button type="button" onClick={() => setShowNewCustomerModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showEditCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({
              ...db,
              customers: db.customers.map((c: any) => c.id === showEditCustomerModal.id ? {
                ...c,
                name: String(fd.get('name')).trim() || c.name,
                phone: String(fd.get('phone')).trim() || c.phone,
                totalCredit: Number(fd.get('credit')) || 0,
                recovered: Number(fd.get('recovered')) || 0,
                nextFollowUp: String(fd.get('followUp')) || c.nextFollowUp,
              } : c),
            });
            setShowEditCustomerModal(null);
            notify('Customer Udhar updated!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-2.5 text-xs">
            <h3 className="text-base font-bold text-white">Edit Customer — {showEditCustomerModal.name}</h3>
            <input name="name" defaultValue={showEditCustomerModal.name} placeholder="Customer Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold" />
            <input name="phone" defaultValue={showEditCustomerModal.phone} placeholder="Mobile Number" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="grid grid-cols-2 gap-2">
              <input name="credit" type="number" defaultValue={showEditCustomerModal.totalCredit} placeholder="Total Credit (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="recovered" type="number" defaultValue={showEditCustomerModal.recovered} placeholder="Recovered (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            </div>
            <input name="followUp" type="date" defaultValue={showEditCustomerModal.nextFollowUp} required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Customer</button>
              <button type="button" onClick={() => setShowEditCustomerModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const amt = Number(fd.get('amt'));
            setDb({ ...db, customers: db.customers.map((c: any) => c.id === showCustomerModal.id ? { ...c, recovered: c.recovered + amt } : c) });
            setShowCustomerModal(null);
            notify('Udhar recovery recorded!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Recover Udhar — {showCustomerModal.name}</h3>
            <input name="amt" type="number" placeholder="Recovered Amount (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold">Record Recovery</button>
              <button type="button" onClick={() => setShowCustomerModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showNewEmployeeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({ ...db, employees: [...db.employees, { id: `EMP-${Date.now().toString().slice(-3)}`, name: String(fd.get('name')), role: String(fd.get('role')), designation: 'Floor Staff', baseSalary: Number(fd.get('salary')), monthlyTarget: Number(fd.get('target')), targetBonus: Number(fd.get('bonus')), achievedSales: 0, upsellCount: 0, upsellBonusPerItem: 50, presentDays: 1, lateDays: 0, bonus: 0 }] });
            setShowNewEmployeeModal(false);
            notify('Staff member added!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Add Staff Member</h3>
            <input name="name" placeholder="Full Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <select name="role" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"><option value="STAFF">STAFF</option><option value="MANAGER">MANAGER</option><option value="ACCOUNTANT">ACCOUNTANT</option></select>
            <input name="salary" type="number" placeholder="Base Salary (₹)" defaultValue="15000" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="target" type="number" placeholder="Monthly Sales Target (₹)" defaultValue="300000" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="bonus" type="number" placeholder="Extra Target Bonus (₹)" defaultValue="3500" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Staff</button>
              <button type="button" onClick={() => setShowNewEmployeeModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showTargetModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const newName = String(fd.get('name')).trim() || showTargetModal.name;
            setDb({ ...db, employees: db.employees.map((emp: any) => emp.id === showTargetModal.id ? { ...emp, name: newName, role: String(fd.get('empRole')), monthlyTarget: Number(fd.get('target')), targetBonus: Number(fd.get('bonus')), upsellBonusPerItem: Number(fd.get('upsell')) } : emp) });
            setShowTargetModal(null);
            notify(`Updated name & target for ${newName}!`);
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Edit Staff Name, Role &amp; Bonus — {showTargetModal.name}</h3>
            <input name="name" type="text" defaultValue={showTargetModal.name} placeholder="Full Name" required className="w-full bg-slate-950 border border-amber-500/40 rounded-lg p-2 text-white font-bold" />
            <select name="empRole" defaultValue={showTargetModal.role} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white">
              <option value="OWNER">OWNER</option><option value="MANAGER">MANAGER</option><option value="ACCOUNTANT">ACCOUNTANT</option><option value="STAFF">STAFF</option>
            </select>
            <input name="target" type="number" defaultValue={showTargetModal.monthlyTarget} placeholder="Monthly Target (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="bonus" type="number" defaultValue={showTargetModal.targetBonus} placeholder="Extra Bonus on Unlock (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="upsell" type="number" defaultValue={showTargetModal.upsellBonusPerItem || 50} placeholder="Per Up-Sell Combo Bonus (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Changes</button>
              <button type="button" onClick={() => setShowTargetModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showLedgerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({ ...db, ledgerTransactions: [...db.ledgerTransactions, { id: `TXN-${Date.now()}`, date: TODAY_ISO, account: String(fd.get('acc')), type: String(fd.get('dir')), category: String(fd.get('cat')), amount: Number(fd.get('amt')), ref: String(fd.get('ref')), desc: String(fd.get('cat')), user: ROLE_CONFIG[role].user, status: 'APPROVED' }] });
            setShowLedgerModal(false);
            notify('Ledger entry posted!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Post Ledger Entry</h3>
            <select name="acc" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"><option value="CASH">CASH</option><option value="BANK">BANK</option><option value="UPI">PHONEPE / UPI</option></select>
            <select name="dir" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"><option value="INFLOW">INFLOW (+)</option><option value="OUTFLOW">OUTFLOW (-)</option></select>
            <input name="cat" placeholder="Category (e.g. Cash Deposit)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="amt" type="number" placeholder="Amount (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="ref" placeholder="Reference #" defaultValue={`REF-${Date.now().toString().slice(-4)}`} required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Post</button>
              <button type="button" onClick={() => setShowLedgerModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}               contact: String(fd.get('phone')).trim() || s.contact,
                openingOutstanding: Number(fd.get('opening')) || 0,
                newPurchases: Number(fd.get('purchases')) || 0,
                paymentsMade: Number(fd.get('paid')) || 0,
                dueDate: String(fd.get('dueDate')) || s.dueDate,
              } : s),
            });
            setShowEditSupplierModal(null);
            notify('Supplier details updated!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-2.5 text-xs">
            <h3 className="text-base font-bold text-white">Edit Supplier — {showEditSupplierModal.name}</h3>
            <input name="name" defaultValue={showEditSupplierModal.name} placeholder="Supplier Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold" />
            <input name="phone" defaultValue={showEditSupplierModal.contact} placeholder="Phone Number" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="opening" type="number" defaultValue={showEditSupplierModal.openingOutstanding} placeholder="Opening Due (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="grid grid-cols-2 gap-2">
              <input name="purchases" type="number" defaultValue={showEditSupplierModal.newPurchases} placeholder="Purchases (+)" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="paid" type="number" defaultValue={showEditSupplierModal.paymentsMade} placeholder="Paid (-)" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            </div>
            <input name="dueDate" type="date" defaultValue={showEditSupplierModal.dueDate} required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Supplier</button>
              <button type="button" onClick={() => setShowEditSupplierModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showSupplierPayModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const amt = Number(fd.get('amt'));
            setDb({ ...db, suppliers: db.suppliers.map((s: any) => s.id === showSupplierPayModal.id ? { ...s, paymentsMade: s.paymentsMade + amt } : s) });
            setShowSupplierPayModal(null);
            notify('Supplier payment recorded!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Pay Supplier — {showSupplierPayModal.name}</h3>
            <input name="amt" type="number" placeholder="Payment Amount (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold">Record Payment</button>
              <button type="button" onClick={() => setShowSupplierPayModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showNewCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({ ...db, customers: [...db.customers, { id: `CUS-${Date.now().toString().slice(-4)}`, name: String(fd.get('name')), phone: String(fd.get('phone')), totalCredit: Number(fd.get('credit')), recovered: 0, nextFollowUp: TODAY_ISO, history: [] }] });
            setShowNewCustomerModal(false);
            notify('Customer Udhar added!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Add Customer Udhar</h3>
            <input name="name" placeholder="Customer Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="phone" placeholder="Mobile Number" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="credit" type="number" placeholder="Opening Udhar Amount (₹)" defaultValue="0" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save</button>
              <button type="button" onClick={() => setShowNewCustomerModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showEditCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({
              ...db,
              customers: db.customers.map((c: any) => c.id === showEditCustomerModal.id ? {
                ...c,
                name: String(fd.get('name')).trim() || c.name,
                phone: String(fd.get('phone')).trim() || c.phone,
                totalCredit: Number(fd.get('credit')) || 0,
                recovered: Number(fd.get('recovered')) || 0,
                nextFollowUp: String(fd.get('followUp')) || c.nextFollowUp,
              } : c),
            });
            setShowEditCustomerModal(null);
            notify('Customer Udhar updated!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-2.5 text-xs">
            <h3 className="text-base font-bold text-white">Edit Customer — {showEditCustomerModal.name}</h3>
            <input name="name" defaultValue={showEditCustomerModal.name} placeholder="Customer Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold" />
            <input name="phone" defaultValue={showEditCustomerModal.phone} placeholder="Mobile Number" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="grid grid-cols-2 gap-2">
              <input name="credit" type="number" defaultValue={showEditCustomerModal.totalCredit} placeholder="Total Credit (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
              <input name="recovered" type="number" defaultValue={showEditCustomerModal.recovered} placeholder="Recovered (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            </div>
            <input name="followUp" type="date" defaultValue={showEditCustomerModal.nextFollowUp} required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Customer</button>
              <button type="button" onClick={() => setShowEditCustomerModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const amt = Number(fd.get('amt'));
            setDb({ ...db, customers: db.customers.map((c: any) => c.id === showCustomerModal.id ? { ...c, recovered: c.recovered + amt } : c) });
            setShowCustomerModal(null);
            notify('Udhar recovery recorded!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Recover Udhar — {showCustomerModal.name}</h3>
            <input name="amt" type="number" placeholder="Recovered Amount (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold">Record Recovery</button>
              <button type="button" onClick={() => setShowCustomerModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showNewEmployeeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({ ...db, employees: [...db.employees, { id: `EMP-${Date.now().toString().slice(-3)}`, name: String(fd.get('name')), role: String(fd.get('role')), designation: 'Floor Staff', baseSalary: Number(fd.get('salary')), monthlyTarget: Number(fd.get('target')), targetBonus: Number(fd.get('bonus')), achievedSales: 0, upsellCount: 0, upsellBonusPerItem: 50, presentDays: 1, lateDays: 0, bonus: 0 }] });
            setShowNewEmployeeModal(false);
            notify('Staff member added!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Add Staff Member</h3>
            <input name="name" placeholder="Full Name" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <select name="role" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"><option value="STAFF">STAFF</option><option value="MANAGER">MANAGER</option><option value="ACCOUNTANT">ACCOUNTANT</option></select>
            <input name="salary" type="number" placeholder="Base Salary (₹)" defaultValue="15000" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="target" type="number" placeholder="Monthly Sales Target (₹)" defaultValue="300000" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="bonus" type="number" placeholder="Extra Target Bonus (₹)" defaultValue="3500" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Staff</button>
              <button type="button" onClick={() => setShowNewEmployeeModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showTargetModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const newName = String(fd.get('name')).trim() || showTargetModal.name;
            setDb({ ...db, employees: db.employees.map((emp: any) => emp.id === showTargetModal.id ? { ...emp, name: newName, role: String(fd.get('empRole')), monthlyTarget: Number(fd.get('target')), targetBonus: Number(fd.get('bonus')), upsellBonusPerItem: Number(fd.get('upsell')) } : emp) });
            setShowTargetModal(null);
            notify(`Updated name & target for ${newName}!`);
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Edit Staff Name, Role &amp; Bonus — {showTargetModal.name}</h3>
            <input name="name" type="text" defaultValue={showTargetModal.name} placeholder="Full Name" required className="w-full bg-slate-950 border border-amber-500/40 rounded-lg p-2 text-white font-bold" />
            <select name="empRole" defaultValue={showTargetModal.role} className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white">
              <option value="OWNER">OWNER</option><option value="MANAGER">MANAGER</option><option value="ACCOUNTANT">ACCOUNTANT</option><option value="STAFF">STAFF</option>
            </select>
            <input name="target" type="number" defaultValue={showTargetModal.monthlyTarget} placeholder="Monthly Target (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="bonus" type="number" defaultValue={showTargetModal.targetBonus} placeholder="Extra Bonus on Unlock (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="upsell" type="number" defaultValue={showTargetModal.upsellBonusPerItem || 50} placeholder="Per Up-Sell Combo Bonus (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Save Changes</button>
              <button type="button" onClick={() => setShowTargetModal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showLedgerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            setDb({ ...db, ledgerTransactions: [...db.ledgerTransactions, { id: `TXN-${Date.now()}`, date: TODAY_ISO, account: String(fd.get('acc')), type: String(fd.get('dir')), category: String(fd.get('cat')), amount: Number(fd.get('amt')), ref: String(fd.get('ref')), desc: String(fd.get('cat')), user: ROLE_CONFIG[role].user, status: 'APPROVED' }] });
            setShowLedgerModal(false);
            notify('Ledger entry posted!');
          }} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3 text-xs">
            <h3 className="text-base font-bold text-white">Post Ledger Entry</h3>
            <select name="acc" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"><option value="CASH">CASH</option><option value="BANK">BANK</option><option value="UPI">PHONEPE / UPI</option></select>
            <select name="dir" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"><option value="INFLOW">INFLOW (+)</option><option value="OUTFLOW">OUTFLOW (-)</option></select>
            <input name="cat" placeholder="Category (e.g. Cash Deposit)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="amt" type="number" placeholder="Amount (₹)" required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <input name="ref" placeholder="Reference #" defaultValue={`REF-${Date.now().toString().slice(-4)}`} required className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">Post</button>
              <button type="button" onClick={() => setShowLedgerModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-white">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}