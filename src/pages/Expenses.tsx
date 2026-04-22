import React, { useState, useEffect } from 'react';
import { getExpenses, createExpense, updateExpense, deleteExpense, type Expense } from '../lib/api';
import { Plus, Trash2, Pencil, X } from 'lucide-react';
import { format } from 'date-fns';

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
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDescription('');
    setAmount('');
    setClient('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!description || !amount || !date) return;
    
    try {
      if (editingId) {
        await updateExpense(editingId, {
          description,
          amount: parseFloat(amount),
          client: client || null,
          date: date
        });
      } else {
        await createExpense({
          description,
          amount: parseFloat(amount),
          client: client || null,
          date: date
        });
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

  return (
    <div className="space-y-6 max-w-5xl">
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
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Data</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
          <div className="lg:col-span-5 flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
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
        <div className="p-4 px-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="m-0 text-base font-bold text-slate-900">Histórico de Despesas</h3>
        </div>
        {loading ? (
          <div className="p-6 text-center text-slate-500 text-sm">Carregando despesas...</div>
        ) : expenses.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            <p>Nenhuma despesa cadastrada.</p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Data</th>
                <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Descrição</th>
                <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Valor</th>
                <th className="bg-slate-50 relative px-4 py-3"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-mono whitespace-nowrap text-slate-600">
                     {format(new Date(new Date(expense.date).getTime() + new Date().getTimezoneOffset() * 60000), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-medium text-slate-800">{expense.description}</td>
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
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}
