import React, { useState, useEffect } from 'react';
import { getExpenses, createExpense, updateExpense, deleteExpense, type Expense } from '../lib/api';
import { Plus, Trash2, Pencil, X, Calendar, Filter, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { format, isBefore, startOfToday } from 'date-fns';

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [client, setClient] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dueDate, setDueDate] = useState('');
  const [competence, setCompetence] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [status, setStatus] = useState<'paid' | 'pending'>('paid');

  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [filterMonth, setFilterMonth] = useState('all');

  const loadExpenses = async () => {
    try {
      const data = await getExpenses();
      setExpenses(data);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleEdit = (expense: Expense) => {
    setEditingId(expense.id);
    setDescription(expense.description);
    setAmount(expense.amount.toString());
    setClient(expense.client || '');
    setDate(format(new Date(new Date(expense.date).getTime() + new Date().getTimezoneOffset() * 60000), 'yyyy-MM-dd'));
    setDueDate(expense.due_date ? format(new Date(new Date(expense.due_date).getTime() + new Date().getTimezoneOffset() * 60000), 'yyyy-MM-dd') : '');
    setCompetence(expense.competence || '');
    setPaymentMethod(expense.payment_method || '');
    setStatus(expense.status || 'paid');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDescription('');
    setAmount('');
    setClient('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setDueDate('');
    setCompetence('');
    setPaymentMethod('');
    setStatus('paid');
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!description || !amount || !date) return;
    
    const payload = {
      description,
      amount: parseFloat(amount),
      client: client || null,
      date: date,
      due_date: dueDate || null,
      competence: competence || null,
      payment_method: paymentMethod || null,
      status
    };

    try {
      if (editingId) {
        await updateExpense(editingId, payload);
      } else {
        await createExpense(payload);
      }
      cancelEdit();
      loadExpenses();
    } catch(err) {
       console.error(err);
       setErrorMsg('Erro ao salvar despesa.');
    }
  };

  const executeDelete = async (id: string) => {
    try {
      await deleteExpense(id);
      setConfirmDeleteId(null);
      loadExpenses();
    } catch(err: any) {
      console.error(err);
      setErrorMsg('Erro ao excluir: ' + (err?.message || 'Verifique as permissões de banco.'));
    }
  };

  const checkOverdue = (exp: Expense) => {
    if (exp.status === 'paid') return false;
    if (!exp.due_date) return false;
    const today = startOfToday();
    const due = new Date(new Date(exp.due_date).getTime() + new Date().getTimezoneOffset() * 60000);
    return isBefore(due, today);
  };

  const filteredExpenses = expenses.filter(exp => {
    // Month filter
    if (filterMonth !== 'all' && exp.date.substring(0, 7) !== filterMonth) {
       return false;
    }
    // Status filter
    if (filterStatus === 'paid' && exp.status !== 'paid') return false;
    if (filterStatus === 'pending') {
       if (exp.status === 'paid') return false;
       if (checkOverdue(exp)) return false; // hide overdue if strictly pending
    }
    if (filterStatus === 'overdue' && !checkOverdue(exp)) return false;

    return true;
  });

  const availableMonths = Array.from(new Set(expenses.map(e => e.date.substring(0, 7)))).sort().reverse();

  return (
    <div className="space-y-6 max-w-6xl">
       <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 m-0">Despesas</h1>
          <p className="text-slate-500 text-sm mt-1">Registre os custos envolvidos no seu negócio.</p>
        </div>
      </div>

       <div className="bg-white p-5 rounded-xl border border-slate-200">
        {errorMsg && (
          <div className="mb-5 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-200 font-medium flex items-start gap-2">
            <X className="w-5 h-5 flex-shrink-0" />
            <p className="m-0 mt-0.5">{errorMsg}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div className="lg:col-span-2">
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Descrição</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Assinatura de software"
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Valor (R$)</label>
            <input
              type="number"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="150.00"
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Data Emissão</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Forma de Pagamento</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm bg-transparent"
            >
              <option value="">Selecione...</option>
              <option value="pix">PIX</option>
              <option value="boleto">Boleto</option>
              <option value="cartao_credito">Cartão de Crédito</option>
              <option value="transferencia">Transferência Bancária</option>
              <option value="dinheiro">Dinheiro</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Competência</label>
            <input
              type="month"
              value={competence}
              onChange={(e) => setCompetence(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Vencimento</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Status</label>
            <select
              required
              value={status}
              onChange={(e) => setStatus(e.target.value as 'paid' | 'pending')}
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm bg-transparent font-medium"
            >
              <option value="paid">Pago</option>
              <option value="pending">A Pagar</option>
            </select>
          </div>

          <div className="lg:col-span-2 flex justify-end gap-3 mt-4">
             {editingId && (
               <button
                 type="button"
                 onClick={cancelEdit}
                 className="flex items-center justify-center gap-2 py-2.5 px-6 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 bg-white hover:bg-slate-50 cursor-pointer transition-all"
               >
                 Cancelar
               </button>
             )}
             <button
                type="submit"
                className="flex items-center justify-center gap-2 py-2.5 px-6 border border-transparent rounded-lg text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all w-full sm:w-auto"
              >
                {editingId ? 'Salvar Alterações' : 'Nova Despesa +'}
              </button>
          </div>
        </form>
      </div>

       <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col flex-1">
        <div className="p-4 px-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="m-0 text-base font-bold text-slate-900">Histórico de Despesas</h3>
          <div className="flex flex-wrap gap-3">
             <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
                <Filter size={14} className="text-slate-400" />
                <select 
                  className="text-[13px] border-none bg-transparent font-medium text-slate-700 focus:outline-none focus:ring-0 cursor-pointer p-0"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                >
                  <option value="all">Status: Todos</option>
                  <option value="paid">Pagos</option>
                  <option value="pending">A Pagar</option>
                  <option value="overdue">Vencidos</option>
                </select>
             </div>
             <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
                <Calendar size={14} className="text-slate-400" />
                <select 
                  className="text-[13px] border-none bg-transparent font-medium text-slate-700 focus:outline-none focus:ring-0 cursor-pointer p-0"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                >
                  <option value="all">Todas as Datas</option>
                  {availableMonths.map(m => (
                     <option key={m} value={m}>{m}</option>
                  ))}
                </select>
             </div>
          </div>
        </div>
        {loading ? (
          <div className="p-6 text-center text-slate-500 text-sm">Carregando despesas...</div>
        ) : filteredExpenses.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            <p>Nenhuma despesa encontrada para esse filtro.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Emissão</th>
                <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Descrição</th>
                <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Vencimento</th>
                <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Status</th>
                <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Valor</th>
                <th className="bg-slate-50 relative px-4 py-3"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense) => {
                const isLate = checkOverdue(expense);
                return (
                <tr key={expense.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-mono whitespace-nowrap text-slate-600">
                     {format(new Date(new Date(expense.date).getTime() + new Date().getTimezoneOffset() * 60000), 'dd/MM/yyyy')}
                     {expense.competence && <span className="block text-[10px] text-slate-400 mt-0.5">Comp: {expense.competence}</span>}
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-medium text-slate-800">
                     {expense.description}
                     {expense.payment_method && <span className="block text-[11px] font-normal text-slate-500 mt-0.5">Pgto: {expense.payment_method.replace('_', ' ')}</span>}
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-mono whitespace-nowrap text-slate-600">
                     {expense.due_date ? format(new Date(new Date(expense.due_date).getTime() + new Date().getTimezoneOffset() * 60000), 'dd/MM/yyyy') : '-'}
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100">
                     <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        expense.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 
                        isLate ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                     }`}>
                        {expense.status === 'paid' && <CheckCircle2 size={12} />}
                        {isLate && <AlertCircle size={12} />}
                        {(!isLate && expense.status !== 'paid') && <Clock size={12} />}
                        {expense.status === 'paid' ? 'Pago' : isLate ? 'Vencido' : 'A Pagar'}
                     </span>
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-[13px] text-red-600 font-bold font-mono">
                     <span className="whitespace-nowrap">- {expense.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-right text-sm font-medium">
                        <div className="flex justify-end gap-1 items-center">
                          <button type="button" onClick={() => handleEdit(expense)} className="text-blue-500 hover:text-blue-700 p-1.5 hover:bg-blue-50 rounded transition-colors cursor-pointer" title="Editar">
                            <Pencil size={16} />
                          </button>
                          
                          {confirmDeleteId === expense.id ? (
                            <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg border border-red-100">
                               <button type="button" onClick={() => executeDelete(expense.id)} className="text-white bg-red-500 hover:bg-red-600 px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer">Confirmar</button>
                               <button type="button" onClick={() => setConfirmDeleteId(null)} className="text-slate-500 hover:text-slate-700 px-2 py-1 rounded text-xs transition-colors bg-white border border-slate-200 cursor-pointer">Cancelar</button>
                            </div>
                          ) : (
                            <button type="button" onClick={() => setConfirmDeleteId(expense.id)} className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded transition-colors cursor-pointer" title="Deletar">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
          </div>
        )}
      </div>

    </div>
  );
}
