import React, { useState, useEffect } from 'react';
import { getSales, createSale, updateSale, deleteSale, getTaxes, type Sale, type Tax } from '../lib/api';
import { Plus, Trash2, Pencil, X } from 'lucide-react';
import { format } from 'date-fns';

export default function Sales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [availableTaxes, setAvailableTaxes] = useState<Tax[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [description, setDescription] = useState('');
  const [grossAmount, setGrossAmount] = useState('');
  const [client, setClient] = useState('');
  const [cpf, setCpf] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [address, setAddress] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedTax, setSelectedTax] = useState<string>('');
  const [status, setStatus] = useState<'pending'|'paid'>('paid');

  const loadData = async () => {
    try {
      const [salesData, taxesData] = await Promise.all([getSales(), getTaxes()]);
      setSales(salesData);
      setAvailableTaxes(taxesData);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, ''); // remove non-digits
    if (val.length > 11) val = val.slice(0, 11);
    
    if (val.length > 9) val = val.replace(/^(\d{3})(\d{3})(\d{3})(\d{1,2}).*/, '$1.$2.$3-$4');
    else if (val.length > 6) val = val.replace(/^(\d{3})(\d{3})(\d{1,3}).*/, '$1.$2.$3');
    else if (val.length > 3) val = val.replace(/^(\d{3})(\d{1,3}).*/, '$1.$2');

    setCpf(val);
    setErrorMsg('');
  };

  const isValidCPF = (cpfStr: string) => {
    const strCPF = cpfStr.replace(/[^\d]+/g, '');
    if (strCPF.length !== 11 || !!strCPF.match(/(\d)\1{10}/)) return false;
    let sum = 0;
    let rest;
    for (let i = 1; i <= 9; i++) sum += parseInt(strCPF.substring(i - 1, i)) * (11 - i);
    rest = (sum * 10) % 11;
    if (rest === 10 || rest === 11) rest = 0;
    if (rest !== parseInt(strCPF.substring(9, 10))) return false;
    sum = 0;
    for (let i = 1; i <= 10; i++) sum += parseInt(strCPF.substring(i - 1, i)) * (12 - i);
    rest = (sum * 10) % 11;
    if (rest === 10 || rest === 11) rest = 0;
    if (rest !== parseInt(strCPF.substring(10, 11))) return false;
    return true;
  };

  const handleEdit = (sale: Sale) => {
    setEditingId(sale.id);
    setDescription(sale.description);
    setGrossAmount(sale.gross_amount.toString());
    setClient(sale.client || '');
    setCpf(sale.cpf || '');
    setDueDate(sale.due_date ? format(new Date(new Date(sale.due_date).getTime() + new Date().getTimezoneOffset() * 60000), 'yyyy-MM-dd') : '');
    setAddress(sale.address || '');
    setDate(format(new Date(new Date(sale.date).getTime() + new Date().getTimezoneOffset() * 60000), 'yyyy-MM-dd'));
    setStatus(sale.status || 'paid');
    
    // Automatically match the tax if there is exactly 1 tax applied, otherwise leave blank to let user choose
    if (sale.taxes_applied && sale.taxes_applied.length === 1) {
      const matchTaxName = sale.taxes_applied[0].name;
      const foundTax = availableTaxes.find(t => t.name === matchTaxName);
      setSelectedTax(foundTax ? foundTax.id : '');
    } else {
      setSelectedTax('');
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDescription('');
    setGrossAmount('');
    setClient('');
    setCpf('');
    setDueDate('');
    setAddress('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setSelectedTax('');
    setStatus('paid');
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!description || !grossAmount || !date) return;

    if (cpf && cpf.replace(/\D/g, '').length > 0) {
      if (!isValidCPF(cpf)) {
        setErrorMsg('CPF inválido. Por favor, verifique se a numeração está correta.');
        return;
      }
    }

    const amount = parseFloat(grossAmount);
    
    // Calcular net amount e os applied taxes para guardar
    const taxesApplied = selectedTax 
      ? availableTaxes.filter(t => t.id === selectedTax).map(t => ({ name: t.name, percentage: t.percentage }))
      : [];
      
    const totalTaxPercentage = taxesApplied.reduce((acc, curr) => acc + curr.percentage, 0);
    const totalTaxAmount = amount * (totalTaxPercentage / 100);
    const netAmount = amount - totalTaxAmount;

    try {
      if (editingId) {
        await updateSale(editingId, {
          description,
          gross_amount: amount,
          net_amount: netAmount,
          client: client || null,
          cpf: cpf || null,
          due_date: dueDate || null,
          address: address || null,
          date: date,
          taxes_applied: taxesApplied,
          status: status
        });
      } else {
        await createSale({
          description,
          gross_amount: amount,
          net_amount: netAmount,
          client: client || null,
          cpf: cpf || null,
          due_date: dueDate || null,
          address: address || null,
          date: date,
          taxes_applied: taxesApplied,
          status: status
        });
      }
      
      cancelEdit();
      loadData();
    } catch(err) {
       console.error(err);
       alert('Erro ao salvar venda. Certifique-se de ter atualizado as colunas no Supabase.');
    }
  };

  const executeDelete = async (id: string) => {
    try {
      await deleteSale(id);
      setConfirmDeleteId(null);
      loadData();
    } catch(err: any) {
      console.error(err);
      setErrorMsg('Erro ao excluir: ' + (err?.message || 'Verifique as permissões de banco.'));
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 m-0">Vendas</h1>
          <p className="text-slate-500 text-sm mt-1">Registre suas receitas e aplique as taxas para ver seu ganho real.</p>
        </div>
      </div>

       <div className="bg-white p-5 rounded-xl border border-slate-200">
        {errorMsg && (
          <div className="mb-5 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-200 font-medium flex items-start gap-2">
            <X className="w-5 h-5 flex-shrink-0" />
            <p className="m-0 mt-0.5">{errorMsg}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-1">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">Tipo da Venda</label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Consultoria / Produto"
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
            
            <div className="lg:col-span-1">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">Nome do Cliente</label>
              <input
                type="text"
                required
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="Ex: João Silva"
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
            
            <div className="lg:col-span-1">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">CPF</label>
              <input
                type="text"
                value={cpf}
                onChange={handleCpfChange}
                placeholder="000.000.000-00"
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">Endereço</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex: Rua das Flores, 123"
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>

            <div className="lg:col-span-1">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">Data de Vencimento</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm xl:min-w-[150px]"
              />
            </div>

            <div className="lg:col-span-1">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">Data da Venda</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>

            <div className="lg:col-span-1">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">Valor Bruto (R$)</label>
              <input
                type="number"
                step="0.01"
                required
                value={grossAmount}
                onChange={(e) => setGrossAmount(e.target.value)}
                placeholder="1500.00"
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
              />
            </div>

            <div className="lg:col-span-1">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">Status de Pagamento</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'pending' | 'paid')}
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm bg-white cursor-pointer"
              >
                <option value="paid">Pago (Recebido)</option>
                <option value="pending">Pendente (A Receber)</option>
              </select>
            </div>
            
            <div className="lg:col-span-1">
              <label className="block text-[13px] font-medium text-slate-500 mb-1">Taxa Aplicada da Plataforma</label>
              <select
                value={selectedTax}
                onChange={(e) => setSelectedTax(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm bg-white cursor-pointer"
              >
                <option value="">Sem taxa aplicada (0%)</option>
                {availableTaxes.map(tax => (
                  <option key={tax.id} value={tax.id}>{tax.name} ({tax.percentage}%)</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end border-t border-slate-100 mt-5 gap-3">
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
                {editingId ? 'Salvar Alterações' : 'Salvar Nova Venda'}
              </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col flex-1">
        <div className="p-4 px-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="m-0 text-base font-bold text-slate-900">Histórico de Vendas</h3>
        </div>
        
        {loading ? (
          <div className="p-6 text-center text-slate-500 text-sm">Carregando vendas...</div>
        ) : sales.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            <p>Nenhuma venda registrada.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Data</th>
                  <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Vencimento</th>
                  <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Cliente</th>
                  <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Descrição</th>
                  <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Status</th>
                  <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Bruto</th>
                  <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Taxas</th>
                  <th className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Líquido</th>
                  <th className="bg-slate-50 relative px-4 py-3"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => {
                  const hasTaxes = sale.taxes_applied && sale.taxes_applied.length > 0;
                  return (
                    <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-mono text-slate-600 whitespace-nowrap">
                        {format(new Date(new Date(sale.date).getTime() + new Date().getTimezoneOffset() * 60000), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-mono whitespace-nowrap">
                         {sale.due_date ? (
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium border border-slate-200">
                               {format(new Date(new Date(sale.due_date).getTime() + new Date().getTimezoneOffset() * 60000), 'dd/MM/yyyy')}
                            </span>
                         ) : (
                            <span className="text-slate-400">-</span>
                         )}
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-bold text-slate-800">{sale.client || '-'}</td>
                      <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-medium text-slate-600">{sale.description}</td>
                      <td className="px-4 py-3 border-b border-slate-100 text-[13px] font-medium text-slate-600">
                        {sale.status === 'pending' ? (
                          <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded text-xs font-semibold whitespace-nowrap">A Receber</span>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded text-xs font-semibold whitespace-nowrap">Recebido</span>
                        )}
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 text-[13px] text-slate-800 whitespace-nowrap font-mono">
                        {sale.gross_amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 text-[13px]">
                        {hasTaxes ? (
                          <div className="flex flex-col gap-1">
                            {sale.taxes_applied.map((t, i) => (
                              <span key={i} className="text-[11px] bg-red-50 border border-red-100 text-red-600 px-2.5 py-0.5 rounded-full font-semibold whitespace-nowrap inline-flex items-center">
                                - {t.percentage}%
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-300">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 text-[13px] text-emerald-600 font-bold whitespace-nowrap font-mono">
                        {sale.net_amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 text-right text-sm font-medium">
                        <div className="flex justify-end gap-1 items-center">
                          <button type="button" onClick={() => handleEdit(sale)} className="text-blue-500 hover:text-blue-700 p-1.5 hover:bg-blue-50 rounded transition-colors cursor-pointer" title="Editar">
                            <Pencil size={16} />
                          </button>
                          
                          {confirmDeleteId === sale.id ? (
                            <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg border border-red-100">
                               <button type="button" onClick={() => executeDelete(sale.id)} className="text-white bg-red-500 hover:bg-red-600 px-2 py-1 rounded text-xs font-bold transition-colors cursor-pointer">Confirmar</button>
                               <button type="button" onClick={() => setConfirmDeleteId(null)} className="text-slate-500 hover:text-slate-700 px-2 py-1 rounded text-xs transition-colors bg-white border border-slate-200 cursor-pointer">Cancelar</button>
                            </div>
                          ) : (
                            <button type="button" onClick={() => setConfirmDeleteId(sale.id)} className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded transition-colors cursor-pointer" title="Deletar">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
