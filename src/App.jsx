import React, { useState, useEffect, useMemo } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  UtensilsCrossed,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Users,
  Wallet,
  Package,
  ClipboardCheck,
  FileSpreadsheet,
  Settings,
  Printer,
  Plus,
  Minus,
  Search,
  Download,
  RefreshCw,
} from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const STORAGE_KEY = "al_kookh_rms_state_v1";
const CATEGORIES = [
  "All",
  "Main Courses",
  "Rice",
  "Grills",
  "Sandwiches",
  "Burgers",
  "Appetizers",
  "Drinks",
  "Desserts",
  "Other Items",
];

const formatKWD = (amount) => `KWD ${(Number(amount) || 0).toFixed(3)}`;

const formatKuwaitDateTime = (isoString) => {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kuwait",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
};

const getKuwaitDateKey = (isoString = new Date().toISOString()) => {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kuwait",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString.slice(0, 10);
  }
};

const INITIAL_MENU = [
  {
    id: "m1",
    name: "Al Kookh Charcoal Chicken",
    category: "Grills",
    price: 4.750,
    cost: 1.950,
    active: true,
    recipe: [{ ingredientId: "inv1", qty: 0.5 }],
  },
  {
    id: "m2",
    name: "Lamb Machboos",
    category: "Rice",
    price: 5.500,
    cost: 2.400,
    active: true,
    recipe: [
      { ingredientId: "inv2", qty: 0.35 },
      { ingredientId: "inv3", qty: 0.3 },
    ],
  },
  {
    id: "m3",
    name: "Mixed Grill Platter",
    category: "Grills",
    price: 7.250,
    cost: 3.100,
    active: true,
    recipe: [{ ingredientId: "inv3", qty: 0.45 }],
  },
  {
    id: "m4",
    name: "Crispy Chicken Burger",
    category: "Burgers",
    price: 2.850,
    cost: 1.050,
    active: true,
    recipe: [{ ingredientId: "inv1", qty: 0.2 }],
  },
  {
    id: "m5",
    name: "Shish Tawook Sandwich",
    category: "Sandwiches",
    price: 1.950,
    cost: 0.700,
    active: true,
    recipe: [{ ingredientId: "inv1", qty: 0.18 }],
  },
  {
    id: "m6",
    name: "Hummus & Fresh Bread",
    category: "Appetizers",
    price: 1.250,
    cost: 0.350,
    active: true,
    recipe: [],
  },
  {
    id: "m7",
    name: "Fresh Mint Lemon",
    category: "Drinks",
    price: 1.100,
    cost: 0.250,
    active: true,
    recipe: [],
  },
  {
    id: "m8",
    name: "Saffron Milk Cake",
    category: "Desserts",
    price: 1.750,
    cost: 0.550,
    active: true,
    recipe: [],
  },
];

const INITIAL_INVENTORY = [
  {
    id: "inv1",
    name: "Fresh Chicken (kg)",
    unit: "kg",
    stock: 42.0,
    min_stock: 10.0,
    unit_cost: 2.1,
    supplier: "Kuwait Poultry Co.",
  },
  {
    id: "inv2",
    name: "Basmati Rice (kg)",
    unit: "kg",
    stock: 65.0,
    min_stock: 15.0,
    unit_cost: 0.95,
    supplier: "Gulf Grains Supply",
  },
  {
    id: "inv3",
    name: "Fresh Lamb Cuts (kg)",
    unit: "kg",
    stock: 8.5,
    min_stock: 12.0,
    unit_cost: 5.4,
    supplier: "Al-Mawashi Meat",
  },
];

const INITIAL_EMPLOYEES = [
  { id: "e1", name: "Tariq Al-Sabah", username: "tariq", role: "SUPER_ADMIN", active: true },
  { id: "e2", name: "Noura Al-Mutairi", username: "noura", role: "MANAGER", active: true },
  { id: "e3", name: "Omar Hassan", username: "omar", role: "CASHIER", active: true },
  { id: "e4", name: "Laila Karam", username: "laila", role: "CASHIER", active: true },
];

const INITIAL_EXPENSES = [
  {
    id: "ex1",
    date: getKuwaitDateKey(),
    category: "Food Purchases",
    description: "Morning poultry & spice restock",
    amount: 48.5,
  },
  {
    id: "ex2",
    date: getKuwaitDateKey(),
    category: "Electricity",
    description: "MEW monthly allocation",
    amount: 22.0,
  },
];

const INITIAL_INVOICES = [
  {
    id: "inv-seed-1",
    invoice_number: "INV-2026101",
    created_at: new Date().toISOString(),
    cashier_name: "Omar Hassan",
    cashier_role: "CASHIER",
    items: [
      {
        dishId: "m1",
        name: "Al Kookh Charcoal Chicken",
        unitPrice: 4.75,
        cost: 1.95,
        qty: 2,
        total: 9.5,
      },
      {
        dishId: "m7",
        name: "Fresh Mint Lemon",
        unitPrice: 1.1,
        cost: 0.25,
        qty: 2,
        total: 2.2,
      },
    ],
    subtotal: 11.7,
    discount: 0,
    grand_total: 11.7,
    payment_method: "CASH",
    cash_paid: 12.0,
    card_paid: 0,
    status: "COMPLETED",
  },
  {
    id: "inv-seed-2",
    invoice_number: "INV-2026102",
    created_at: new Date().toISOString(),
    cashier_name: "Laila Karam",
    cashier_role: "CASHIER",
    items: [
      {
        dishId: "m2",
        name: "Lamb Machboos",
        unitPrice: 5.5,
        cost: 2.4,
        qty: 2,
        total: 11.0,
      },
    ],
    subtotal: 11.0,
    discount: 1.0,
    grand_total: 10.0,
    payment_method: "CARD",
    cash_paid: 0,
    card_paid: 10.0,
    status: "COMPLETED",
  },
];

