import React from 'react';
import { Database, KeySquare, Settings, Wallet } from 'lucide-react';

export default function SetupGuide() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        <div className="bg-blue-600 p-8 text-center text-white">
          <div className="mx-auto bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
            <Wallet size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Bem-vindo ao GestãoFin</h1>
          <p className="text-blue-100 max-w-md mx-auto">
            Sua aplicação financeira inteligente está quase pronta. Só precisamos conectar o banco de dados.
          </p>
        </div>

        <div className="p-8">
          <div className="flex items-center gap-2 mb-6">
            <Settings className="text-blue-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-900">Configuração Necessária (Supabase)</h2>
          </div>

          <div className="space-y-6">
            <p className="text-gray-600">
              Esta aplicação usa o <strong>Supabase</strong> para funcionalidade completa de banco de dados e autenticação, 
              garantindo que seus dados fiquem seguros e isolados.
            </p>

            <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="bg-blue-100 text-blue-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
                Adicione suas variáveis de ambiente
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Abra o painel de <strong>Secrets</strong> (Configurações) no Google AI Studio e adicione:
              </p>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Database className="text-gray-400 mt-0.5" size={18} />
                  <div>
                    <code className="text-xs font-mono bg-white border border-gray-200 px-2 py-1 rounded text-red-600 font-bold">VITE_SUPABASE_URL</code>
                    <p className="text-xs text-gray-500 mt-1">A URL do seu projeto Supabase (ex: https://xyz.supabase.co)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <KeySquare className="text-gray-400 mt-0.5" size={18} />
                  <div>
                    <code className="text-xs font-mono bg-white border border-gray-200 px-2 py-1 rounded text-red-600 font-bold">VITE_SUPABASE_ANON_KEY</code>
                    <p className="text-xs text-gray-500 mt-1">A chave pública (anon) providenciada pelo Supabase.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 rounded-xl p-5 border border-amber-200">
               <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                <span className="bg-amber-200 text-amber-800 w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
                Crie as tabelas necessárias
              </h3>
              <p className="text-sm text-amber-800 mb-2">
                Após conectar, você precisará criar as tabelas no Supabase SQL Editor.
              </p>
              <details className="text-sm">
                <summary className="cursor-pointer text-blue-600 font-medium hover:underline">Ver script SQL necessário</summary>
                <pre className="mt-2 text-xs bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto whitespace-pre">
{`-- Cole este script no SQL Editor do seu Supabase

create table public.taxes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  percentage numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.expenses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  description text not null,
  amount numeric not null,
  client text,
  date date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.sales (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  description text not null,
  gross_amount numeric not null,
  net_amount numeric not null,
  client text,
  date date not null,
  taxes_applied jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Ativar RLS (Row Level Security)
alter table public.taxes enable row level security;
alter table public.expenses enable row level security;
alter table public.sales enable row level security;

-- Políticas de acesso (usuário vê apenas seus dados)
create policy "Usuários podem ver suas próprias taxas" on taxes for all using (auth.uid() = user_id);
create policy "Usuários podem ver suas próprias despesas" on expenses for all using (auth.uid() = user_id);
create policy "Usuários podem ver suas próprias vendas" on sales for all using (auth.uid() = user_id);
`}
                </pre>
              </details>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-center">
            <p className="text-sm text-gray-500">
              Após configurar as variáveis <code className="bg-gray-100 px-1 py-0.5 rounded text-xs mx-1">VITE_SUPABASE_URL</code> e <code className="bg-gray-100 px-1 py-0.5 rounded text-xs mx-1">VITE_SUPABASE_ANON_KEY</code> no painel Secrets, a aplicação reiniciará automaticamente.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
