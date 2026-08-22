import React, { useState } from 'react';
import {
  Wallet,
  TrendingDown,
  PieChart as PieIcon,
  Plus,
  Trash2,
  DollarSign,
  Lightbulb,
  Receipt,
  ArrowUpRight,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';
import { TripPlan, Expense } from '../types';

interface BudgetPlannerProps {
  tripPlan: TripPlan;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

export const BudgetPlanner: React.FC<BudgetPlannerProps> = ({
  tripPlan,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Expense['category']>('Food');
  const [amount, setAmount] = useState<string>('');
  const [notes, setNotes] = useState('');

  const totalBudget = tripPlan.totalBudget || 1000;
  const totalSpent = tripPlan.expenses.reduce((sum, e) => sum + e.amount, 0);
  const remainingBudget = Math.max(0, totalBudget - totalSpent);
  const spentPercent = Math.min(100, Math.round((totalSpent / totalBudget) * 100));

  // Category breakdown calculation for Recharts
  const categoryTotals: Record<string, number> = {};
  tripPlan.expenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const pieData = Object.keys(categoryTotals).map((cat) => ({
    name: cat,
    value: categoryTotals[cat],
  }));

  const COLORS = ['#0d9488', '#06b6d4', '#f59e0b', '#6366f1', '#ec4899', '#10b981'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || Number(amount) <= 0) return;

    onAddExpense({
      title,
      category,
      amount: Number(amount),
      currency: tripPlan.currency,
      date: new Date().toISOString().split('T')[0],
      notes,
    });

    setTitle('');
    setAmount('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Overview Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Budget Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Trip Budget
            </span>
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white mt-2 font-display">
            {tripPlan.currency} {totalBudget.toLocaleString()}
          </div>
          <span className="text-[11px] text-teal-400 mt-1 block">Allocated Fund Limit</span>
        </div>

        {/* Total Spent Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Logged Expenses
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white mt-2 font-display">
            {tripPlan.currency} {totalSpent.toLocaleString()}
          </div>
          <span className="text-[11px] text-amber-400 mt-1 block">
            {spentPercent}% of total budget used
          </span>
        </div>

        {/* Remaining Budget Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Remaining Fund
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-2 font-display">
            {tripPlan.currency} {remainingBudget.toLocaleString()}
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                spentPercent > 85 ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${spentPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Budget Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recharts Visualization & AI Tips */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                <PieIcon className="w-4 h-4 text-teal-400" />
                <span>Expense Category Distribution</span>
              </h3>
            </div>

            {pieData.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} (${(percent * 100).toFixed(0)}%)`
                      }
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#f8fafc',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500 text-xs">
                No expense entries yet. Log an expense on the right to see visual insights!
              </div>
            )}
          </div>

          {/* AI Cost Savings Tips */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3 font-display">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              <span>AI Budget Savings Suggestions</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="font-semibold text-teal-300">Local Transport Pass</div>
                <p className="text-slate-400 mt-1">
                  Purchase a 3-Day Metro Pass to save up to 30% compared to individual taxi fares.
                </p>
              </div>
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="font-semibold text-amber-300">Monuments Combo Ticket</div>
                <p className="text-slate-400 mt-1">
                  Buy Heritage Combo permits at Durbar Square to cover 4 museum entries in 1 ticket.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Log Expense Form & History */}
        <div className="space-y-6">
          {/* Add Expense Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-400" />
              <span>Log New Expense</span>
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Expense Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dinner at Garden of Dreams"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  >
                    <option value="Food">Food</option>
                    <option value="Hotel">Hotel</option>
                    <option value="Transport">Transport</option>
                    <option value="Tickets">Tickets</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Misc">Misc</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Amount ({tripPlan.currency})
                  </label>
                  <input
                    type="number"
                    placeholder="35"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-xs font-bold bg-teal-500 text-slate-950 rounded-xl hover:bg-teal-400 transition-all shadow-md shadow-teal-500/20"
              >
                Save Expense
              </button>
            </form>
          </div>

          {/* Expense Log History List */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Recent Expense Records ({tripPlan.expenses.length})
            </h3>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {tripPlan.expenses.map((e) => (
                <div
                  key={e.id}
                  className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-white">{e.title}</div>
                    <div className="text-[10px] text-slate-400">
                      {e.category} • {e.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-400">
                      {e.currency} {e.amount}
                    </span>
                    <button
                      onClick={() => onDeleteExpense(e.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
