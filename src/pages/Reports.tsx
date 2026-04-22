import React, { useState, useEffect, useMemo } from 'react';
import { getSales, getExpenses, type Sale, type Expense } from '../lib/api';
import { FileText, Download, Calendar, Filter } from 'lucide-react';
import { format, parseISO, subDays, startOfYear } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Reports() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [periodFilter, setPeriodFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    Promise.all([getSales(), getExpenses()])
      .then(([salesData, expensesData]) => {
        setSales(salesData || []);
        setExpenses(expensesData || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const availableMonths = useMemo(() => {
    const dates = [...sales.map(s => s.date), ...expenses.map(e => e.date)];
    const months = new Set(dates.map(d => d.substring(0, 7))); // "YYYY-MM"
    return Array.from(months).sort().reverse(); // newest first
  }, [sales, expenses]);

  const transactions = useMemo(() => {
    let list: any[] = [];
    
    if (typeFilter === 'all' || typeFilter === 'income') {
      list = [...list, ...sales.map(s => ({
        id: s.id,
        date: s.date,
        description: s.description || s.client || 'Venda',
        type: 'income',
        amount: s.net_amount, // Or gross, depending on how users want to see
        gross: s.gross_amount,
        tags: s.taxes_applied?.map((t: any) => t.name).join(', ') || 'N/A'
      }))];
    }

    if (typeFilter === 'all' || typeFilter === 'expense') {
      list = [...list, ...expenses.map(e => ({
        id: e.id,
        date: e.date,
        description: e.description || 'Despesa',
        type: 'expense',
        amount: e.amount,
        gross: null,
        tags: 'N/A'
      }))];
    }

    // Sort by date descending
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Apply strict date filtering
    const today = new Date();
    let startDateStr = '';

    if (periodFilter === '7d') startDateStr = format(subDays(today, 7), 'yyyy-MM-dd');
    else if (periodFilter === '30d') startDateStr = format(subDays(today, 30), 'yyyy-MM-dd');
    else if (periodFilter === 'current_year') startDateStr = format(startOfYear(today), 'yyyy-MM-dd');
    
    if (startDateStr) {
      list = list.filter(t => t.date >= startDateStr);
    } else if (periodFilter !== 'all') {
      // YYYY-MM
      list = list.filter(t => t.date.startsWith(periodFilter));
    }

    return list;
  }, [sales, expenses, periodFilter, typeFilter]);

  const totals = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, net: income - expense };
  }, [transactions]);

  const exportCSV = () => {
    const headers = ['Data', 'Tipo', 'Descrição', 'Valor Liquido', 'Taxas Aplicadas'];
    const rows = transactions.map(t => [
      t.date,
      t.type === 'income' ? 'Receita' : 'Despesa',
      t.description,
      t.amount.toFixed(2),
      t.tags
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `relatorio_${format(new Date(), 'yyyyMMdd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <div className="p-8 text-slate-500 animate-pulse">Carregando relatórios...</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 m-0">Relatórios Base</h1>
          <p className="text-slate-500 text-sm mt-1">Gere extratos e acompanhe as movimentações por período.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-lg shadow-sm">
            <Filter size={16} className="text-slate-400" />
            <select 
              className="text-sm border-none bg-transparent font-medium text-slate-700 focus:outline-none focus:ring-0 cursor-pointer"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">Todas as Movimentações</option>
              <option value="income">Apenas Receitas</option>
              <option value="expense">Apenas Despesas</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-lg shadow-sm">
            <Calendar size={16} className="text-slate-400" />
            <select 
              className="text-sm border-none bg-transparent font-medium text-slate-700 focus:outline-none focus:ring-0 cursor-pointer"
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
            >
              <option value="all">Todo o período</option>
              <optgroup label="Filtros Rápidos">
                <option value="7d">Últimos 7 dias</option>
                <option value="30d">Últimos 30 dias</option>
                <option value="current_year">Este Ano</option>
              </optgroup>
              {availableMonths.length > 0 && (
                <optgroup label="Meses Específicos">
                  {availableMonths.map(month => {
                    const date = parseISO(`${month}-01T12:00:00Z`);
                    const label = format(date, "MMMM 'de' yyyy", { locale: ptBR });
                    return <option key={month} value={month}>{label.charAt(0).toUpperCase() + label.slice(1)}</option>
                  })}
                </optgroup>
              )}
            </select>
          </div>

          <button 
            onClick={exportCSV}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer"
          >
            <Download size={16} />
            Exportar CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="text-sm text-slate-500 mb-1">Total Entradas (Filtrado)</div>
          <div className="text-2xl font-bold text-emerald-600">
            {totals.income.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="text-sm text-slate-500 mb-1">Total Saídas (Filtrado)</div>
          <div className="text-2xl font-bold text-red-600">
            {totals.expense.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </div>
        </div>
        <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm flex flex-col">
          <div className="text-sm text-slate-400 mb-1">Saldo Final do Período</div>
          <div className={`text-2xl font-bold ${totals.net >= 0 ? 'text-white' : 'text-red-400'}`}>
            {totals.net.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </div>
        </div>
      </div>

      <div className="bg-white border text-left border-slate-200 rounded-xl shadow-sm overflow-hidden mt-6">
        <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <FileText size={18} className="text-slate-500" />
            Extrato de Movimentações
          </h2>
          <span className="text-xs font-medium bg-slate-200 text-slate-600 px-2 py-1 rounded-full">
            {transactions.length} registros
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white border-b border-slate-200 text-slate-500 uppercase text-[11px] tracking-wider">
              <tr>
                <th className="px-5 py-3 font-medium">Data</th>
                <th className="px-5 py-3 font-medium">Tipo</th>
                <th className="px-5 py-3 font-medium">Descrição</th>
                <th className="px-5 py-3 font-medium text-right">Valor Líquido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                    Nenhuma movimentação encontrada para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={`${t.type}-${t.id}`} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="text-slate-600">{format(parseISO(t.date), 'dd/MM/yyyy')}</div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        t.type === 'income' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {t.type === 'income' ? 'Receita' : 'Despesa'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-slate-800">{t.description}</div>
                      {t.type === 'income' && t.tags && t.tags !== 'N/A' && (
                        <div className="text-[11px] text-slate-400 mt-0.5">Taxas: {t.tags}</div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className={`font-semibold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {t.type === 'income' ? '+ ' : '- '}
                        {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
