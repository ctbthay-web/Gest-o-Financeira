import React, { useState, useEffect } from 'react';
import { getTaxes, createTax, deleteTax, type Tax } from '../lib/api';
import { Plus, Trash2 } from 'lucide-react';

export default function Taxes() {
  const [taxes, setTaxes] = useState<Tax[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [percentage, setPercentage] = useState('');
  
  const loadTaxes = async () => {
    try {
      const data = await getTaxes();
      setTaxes(data);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTaxes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !percentage) return;
    
    try {
      await createTax({
        name,
        percentage: parseFloat(percentage),
      });
      setName('');
      setPercentage('');
      loadTaxes();
    } catch(err) {
       console.error(err);
       alert('Erro ao salvar taxa. Verifique se RLS no Supabase permite inserção.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta taxa?')) return;
    try {
      await deleteTax(id);
      loadTaxes();
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 m-0">Taxas</h1>
          <p className="text-slate-500 text-sm mt-1">Gerencie taxas de cartão, plataformas e impostos.</p>
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Nome da Taxa</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Cartão de Crédito 1x"
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-[13px] font-medium text-slate-500 mb-1">Percentual (%)</label>
            <input
              type="number"
              step="0.01"
              required
              value={percentage}
              onChange={(e) => setPercentage(e.target.value)}
              placeholder="Ex: 4.99"
              className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            />
          </div>
          <div className="w-full sm:w-auto mt-4 sm:mt-0">
             <button
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center gap-2 py-2 px-4 border border-transparent rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-colors"
              >
                Configurar Taxa +
              </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col flex-1">
        <div className="p-4 px-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="m-0 text-base font-bold text-slate-900">Taxas Ativas</h3>
        </div>
        {loading ? (
          <div className="p-6 text-center text-slate-500 text-sm">Carregando taxas...</div>
        ) : taxes.length === 0 ? (
          <div className="p-8 text-center text-slate-500 flex flex-col items-center text-sm">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mb-3">
              <span className="text-2xl font-semibold">%</span>
            </div>
            <p>Nenhuma taxa cadastrada ainda.</p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Nome</th>
                <th scope="col" className="bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500 tracking-wider font-semibold">Porcentagem</th>
                <th scope="col" className="bg-slate-50 relative px-4 py-3"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {taxes.map((tax) => (
                <tr key={tax.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 border-b border-slate-100 text-sm font-medium text-slate-800">{tax.name}</td>
                  <td className="px-4 py-3 border-b border-slate-100 text-sm">
                    <span className="bg-blue-100 text-blue-600 px-2.5 py-1 rounded-md text-xs font-semibold">
                       {tax.percentage}%
                    </span>
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-right text-sm">
                    <button onClick={() => handleDelete(tax.id)} className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded transition-colors cursor-pointer">
                      <Trash2 size={16} />
                    </button>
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
