import { supabase } from './supabase';

// Types
export interface Tax {
  id: string;
  name: string;
  percentage: number;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  client: string | null;
  date: string; // Data de emissão/lançamento
  due_date?: string | null; // Vencimento
  competence?: string | null; // Competência (MM/YYYY)
  payment_method?: string | null; // Forma de pagamento
  status?: 'paid' | 'pending' | null; // Status (Pago, A Pagar)
}

export interface Sale {
  id: string;
  description: string;
  gross_amount: number;
  net_amount: number;
  client: string | null;
  cpf?: string | null;
  due_date?: string | null;
  address?: string | null;
  date: string;
  taxes_applied: { name: string; percentage: number }[];
  status?: 'pending' | 'paid';
}


// Tax Service
export const getTaxes = async () => {
  if (!supabase) return [];
  const { data, error } = await supabase.from('taxes').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data as Tax[];
};

export const createTax = async (tax: Omit<Tax, 'id'>) => {
  if (!supabase) return;
  const { error } = await supabase.from('taxes').insert([{
    name: tax.name,
    percentage: tax.percentage,
    user_id: (await supabase.auth.getUser()).data.user?.id
  }]);
  if (error) throw error;
};

export const deleteTax = async (id: string) => {
  if (!supabase) return;
  const { error } = await supabase.from('taxes').delete().eq('id', id);
  if (error) throw error;
};

// Expense Service
export const getExpenses = async () => {
  if (!supabase) return [];
  const { data, error } = await supabase.from('expenses').select('*').order('date', { ascending: false });
  if (error) throw error;
  return data as Expense[];
};

export const createExpense = async (expense: Omit<Expense, 'id'>) => {
  if (!supabase) return;
  const { error } = await supabase.from('expenses').insert([{
    ...expense,
    user_id: (await supabase.auth.getUser()).data.user?.id
  }]);
  if (error) throw error;
};

export const updateExpense = async (id: string, expense: Partial<Omit<Expense, 'id'>>) => {
  if (!supabase) return;
  const { error } = await supabase.from('expenses').update(expense).eq('id', id);
  if (error) throw error;
};

export const deleteExpense = async (id: string) => {
  if (!supabase) return;
  const { error } = await supabase.from('expenses').delete().eq('id', id);
  if (error) throw error;
};

// Sale Service
export const getSales = async () => {
  if (!supabase) return [];
  const { data, error } = await supabase.from('sales').select('*').order('date', { ascending: false });
  if (error) throw error;
  return data as Sale[];
};

export const createSale = async (sale: Omit<Sale, 'id'>) => {
  if (!supabase) return;
  const { error } = await supabase.from('sales').insert([{
    ...sale,
    user_id: (await supabase.auth.getUser()).data.user?.id
  }]);
  if (error) throw error;
};

export const updateSale = async (id: string, sale: Partial<Omit<Sale, 'id'>>) => {
  if (!supabase) return;
  const { error } = await supabase.from('sales').update(sale).eq('id', id);
  if (error) throw error;
};

export const deleteSale = async (id: string) => {
  if (!supabase) return;
  const { error } = await supabase.from('sales').delete().eq('id', id);
  if (error) throw error;
};