export default function App() {
  const loadInitialState = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      menu: INITIAL_MENU,
      invoices: INITIAL_INVOICES,
      inventory: INITIAL_INVENTORY,
      employees: INITIAL_EMPLOYEES,
      expenses: INITIAL_EXPENSES,
      closings: [],
      auditLogs: [
        {
          id: "log-1",
          timestamp: new Date().toISOString(),
          actor: "Tariq Al-Sabah",
          role: "SUPER_ADMIN",
          action: "SYSTEM_INIT",
          details: "Initialized Al Kookh RMS (KWD / Asia-Kuwait)",
        },
      ],
      settings: {
        restaurantName: "Al Kookh Restaurant",
        branch: "Zahra & Mubarak Al-Kabeer, Kuwait",
        printerWidth: "80mm",
      },
    };
  };

  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [currentUserId, setCurrentUserId] = useState("e1");
  const [dbStatus, setDbStatus] = useState(supabase ? "CONNECTED" : "LOCAL_ONLY");
  const [toast, setToast] = useState(null);

  const [posCategory, setPosCategory] = useState("All");
  const [posSearch, setPosSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [discountInput, setDiscountInput] = useState("0.000");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [cashTendered, setCashTendered] = useState("");
  const [splitCash, setSplitCash] = useState("");
  const [splitCard, setSplitCard] = useState("");
  const [activeReceipt, setActiveReceipt] = useState(null);

  const [salesFilterRange, setSalesFilterRange] = useState("ALL");
  const [salesSearch, setSalesSearch] = useState("");
  const [salesPaymentFilter, setSalesPaymentFilter] = useState("ALL");

  const [newDish, setNewDish] = useState({
    name: "",
    category: "Main Courses",
    price: "",
    cost: "",
  });

  const [newExpense, setNewExpense] = useState({
    category: "Food Purchases",
    description: "",
    amount: "",
  });

  const [actualCashCounted, setActualCashCounted] = useState("");

  const currentUser =
    state.employees.find((e) => e.id === currentUserId) || state.employees[0];
  const role = currentUser?.role || "CASHIER";
  const isAdmin = role === "SUPER_ADMIN";
  const isManagerOrAdmin = role === "SUPER_ADMIN" || role === "MANAGER";

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const addAuditLog = (action, details) => {
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actor: currentUser.name,
      role: currentUser.role,
      action,
      details,
    };
    setState((prev) => ({
      ...prev,
      auditLogs: [entry, ...prev.auditLogs],
    }));
    if (supabase) {
      supabase.from("audit_logs").insert(entry).then(() => {});
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const syncFromSupabase = async () => {
    if (!supabase) return;
    setDbStatus("SYNCING");
    try {
      const [mRes, iRes, invRes, exRes, clRes, logRes] = await Promise.all([
        supabase.from("menu_items").select("*"),
        supabase.from("invoices").select("*").order("created_at", { ascending: false }),
        supabase.from("inventory_items").select("*"),
        supabase.from("expenses").select("*"),
        supabase.from("daily_closings").select("*"),
        supabase.from("audit_logs").select("*").order("timestamp", { ascending: false }),
      ]);
      setState((prev) => ({
        ...prev,
        menu: mRes.data?.length ? mRes.data : prev.menu,
        invoices: iRes.data?.length ? iRes.data : prev.invoices,
        inventory: invRes.data?.length ? invRes.data : prev.inventory,
        expenses: exRes.data?.length ? exRes.data : prev.expenses,
        closings: clRes.data?.length ? clRes.data : prev.closings,
        auditLogs: logRes.data?.length ? logRes.data : prev.auditLogs,
      }));
      setDbStatus("CONNECTED");
      showToast("Synced with Supabase PostgreSQL");
    } catch {
      setDbStatus("OFFLINE_FALLBACK");
      showToast("Supabase unreachable; using local cache", "error");
    }
  };

  useEffect(() => {
    if (supabase) syncFromSupabase();
  }, []);

  const addToCart = (dish) => {
    if (!dish.active) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.dishId === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.dishId === dish.id
            ? {
                ...item,
                qty: item.qty + 1,
                total: Number(((item.qty + 1) * item.unitPrice).toFixed(3)),
              }
            : item
        );
      }
      return [
        ...prev,
        {
          dishId: dish.id,
          name: dish.name,
          unitPrice: Number(dish.price),
          cost: Number(dish.cost || 0),
          qty: 1,
          total: Number(dish.price),
          recipe: dish.recipe || [],
        },
      ];
    });
  };

  const updateCartQty = (dishId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.dishId !== dishId) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          return {
            ...item,
            qty: nextQty,
            total: Number((nextQty * item.unitPrice).toFixed(3)),
          };
        })
        .filter(Boolean)
    );
  };

  const subtotal = useMemo(
    () => Number(cart.reduce((sum, i) => sum + i.total, 0).toFixed(3)),
    [cart]
  );

  const parsedDiscount = useMemo(() => {
    const val = Math.max(0, Number(discountInput) || 0);
    if (!isManagerOrAdmin && val > 0) return 0;
    return Math.min(val, subtotal);
  }, [discountInput, subtotal, isManagerOrAdmin]);

  const grandTotal = useMemo(
    () => Number(Math.max(0, subtotal - parsedDiscount).toFixed(3)),
    [subtotal, parsedDiscount]
  );

  const handleCompleteInvoice = async () => {
    if (cart.length === 0) {
      showToast("Add at least one dish to the invoice", "error");
      return;
    }

    let cashPaid = 0;
    let cardPaid = 0;

    if (paymentMethod === "CASH") {
      cashPaid = Number(cashTendered) || grandTotal;
      if (cashPaid < grandTotal) {
        showToast("Cash tendered is less than Grand Total", "error");
        return;
      }
    } else if (paymentMethod === "CARD") {
      cardPaid = grandTotal;
    } else if (paymentMethod === "SPLIT") {
      cashPaid = Number(splitCash) || 0;
      cardPaid = Number(splitCard) || 0;
      if (Math.abs(cashPaid + cardPaid - grandTotal) > 0.005) {
        showToast(`Split amounts must equal ${formatKWD(grandTotal)}`, "error");
        return;
      }
    }

    const nextSeq = 100 + state.invoices.length + 1;
    const invoiceNumber = `INV-2026${nextSeq}`;
    const newInvoice = {
      id: `inv-${Date.now()}`,
      invoice_number: invoiceNumber,
      created_at: new Date().toISOString(),
      cashier_name: currentUser.name,
      cashier_role: currentUser.role,
      items: cart.map(({ dishId, name, unitPrice, cost, qty, total }) => ({
        dishId,
        name,
        unitPrice,
        cost,
        qty,
        total,
      })),
      subtotal,
      discount: parsedDiscount,
      grand_total: grandTotal,
      payment_method: paymentMethod,
      cash_paid: cashPaid,
      card_paid: cardPaid,
      status: "COMPLETED",
    };

    const updatedInventory = state.inventory.map((invItem) => {
      let used = 0;
      cart.forEach((cartItem) => {
        (cartItem.recipe || []).forEach((r) => {
          if (r.ingredientId === invItem.id) {
            used += Number(r.qty) * cartItem.qty;
          }
        });
      });
      return used > 0
        ? { ...invItem, stock: Math.max(0, Number((invItem.stock - used).toFixed(3))) }
        : invItem;
    });

    setState((prev) => ({
      ...prev,
      invoices: [newInvoice, ...prev.invoices],
      inventory: updatedInventory,
    }));

    if (supabase) {
      await supabase.from("invoices").insert(newInvoice);
      for (const inv of updatedInventory) {
        await supabase
          .from("inventory_items")
          .update({ stock: inv.stock })
          .eq("id", inv.id);
      }
    }

    addAuditLog(
      "INVOICE_CREATED",
      `Created ${invoiceNumber} for ${formatKWD(grandTotal)} (${paymentMethod})`
    );
    setActiveReceipt(newInvoice);
    setCart([]);
    setDiscountInput("0.000");
    setCashTendered("");
    setSplitCash("");
    setSplitCard("");
    showToast(`Invoice ${invoiceNumber} completed`);
  };

  const handleVoidInvoice = async (inv) => {
    if (!isManagerOrAdmin) {
      showToast("Only Managers or Super Admins can void/refund invoices", "error");
      return;
    }
    const reason = prompt(`Enter reason to VOID ${inv.invoice_number}:`);
    if (!reason) return;

    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((item) =>
        item.id === inv.id
          ? { ...item, status: "VOIDED", refund_reason: reason }
          : item
      ),
    }));
    if (supabase) {
      await supabase
        .from("invoices")
        .update({ status: "VOIDED", refund_reason: reason })
        .eq("id", inv.id);
    }
    addAuditLog("INVOICE_VOIDED", `Voided ${inv.invoice_number}: ${reason}`);
    showToast(`Invoice ${inv.invoice_number} marked VOIDED`);
  };

  const analytics = useMemo(() => {
    const validInvoices = state.invoices.filter((i) => i.status !== "VOIDED");
    const todayKey = getKuwaitDateKey();
    const todayInvoices = validInvoices.filter(
      (i) => getKuwaitDateKey(i.created_at) === todayKey
    );

    const sumInvoices = (list) =>
      list.reduce((acc, i) => acc + Number(i.grand_total || 0), 0);

    const todayRevenue = sumInvoices(todayInvoices);
    const todayCash = todayInvoices.reduce((acc, i) => {
      if (i.payment_method === "CASH") return acc + Number(i.grand_total);
      if (i.payment_method === "SPLIT") return acc + Number(i.cash_paid || 0);
      return acc;
    }, 0);
    const todayCard = todayInvoices.reduce((acc, i) => {
      if (i.payment_method === "CARD") return acc + Number(i.grand_total);
      if (i.payment_method === "SPLIT") return acc + Number(i.card_paid || 0);
      return acc;
    }, 0);

    const totalRevenueAll = sumInvoices(validInvoices);
    const totalItemsSold = validInvoices.reduce(
      (acc, inv) =>
        acc + inv.items.reduce((s, item) => s + Number(item.qty || 0), 0),
      0
    );
    const avgInvoiceValue = validInvoices.length
      ? totalRevenueAll / validInvoices.length
      : 0;

    const dishMap = {};
    state.menu.forEach((d) => {
      dishMap[d.id] = {
        id: d.id,
        name: d.name,
        category: d.category,
        price: Number(d.price),
        cost: Number(d.cost || 0),
        qtySold: 0,
        revenue: 0,
        cogs: 0,
      };
    });

    validInvoices.forEach((inv) => {
      inv.items.forEach((line) => {
        const key = line.dishId || line.name;
        if (!dishMap[key]) {
          dishMap[key] = {
            id: key,
            name: line.name,
            category: "Archived",
            price: Number(line.unitPrice),
            cost: Number(line.cost || 0),
            qtySold: 0,
            revenue: 0,
            cogs: 0,
          };
        }
        dishMap[key].qtySold += Number(line.qty || 0);
        dishMap[key].revenue += Number(line.total || 0);
        dishMap[key].cogs += Number(line.cost || 0) * Number(line.qty || 0);
      });
    });

    const productPerformance = Object.values(dishMap).map((p) => {
      const grossProfit = p.revenue - p.cogs;
      const margin = p.revenue > 0 ? (grossProfit / p.revenue) * 100 : 0;
      return { ...p, grossProfit, margin };
    });

    const bestSelling = [...productPerformance].sort((a, b) => b.qtySold - a.qtySold);
    const worstSelling = [...productPerformance].sort((a, b) => a.qtySold - b.qtySold);

    const totalCOGS = productPerformance.reduce((s, p) => s + p.cogs, 0);
    const totalExpenses = state.expenses.reduce(
      (s, e) => s + Number(e.amount || 0),
      0
    );
    const grossProfitAll = totalRevenueAll - totalCOGS;
    const netProfitAll = grossProfitAll - totalExpenses;

    const empStats = state.employees.map((emp) => {
      const empInv = validInvoices.filter((i) => i.cashier_name === emp.name);
      const rev = sumInvoices(empInv);
      const cash = empInv.reduce(
        (s, i) =>
          s +
          (i.payment_method === "CASH"
            ? i.grand_total
            : i.payment_method === "SPLIT"
            ? i.cash_paid || 0
            : 0),
        0
      );
      const card = empInv.reduce(
        (s, i) =>
          s +
          (i.payment_method === "CARD"
            ? i.grand_total
            : i.payment_method === "SPLIT"
            ? i.card_paid || 0
            : 0),
        0
      );
      return {
        ...emp,
        invoiceCount: empInv.length,
        revenue: rev,
        cash,
        card,
      };
    });

    return {
      todayInvoicesCount: todayInvoices.length,
      todayRevenue,
      todayCash,
      todayCard,
      totalRevenueAll,
      totalItemsSold,
      avgInvoiceValue,
      bestSelling,
      worstSelling,
      productPerformance,
      totalCOGS,
      totalExpenses,
      grossProfitAll,
      netProfitAll,
      empStats,
    };
  }, [state]);

  const handleAddDish = async (e) => {
    e.preventDefault();
    if (!isManagerOrAdmin) return showToast("Permission denied", "error");
    if (!newDish.name || !newDish.price) return;
    const item = {
      id: `m-${Date.now()}`,
      name: newDish.name.trim(),
      category: newDish.category,
      price: Number(newDish.price),
      cost: Number(newDish.cost || 0),
      active: true,
      recipe: [],
    };
    setState((prev) => ({ ...prev, menu: [...prev.menu, item] }));
    if (supabase) await supabase.from("menu_items").insert(item);
    addAuditLog("DISH_ADDED", `Added ${item.name} (${formatKWD(item.price)})`);
    setNewDish({ name: "", category: "Main Courses", price: "", cost: "" });
    showToast("Dish added to menu");
  };

  const handleUpdateDishPrice = async (dish, nextPriceStr) => {
    if (!isAdmin) {
      return showToast("Only Super Admin can change dish prices", "error");
    }
    const nextPrice = Number(nextPriceStr);
    if (isNaN(nextPrice) || nextPrice <= 0) return;
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === dish.id ? { ...m, price: nextPrice } : m
      ),
    }));
    if (supabase) {
      await supabase
        .from("menu_items")
        .update({ price: nextPrice })
        .eq("id", dish.id);
    }
    addAuditLog(
      "PRICE_CHANGED",
      `${dish.name}: ${formatKWD(dish.price)} -> ${formatKWD(nextPrice)}`
    );
    showToast(`Updated ${dish.name} price to ${formatKWD(nextPrice)}`);
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!isManagerOrAdmin) return showToast("Permission denied", "error");
    if (!newExpense.description || !newExpense.amount) return;
    const item = {
      id: `ex-${Date.now()}`,
      date: getKuwaitDateKey(),
      category: newExpense.category,
      description: newExpense.description.trim(),
      amount: Number(newExpense.amount),
    };
    setState((prev) => ({ ...prev, expenses: [item, ...prev.expenses] }));
    if (supabase) await supabase.from("expenses").insert(item);
    addAuditLog(
      "EXPENSE_ADDED",
      `${item.category}: ${item.description} (${formatKWD(item.amount)})`
    );
    setNewExpense({ category: "Food Purchases", description: "", amount: "" });
    showToast("Expense recorded");
  };

  const handleSaveClosing = async () => {
    if (!isManagerOrAdmin) return showToast("Permission denied", "error");
    const actual = Number(actualCashCounted);
    if (isNaN(actual)) return showToast("Enter actual cash counted", "error");
    const variance = Number((actual - analytics.todayCash).toFixed(3));
    const closing = {
      id: `cl-${Date.now()}`,
      date: getKuwaitDateKey(),
      closed_by: currentUser.name,
      expected_cash: analytics.todayCash,
      actual_cash: actual,
      variance,
      total_card: analytics.todayCard,
      total_revenue: analytics.todayRevenue,
      invoice_count: analytics.todayInvoicesCount,
    };
    setState((prev) => ({ ...prev, closings: [closing, ...prev.closings] }));
    if (supabase) await supabase.from("daily_closings").insert(closing);
    addAuditLog(
      "DAILY_CLOSING",
      `Closed ${closing.date}: Expected ${formatKWD(
        closing.expected_cash
      )}, Actual ${formatKWD(actual)}, Diff ${formatKWD(variance)}`
    );
    setActualCashCounted("");
    showToast("Daily cash reconciliation saved");
  };

  const exportInvoicesCSV = () => {
    const headers = [
      "Invoice Number",
      "Date/Time (Kuwait)",
      "Cashier",
      "Payment Method",
      "Subtotal (KWD)",
      "Discount (KWD)",
      "Grand Total (KWD)",
      "Status",
    ];
    const rows = state.invoices.map((i) => [
      i.invoice_number,
      formatKuwaitDateTime(i.created_at),
      i.cashier_name,
      i.payment_method,
      i.subtotal.toFixed(3),
      i.discount.toFixed(3),
      i.grand_total.toFixed(3),
      i.status,
    ]);
    const csv =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((r) => r.join(",")).join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = `al-kookh-sales-${getKuwaitDateKey()}.csv`;
    link.click();
    showToast("Sales report exported to CSV");
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "pos", label: "POS / New Invoice", icon: ShoppingCart },
    { id: "sales", label: "All Sales", icon: Receipt },
    { id: "menu", label: "Menu Management", icon: UtensilsCrossed },
    { id: "best", label: "Best-Selling Items", icon: TrendingUp },
    { id: "worst", label: "Worst-Selling Items", icon: TrendingDown },
    { id: "analytics", label: "Sales Analytics", icon: BarChart3 },
    { id: "employees", label: "Employee Management", icon: Users },
    { id: "expenses", label: "Expenses & Profit", icon: Wallet },
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "closing", label: "Daily Closing", icon: ClipboardCheck },
    { id: "reports", label: "Reports & Export", icon: FileSpreadsheet },
    { id: "settings", label: "Settings & Audit", icon: Settings },
  ];

  const filteredMenu = state.menu.filter((d) => {
    const matchCat = posCategory === "All" || d.category === posCategory;
    const matchQ = d.name.toLowerCase().includes(posSearch.toLowerCase());
    return matchCat && matchQ;
  });

  const filteredInvoices = state.invoices.filter((inv) => {
    const today = getKuwaitDateKey();
    const invDate = getKuwaitDateKey(inv.created_at);
    if (salesFilterRange === "TODAY" && invDate !== today) return false;
    if (salesPaymentFilter !== "ALL" && inv.payment_method !== salesPaymentFilter)
      return false;
    if (
      salesSearch &&
      !inv.invoice_number.toLowerCase().includes(salesSearch.toLowerCase()) &&
      !inv.cashier_name.toLowerCase().includes(salesSearch.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 flex flex-col md:flex-row">
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium ${
            toast.type === "error" ? "bg-red-600" : "bg-emerald-700"
          }`}
        >
          {toast.msg}
        </div>
      )}

      <aside className="w-full md:w-64 bg-stone-900 text-stone-100 flex flex-col shrink-0 print:hidden">
        <div className="p-4 border-b border-stone-800">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-bold text-lg text-amber-400 tracking-tight">
                {state.settings.restaurantName}
              </h1>
              <p className="text-xs text-stone-400">Kuwait POS & RMS • KWD</p>
            </div>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                dbStatus === "CONNECTED"
                  ? "bg-emerald-900 text-emerald-300"
                  : "bg-amber-900 text-amber-300"
              }`}
            >
              {dbStatus === "CONNECTED" ? "Supabase" : "Local DB"}
            </span>
          </div>
          <div className="mt-3">
            <label className="text-[11px] text-stone-400 block mb-1">
              Active Staff / Role
            </label>
            <select
              value={currentUserId}
              onChange={(e) => setCurrentUserId(e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              {state.employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.role.replace("_", " ")})
                </option>
              ))}
            </select>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${
                  active
                    ? "bg-amber-500 text-stone-950 font-semibold"
                    : "text-stone-300 hover:bg-stone-800"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto print:p-0 print:bg-white">
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold">Executive Dashboard</h2>
                <p className="text-sm text-stone-500">
                  Live performance in KWD (Asia/Kuwait: {getKuwaitDateKey()})
                </p>
              </div>
              <button
                onClick={() => setActiveTab("pos")}
                className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-semibold px-4 py-2 rounded-xl text-sm flex items-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" /> Open POS Register
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Today's Total Sales"
                value={formatKWD(analytics.todayRevenue)}
                sub={`${analytics.todayInvoicesCount} invoices today`}
              />
              <StatCard
                title="Today's Cash Sales"
                value={formatKWD(analytics.todayCash)}
                sub="Includes cash split portion"
              />
              <StatCard
                title="Today's Card Sales"
                value={formatKWD(analytics.todayCard)}
                sub="Includes K-NET / card split"
              />
              <StatCard
                title="Avg Invoice Value"
                value={formatKWD(analytics.avgInvoiceValue)}
                sub={`${analytics.totalItemsSold} total items sold`}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200">
                <h3 className="font-semibold text-base mb-3">
                  Best-Selling Dishes
                </h3>
                <div className="space-y-2.5">
                  {analytics.bestSelling.slice(0, 5).map((d, idx) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between text-sm border-b border-stone-100 pb-2"
                    >
                      <span>
                        <strong className="text-amber-600 mr-2">
                          #{idx + 1}
                        </strong>
                        {d.name}
                      </span>
                      <span className="font-medium">
                        {d.qtySold} sold • {formatKWD(d.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200">
                <h3 className="font-semibold text-base mb-3">
                  Recent Transactions
                </h3>
                <div className="space-y-2.5">
                  {state.invoices.slice(0, 5).map((inv) => (
                    <div
                      key={inv.id}
                      onClick={() => setActiveReceipt(inv)}
                      className="flex items-center justify-between text-sm border-b border-stone-100 pb-2 cursor-pointer hover:bg-stone-50 p-1 rounded"
                    >
                      <div>
                        <span className="font-semibold">
                          {inv.invoice_number}
                        </span>{" "}
                        <span className="text-xs text-stone-500">
                          • {inv.cashier_name} • {inv.payment_method}
                        </span>
                      </div>
                      <span
                        className={`font-semibold ${
                          inv.status === "VOIDED"
                            ? "line-through text-red-500"
                            : "text-emerald-700"
                        }`}
                      >
                        {formatKWD(inv.grand_total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "pos" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search dishes..."
                    value={posSearch}
                    onChange={(e) => setPosSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm"
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setPosCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                        posCategory === cat
                          ? "bg-stone-900 text-white"
                          : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredMenu.map((dish) => (
                  <button
                    key={dish.id}
                    disabled={!dish.active}
                    onClick={() => addToCart(dish)}
                    className={`text-left bg-white p-4 rounded-2xl border transition flex flex-col justify-between ${
                      dish.active
                        ? "border-stone-200 hover:border-amber-500 shadow-sm active:scale-[0.99]"
                        : "opacity-50 cursor-not-allowed border-stone-200"
                    }`}
                  >
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
                        {dish.category}
                      </span>
                      <h4 className="font-semibold text-sm mt-1">
                        {dish.name}
                      </h4>
                    </div>
                    <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between">
                      <span className="font-bold text-amber-700 text-sm">
                        {formatKWD(dish.price)}
                      </span>
                      <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-medium">
                        + Add
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-stone-200 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-bold text-lg border-b border-stone-100 pb-3">
                  Current Invoice
                </h3>
                {cart.length === 0 ? (
                  <p className="text-sm text-stone-400 py-10 text-center">
                    Select dishes on the left to start an invoice.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-100 max-h-72 overflow-y-auto mt-2">
                    {cart.map((item) => (
                      <div
                        key={item.dishId}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-stone-500">
                            {formatKWD(item.unitPrice)} each
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateCartQty(item.dishId, -1)}
                            className="p-1 rounded bg-stone-100 hover:bg-stone-200"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.dishId, 1)}
                            className="p-1 rounded bg-stone-100 hover:bg-stone-200"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-right font-semibold text-sm w-20">
                          {formatKWD(item.total)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-stone-200 pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Subtotal</span>
                  <span className="font-semibold">{formatKWD(subtotal)}</span>
                </div>

                {isManagerOrAdmin && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-500">Discount (KWD)</span>
                    <input
                      type="number"
                      step="0.050"
                      value={discountInput}
                      onChange={(e) => setDiscountInput(e.target.value)}
                      className="w-28 px-2 py-1 border border-stone-300 rounded-lg text-right text-sm"
                    />
                  </div>
                )}

                <div className="flex justify-between text-lg font-bold pt-1 border-t border-stone-100">
                  <span>Grand Total</span>
                  <span className="text-emerald-700">
                    {formatKWD(grandTotal)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  {["CASH", "CARD", "SPLIT"].map((m) => (
                    <button
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2 rounded-xl text-xs font-bold border ${
                        paymentMethod === m
                          ? "bg-stone-900 text-white border-stone-900"
                          : "bg-stone-50 text-stone-700 border-stone-200"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {paymentMethod === "CASH" && (
                  <input
                    type="number"
                    step="0.250"
                    placeholder={`Cash received (min ${grandTotal.toFixed(3)})`}
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                  />
                )}

                {paymentMethod === "SPLIT" && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.050"
                      placeholder="Cash KWD"
                      value={splitCash}
                      onChange={(e) => setSplitCash(e.target.value)}
                      className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                    />
                    <input
                      type="number"
                      step="0.050"
                      placeholder="Card KWD"
                      value={splitCard}
                      onChange={(e) => setSplitCard(e.target.value)}
                      className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                    />
                  </div>
                )}

                <button
                  onClick={handleCompleteInvoice}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm shadow"
                >
                  Complete & Generate Receipt
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "sales" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-bold">Complete Sales History</h2>
              <button
                onClick={exportInvoicesCSV}
                className="bg-stone-900 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-stone-200 flex flex-wrap gap-3">
              <input
                type="text"
                placeholder="Search invoice # or staff..."
                value={salesSearch}
                onChange={(e) => setSalesSearch(e.target.value)}
                className="px-3 py-1.5 border border-stone-300 rounded-lg text-sm"
              />
              <select
                value={salesFilterRange}
                onChange={(e) => setSalesFilterRange(e.target.value)}
                className="px-3 py-1.5 border border-stone-300 rounded-lg text-sm"
              >
                <option value="ALL">All Dates</option>
                <option value="TODAY">Today (Kuwait)</option>
              </select>
              <select
                value={salesPaymentFilter}
                onChange={(e) => setSalesPaymentFilter(e.target.value)}
                className="px-3 py-1.5 border border-stone-300 rounded-lg text-sm"
              >
                <option value="ALL">All Payments</option>
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="SPLIT">Split</option>
              </select>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="p-3">Invoice #</th>
                    <th className="p-3">Date / Time</th>
                    <th className="p-3">Staff</th>
                    <th className="p-3">Payment</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-stone-50">
                      <td className="p-3 font-semibold">{inv.invoice_number}</td>
                      <td className="p-3 text-xs text-stone-600">
                        {formatKuwaitDateTime(inv.created_at)}
                      </td>
                      <td className="p-3">{inv.cashier_name}</td>
                      <td className="p-3">{inv.payment_method}</td>
                      <td className="p-3 font-bold">
                        {formatKWD(inv.grand_total)}
                      </td>
                      <td className="p-3">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                            inv.status === "VOIDED"
                              ? "bg-red-100 text-red-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="p-3 flex gap-2">
                        <button
                          onClick={() => setActiveReceipt(inv)}
                          className="text-xs bg-stone-100 hover:bg-stone-200 px-2.5 py-1 rounded-lg font-medium"
                        >
                          Receipt
                        </button>
                        {isManagerOrAdmin && inv.status !== "VOIDED" && (
                          <button
                            onClick={() => handleVoidInvoice(inv)}
                            className="text-xs bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 rounded-lg font-medium"
                          >
                            Void
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "menu" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Menu & Dish Management</h2>
            {isManagerOrAdmin ? (
              <form
                onSubmit={handleAddDish}
                className="bg-white p-4 rounded-2xl border border-stone-200 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  placeholder="Dish name"
                  value={newDish.name}
                  onChange={(e) =>
                    setNewDish({ ...newDish, name: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                  required
                />
                <select
                  value={newDish.category}
                  onChange={(e) =>
                    setNewDish({ ...newDish, category: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.050"
                  placeholder="Price (KWD)"
                  value={newDish.price}
                  onChange={(e) =>
                    setNewDish({ ...newDish, price: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                  required
                />
                <input
                  type="number"
                  step="0.050"
                  placeholder="Cost (KWD)"
                  value={newDish.cost}
                  onChange={(e) =>
                    setNewDish({ ...newDish, cost: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-xl text-sm py-2"
                >
                  + Add Dish
                </button>
              </form>
            ) : (
              <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-xl">
                View-only mode for Cashiers. Switch to Manager or Super Admin to edit menu items.
              </p>
            )}

            <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="p-3">Dish</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price (KWD)</th>
                    <th className="p-3">Cost (KWD)</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {state.menu.map((dish) => (
                    <tr key={dish.id}>
                      <td className="p-3 font-semibold">{dish.name}</td>
                      <td className="p-3">{dish.category}</td>
                      <td className="p-3">
                        {isAdmin ? (
                          <input
                            type="number"
                            step="0.050"
                            defaultValue={dish.price.toFixed(3)}
                            onBlur={(e) =>
                              handleUpdateDishPrice(dish, e.target.value)
                            }
                            className="w-24 px-2 py-1 border border-stone-300 rounded-lg text-sm"
                          />
                        ) : (
                          formatKWD(dish.price)
                        )}
                      </td>
                      <td className="p-3">{formatKWD(dish.cost)}</td>
                      <td className="p-3">
                        <button
                          disabled={!isManagerOrAdmin}
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              menu: prev.menu.map((m) =>
                                m.id === dish.id
                                  ? { ...m, active: !m.active }
                                  : m
                              ),
                            }))
                          }
                          className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                            dish.active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-stone-200 text-stone-600"
                          }`}
                        >
                          {dish.active ? "Active" : "Inactive"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {(activeTab === "best" ||
          activeTab === "worst" ||
          activeTab === "analytics") && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">
              {activeTab === "best"
                ? "Best-Selling Items"
                : activeTab === "worst"
                ? "Worst-Selling Items"
                : "Product Performance & Profit Margins"}
            </h2>
            <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="p-3">Dish</th>
                    <th className="p-3">Qty Sold</th>
                    <th className="p-3">Revenue</th>
                    <th className="p-3">Est. COGS</th>
                    <th className="p-3">Gross Profit</th>
                    <th className="p-3">Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {(activeTab === "worst"
                    ? analytics.worstSelling
                    : analytics.bestSelling
                  ).map((p) => (
                    <tr key={p.id}>
                      <td className="p-3 font-semibold">{p.name}</td>
                      <td className="p-3">{p.qtySold}</td>
                      <td className="p-3 font-medium">
                        {formatKWD(p.revenue)}
                      </td>
                      <td className="p-3">{formatKWD(p.cogs)}</td>
                      <td className="p-3 text-emerald-700 font-semibold">
                        {formatKWD(p.grossProfit)}
                      </td>
                      <td className="p-3">{p.margin.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "employees" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Employee Sales & Roles</h2>
            <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Invoices</th>
                    <th className="p-3">Cash Sales</th>
                    <th className="p-3">Card Sales</th>
                    <th className="p-3">Total Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {analytics.empStats.map((emp) => (
                    <tr key={emp.id}>
                      <td className="p-3 font-semibold">{emp.name}</td>
                      <td className="p-3">{emp.role}</td>
                      <td className="p-3">{emp.invoiceCount}</td>
                      <td className="p-3">{formatKWD(emp.cash)}</td>
                      <td className="p-3">{formatKWD(emp.card)}</td>
                      <td className="p-3 font-bold text-emerald-700">
                        {formatKWD(emp.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "expenses" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Expenses & Net Profit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <StatCard
                title="Total Revenue"
                value={formatKWD(analytics.totalRevenueAll)}
              />
              <StatCard
                title="Cost of Goods Sold"
                value={formatKWD(analytics.totalCOGS)}
              />
              <StatCard
                title="Operating Expenses"
                value={formatKWD(analytics.totalExpenses)}
              />
              <StatCard
                title="Net Profit"
                value={formatKWD(analytics.netProfitAll)}
              />
            </div>

            {isManagerOrAdmin && (
              <form
                onSubmit={handleAddExpense}
                className="bg-white p-4 rounded-2xl border border-stone-200 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <select
                  value={newExpense.category}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, category: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                >
                  <option>Food Purchases</option>
                  <option>Staff Expenses</option>
                  <option>Rent</option>
                  <option>Electricity</option>
                  <option>Other Operating Costs</option>
                </select>
                <input
                  type="text"
                  placeholder="Expense description"
                  value={newExpense.description}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, description: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                  required
                />
                <input
                  type="number"
                  step="0.050"
                  placeholder="Amount (KWD)"
                  value={newExpense.amount}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, amount: e.target.value })
                  }
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                  required
                />
                <button
                  type="submit"
                  className="bg-stone-900 text-white font-semibold rounded-xl text-sm py-2"
                >
                  + Record Expense
                </button>
              </form>
            )}

            <div className="bg-white rounded-2xl border border-stone-200 divide-y divide-stone-100">
              {state.expenses.map((ex) => (
                <div
                  key={ex.id}
                  className="p-3.5 flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="font-semibold">{ex.category}</span> —{" "}
                    <span className="text-stone-600">{ex.description}</span>
                    <span className="text-xs text-stone-400 ml-2">
                      ({ex.date})
                    </span>
                  </div>
                  <span className="font-bold text-red-600">
                    -{formatKWD(ex.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "inventory" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">
              Inventory & Auto-Recipe Deduction
            </h2>
            <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="p-3">Ingredient</th>
                    <th className="p-3">Current Stock</th>
                    <th className="p-3">Min Alert</th>
                    <th className="p-3">Unit Cost</th>
                    <th className="p-3">Supplier</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {state.inventory.map((inv) => {
                    const low = inv.stock <= inv.min_stock;
                    return (
                      <tr key={inv.id}>
                        <td className="p-3 font-semibold">{inv.name}</td>
                        <td className="p-3">
                          {inv.stock} {inv.unit}
                        </td>
                        <td className="p-3">
                          {inv.min_stock} {inv.unit}
                        </td>
                        <td className="p-3">{formatKWD(inv.unit_cost)}</td>
                        <td className="p-3">{inv.supplier}</td>
                        <td className="p-3">
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                              low
                                ? "bg-red-100 text-red-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {low ? "Low Stock" : "Healthy"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "closing" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">
              Daily Cash & Card Reconciliation
            </h2>
            <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4 max-w-xl">
              <div className="flex justify-between text-sm">
                <span>Expected Cash Balance (Today)</span>
                <span className="font-bold">
                  {formatKWD(analytics.todayCash)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Total Card Sales (Today)</span>
                <span className="font-bold">
                  {formatKWD(analytics.todayCard)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Total Revenue (Today)</span>
                <span className="font-bold text-emerald-700">
                  {formatKWD(analytics.todayRevenue)}
                </span>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600 block mb-1">
                  Actual Cash Counted in Drawer (KWD)
                </label>
                <input
                  type="number"
                  step="0.050"
                  value={actualCashCounted}
                  onChange={(e) => setActualCashCounted(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                  placeholder="0.000"
                />
              </div>
              <button
                onClick={handleSaveClosing}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm"
              >
                Save Daily Closing Record
              </button>
            </div>

            {state.closings.length > 0 && (
              <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2">
                <h3 className="font-semibold text-sm">Saved Closings</h3>
                {state.closings.map((c) => (
                  <div
                    key={c.id}
                    className="text-xs flex justify-between border-b border-stone-100 py-2"
                  >
                    <span>
                      {c.date} by {c.closed_by} • Expected:{" "}
                      {formatKWD(c.expected_cash)} / Actual:{" "}
                      {formatKWD(c.actual_cash)}
                    </span>
                    <span className="font-bold">
                      Diff: {formatKWD(c.variance)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "reports" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Reports & Export</h2>
            <div className="bg-white p-5 rounded-2xl border border-stone-200 flex flex-wrap gap-3">
              <button
                onClick={exportInvoicesCSV}
                className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
              >
                <Download className="w-4 h-4" /> Download Sales CSV (Excel)
              </button>
              <button
                onClick={() => window.print()}
                className="bg-stone-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
              >
                <Printer className="w-4 h-4" /> Print Current View / PDF
              </button>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Settings & Security Audit Log</h2>
              {supabase && (
                <button
                  onClick={syncFromSupabase}
                  className="bg-stone-900 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Sync Supabase
                </button>
              )}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-stone-500">
                  Thermal Printer Paper Width
                </label>
                <select
                  value={state.settings.printerWidth}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        printerWidth: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                >
                  <option value="80mm">80mm Thermal Receipt</option>
                  <option value="58mm">58mm Thermal Receipt</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-500">
                  Branch & Timezone
                </label>
                <p className="mt-2 text-sm font-medium">
                  {state.settings.branch} (Asia/Kuwait)
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2">
              <h3 className="font-semibold text-sm">Audit Trail</h3>
              {state.auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="text-xs border-b border-stone-100 py-2 flex flex-wrap justify-between gap-2"
                >
                  <span>
                    <strong>[{log.action}]</strong> {log.details} —{" "}
                    <span className="text-stone-500">
                      {log.actor} ({log.role})
                    </span>
                  </span>
                  <span className="text-stone-400">
                    {formatKuwaitDateTime(log.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeReceipt && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 print:static print:bg-transparent print:p-0">
            <div
              className={`bg-white rounded-2xl p-5 shadow-xl border border-stone-200 ${
                state.settings.printerWidth === "58mm"
                  ? "w-[260px]"
                  : "w-[360px]"
              }`}
            >
              <div className="text-center border-b border-dashed border-stone-300 pb-3">
                <h3 className="font-bold text-base">
                  {state.settings.restaurantName}
                </h3>
                <p className="text-[11px] text-stone-500">
                  {state.settings.branch}
                </p>
                <p className="text-[11px] mt-1 font-mono">
                  {activeReceipt.invoice_number}
                </p>
                <p className="text-[10px] text-stone-500">
                  {formatKuwaitDateTime(activeReceipt.created_at)}
                </p>
                <p className="text-[11px]">
                  Staff: {activeReceipt.cashier_name}
                </p>
              </div>

              <div className="py-3 space-y-1.5 text-xs border-b border-dashed border-stone-300">
                {activeReceipt.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {item.qty}x {item.name}
                    </span>
                    <span className="font-mono">{formatKWD(item.total)}</span>
                  </div>
                ))}
              </div>

              <div className="py-3 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono">
                    {formatKWD(activeReceipt.subtotal)}
                  </span>
                </div>
                {activeReceipt.discount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Discount</span>
                    <span className="font-mono">
                      -{formatKWD(activeReceipt.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm pt-1">
                  <span>Grand Total</span>
                  <span className="font-mono">
                    {formatKWD(activeReceipt.grand_total)}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-stone-500 pt-1">
                  <span>Payment: {activeReceipt.payment_method}</span>
                  <span>Status: {activeReceipt.status}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="flex-1 bg-stone-900 text-white py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Receipt
                </button>
                <button
                  onClick={() => setActiveReceipt(null)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ title, value, sub }) {
  return (
    <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
      <p className="text-xs text-stone-500 font-medium">{title}</p>
      <p className="text-xl font-bold mt-1 text-stone-900">{value}</p>
      {sub && <p className="text-xs text-stone-400 mt-1">{sub}</p>}
    </div>
  );
}
