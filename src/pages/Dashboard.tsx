import React, { useState, useEffect, useMemo } from 'react';
import { getSales, getExpenses, type Sale, type Expense } from '../lib/api';
import { Wallet, TrendingUp, TrendingDown, DollarSign, Calendar, Calculator, ArrowRight, Info } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';
import { format, parseISO, subDays, startOfYear } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Dashboard() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [periodFilter, setPeriodFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'income', 'expense'

  useEffect(() => {
    Promise.all([getSales(), getExpenses()]).then(([salesData, expensesData]) => {
      setSales(salesData || []);
      setExpenses(expensesData || []);
    }).catch(err => {
      console.error("Dashboard error:", err);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const availableMonths = useMemo(() => {
    const dates = [...sales.map(s => s.date), ...expenses.map(e => e.date)];
    const months = new Set(dates.map(d => d.substring(0, 7))); // "YYYY-MM"
    return Array.from(months).sort().reverse(); // newest first
  }, [sales, expenses]);

  const filteredData = useMemo(() => {
    let currentSales = typeFilter === 'expense' ? [] : sales;
    let currentExpenses = typeFilter === 'income' ? [] : expenses;

    if (periodFilter === 'all') return { sales: currentSales, expenses: currentExpenses };
    
    const today = new Date();
    let startDateStr = '';

    if (periodFilter === '7d') {
      startDateStr = format(subDays(today, 7), 'yyyy-MM-dd');
    } else if (periodFilter === '30d') {
      startDateStr = format(subDays(today, 30), 'yyyy-MM-dd');
    } else if (periodFilter === 'current_year') {
      startDateStr = format(startOfYear(today), 'yyyy-MM-dd');
    }

    if (startDateStr) {
      return {
        sales: currentSales.filter(s => s.date >= startDateStr),
        expenses: currentExpenses.filter(e => e.date >= startDateStr)
      };
    }

    // Default: specific month filter "YYYY-MM"
    return {
      sales: currentSales.filter(s => s.date.startsWith(periodFilter)),
      expenses: currentExpenses.filter(e => e.date.startsWith(periodFilter))
    };
  }, [sales, expenses, periodFilter, typeFilter]);

  const metrics = useMemo(() => {
    const fsales = filteredData.sales;
    const fexp = filteredData.expenses;
    const totalGross = fsales.reduce((acc, s) => acc + s.gross_amount, 0);
    const totalNet = fsales.reduce((acc, s) => acc + s.net_amount, 0);
    const totalTaxes = totalGross - totalNet;
    const totalExpenses = fexp.reduce((acc, e) => acc + e.amount, 0);
    const realProfit = totalNet - totalExpenses;

    return { totalGross, totalNet, totalTaxes, totalExpenses, realProfit, margin: totalGross > 0 ? (realProfit / totalGross) * 100 : 0 };
  }, [filteredData]);

  // Transform data for chart: group by month (always show all data or filtered?)
  // Actually, the chart shows trend over time, it's better to always show historical or last 6 months.
  // If a specific month is selected, the chart might just be one dot. Let's keep the chart showing all data, or filtered to year if we had year filters.
  // Let's make chart obey the filter if it's "all". If a specific month is selected, maybe show daily trend?
  // Let's stick to simple: chart always shows monthly trend of all data so user sees evolution.
  const chartData = useMemo(() => {
    // We will use filteredData instead of raw sales/expenses so the chart updates with time filters too
    const fsales = filteredData.sales;
    const fexp = filteredData.expenses;
    const allDates = [...fsales.map(s => s.date), ...fexp.map(e => e.date)];
    
    if (allDates.length === 0) return [];
    
    // Simplification for the example: just sum by month-year
    const monthlyMap: Record<string, { month: string, receitas: number, despesas: number }> = {};
    
    if (typeFilter !== 'expense') {
      fsales.forEach(s => {
        const month = s.date.substring(0, 7); // yyyy-MM
        if (!monthlyMap[month]) monthlyMap[month] = { month, receitas: 0, despesas: 0 };
        monthlyMap[month].receitas += s.net_amount; // Use net amount for charting realistic revenue
      });
    }

    if (typeFilter !== 'income') {
      fexp.forEach(e => {
        const month = e.date.substring(0, 7);
        if (!monthlyMap[month]) monthlyMap[month] = { month, receitas: 0, despesas: 0 };
        monthlyMap[month].despesas += e.amount;
      });
    }

    return Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredData, typeFilter]);

  const pieData = useMemo(() => {
    return [
      { name: 'Lucro Líquido Real', value: metrics.realProfit > 0 ? metrics.realProfit : 0, color: '#10b981' }, 
      { name: 'Despesas Gerais', value: metrics.totalExpenses, color: '#ef4444' }, 
      { name: 'Taxas Retidas', value: metrics.totalTaxes, color: '#f59e0b' },
    ].filter(item => item.value > 0);
  }, [metrics]);

  const topSales = useMemo(() => {
    return [...filteredData.sales]
      .sort((a, b) => b.gross_amount - a.gross_amount)
      .slice(0, 5)
      .map(s => ({
         name: s.description || s.client || 'Venda',
         value: s.net_amount
      }));
  }, [filteredData.sales]);

  const topExpenses = useMemo(() => {
    return [...filteredData.expenses]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
      .map(e => ({
         name: e.description || 'Sem descrição',
         value: e.amount
      }));
  }, [filteredData.expenses]);

  const topComparisonData = useMemo(() => {
    const maxLen = Math.max(topSales.length, topExpenses.length);
    const data = [];
    for (let i = 0; i < maxLen; i++) {
        data.push({
            rank: `${i + 1}º`,
            receita: topSales[i]?.value || 0,
            receita_nome: topSales[i]?.name || '-',
            despesa: topExpenses[i]?.value || 0,
            despesa_nome: topExpenses[i]?.name || '-',
        });
    }
    return data;
  }, [topSales, topExpenses]);

  if (loading) {
    return <div className="animate-pulse flex p-8 text-slate-500">Carregando métricas do negócio...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 m-0">Visão Geral do Negócio</h1>
          <p className="text-slate-500 text-sm mt-1">Acompanhe suas finanças e entenda sua lucratividade</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-2 rounded-lg shadow-sm">
            <TrendingUp size={16} className="text-slate-400" />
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
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 relative">
        {/* Card 1: Faturamento Bruto (Receitas) */}
        {(typeFilter === 'all' || typeFilter === 'income') && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col flex-1 relative overflow-hidden group hover:border-slate-300 transition-colors">
            <div className="text-[13px] font-medium text-slate-500 mb-2 flex items-center gap-1.5"><Wallet size={14}/> Total Bruto (Receitas)</div>
            <div className="text-2xl font-bold text-slate-800">
               {metrics.totalGross.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
            <div className="text-[11px] text-slate-400 mt-2 leading-tight">
               Tudo o que seus clientes pagaram.
            </div>
          </div>
        )}

        {/* Card 2: Despesas */}
        {(typeFilter === 'all' || typeFilter === 'expense') && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col flex-1 relative overflow-hidden group hover:border-slate-300 transition-colors">
            <div className="text-[13px] font-medium text-slate-500 mb-2 flex items-center gap-1.5 text-red-600"><TrendingDown size={14}/> (-) Suas Despesas</div>
            <div className="text-2xl font-bold text-red-600">
               {metrics.totalExpenses.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
            <div className="text-[11px] text-slate-400 mt-2 leading-tight">
               Custos variáveis e fixos do seu negócio.
            </div>
          </div>
        )}

        {/* Card 3: Taxas / Adquirentes */}
        {(typeFilter === 'all' || typeFilter === 'income') && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col flex-1 relative overflow-hidden group hover:border-slate-300 transition-colors">
            <div className="text-[13px] font-medium text-slate-500 mb-2 flex items-center gap-1.5 text-amber-600"><TrendingDown size={14}/> (-) Taxas / Adquirentes</div>
            <div className="text-2xl font-bold text-amber-500">
               {metrics.totalTaxes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
            <div className="text-[11px] text-slate-400 mt-2 leading-tight">
               Descontos retidos pelas plataformas.
            </div>
          </div>
        )}

        {/* Card 4: Lucro Real (Only shown if 'all' is selected since it's a mix) */}
        {typeFilter === 'all' && (
           <div className="bg-emerald-500 p-5 rounded-xl border border-emerald-600 flex flex-col flex-1 shadow-lg shadow-emerald-500/20 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
               <DollarSign size={64} />
            </div>
            <div className="text-[13px] font-semibold text-emerald-50 mb-2 flex items-center gap-1.5 z-10">(=) Lucro Líquido Real</div>
            <div className="text-2xl font-bold text-white z-10">
               {metrics.realProfit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
            <div className="text-[12px] font-medium text-emerald-100 mt-2 leading-tight z-10 flex items-center gap-1">
               Margem de {metrics.margin.toFixed(1)}% <Info size={12} className="opacity-80" title="Percentual que sobra livre em relação ao que você vende."/>
            </div>
          </div>
        )}
      </div>

      {chartData.length > 0 && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 hidden sm:block">
            <h3 className="text-lg font-bold text-gray-900 mb-6">
              {typeFilter === 'all' && "Receitas Líquidas vs Despesas"}
              {typeFilter === 'income' && "Acompanhamento de Receitas"}
              {typeFilter === 'expense' && "Acompanhamento de Despesas"}
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorReceitas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorDespesas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} tickFormatter={(value) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })} width={80} />
                  <Tooltip 
                    formatter={(value: number) => [value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), '']}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  {(typeFilter === 'all' || typeFilter === 'income') && (
                    <Area type="monotone" dataKey="receitas" name="Receita Líquida" stroke="#16a34a" strokeWidth={2} fillOpacity={1} fill="url(#colorReceitas)" />
                  )}
                  {(typeFilter === 'all' || typeFilter === 'expense') && (
                    <Area type="monotone" dataKey="despesas" name="Despesas" stroke="#dc2626" strokeWidth={2} fillOpacity={1} fill="url(#colorDespesas)" />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart: Only show when 'all' is selected to show composition of everything */}
            {typeFilter === 'all' && pieData.length > 0 && (
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Destino do Faturamento Bruto</h3>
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
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Bar Chart Unified: Comparison Top Receitas vs Top Despesas */}
            {typeFilter === 'all' && topComparisonData.length > 0 && (
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Maiores Receitas vs Maiores Despesas</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topComparisonData} margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="rank" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} tickFormatter={(value) => value.toLocaleString('pt-BR', { notation: "compact", compactDisplay: "short" })} width={50} />
                      <Tooltip 
                        cursor={{fill: '#f3f4f6'}}
                        content={({ active, payload }) => {
                           if (active && payload && payload.length) {
                             const rankPos = payload[0].payload.rank;
                             return (
                               <div className="bg-white p-3 border border-slate-200 shadow-md rounded-lg text-[13px]">
                                 <p className="font-bold text-slate-800 mb-2">{rankPos} Posição</p>
                                 <div className="flex flex-col gap-1">
                                   {payload.map((p: any, idx: number) => {
                                      const isReceita = p.dataKey === 'receita';
                                      const colorClass = isReceita ? 'text-emerald-600' : 'text-red-500';
                                      const nome = isReceita ? p.payload.receita_nome : p.payload.despesa_nome;
                                      return (
                                        <div key={idx} className="flex justify-between gap-4">
                                          <span className={`${colorClass} font-medium break-words shrink`}>{nome}:</span>
                                          <span className="text-slate-800 font-bold ml-auto">{p.value?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                        </div>
                                      );
                                   })}
                                 </div>
                               </div>
                             );
                           }
                           return null;
                        }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                      <Bar dataKey="receita" name="Receita Líquida" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                      <Bar dataKey="despesa" name="Despesa" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Bar Chart 1: Top Despesas */}
            {typeFilter === 'expense' && topExpenses.length > 0 && (
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Maiores Despesas Ocorridas</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topExpenses} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} tickFormatter={(value) => value.toLocaleString('pt-BR', { notation: "compact", compactDisplay: "short" })} />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 12}} width={100} />
                      <Tooltip 
                        formatter={(value: number) => [value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), 'Valor']}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="value" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Bar Chart 2: Top Receitas */}
            {typeFilter === 'income' && topSales.length > 0 && (
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Maiores Entradas Líquidas</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topSales} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} tickFormatter={(value) => value.toLocaleString('pt-BR', { notation: "compact", compactDisplay: "short" })} />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 12}} width={100} />
                      <Tooltip 
                        formatter={(value: number) => [value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), 'Valor']}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
