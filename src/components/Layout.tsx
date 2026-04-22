import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, ReceiptText, Tags, TrendingDown, LogOut, Wallet, User, FileText } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: Home },
  { name: 'Vendas', path: '/vendas', icon: ReceiptText },
  { name: 'Despesas', path: '/despesas', icon: TrendingDown },
  { name: 'Taxas', path: '/taxas', icon: Tags },
  { name: 'Relatórios', path: '/relatorios', icon: FileText },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { signOut, user } = useAuth();
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex shrink-0">
        <div className="p-6 pb-6 flex items-center gap-3">
          <div className="bg-blue-600 w-12 h-12 rounded-full flex items-center justify-center text-white overflow-hidden border border-blue-700/20 shrink-0">
            {user?.user_metadata?.logo_url ? (
              <img src={user.user_metadata.logo_url} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="font-bold text-xl">{user?.user_metadata?.nome?.charAt(0)?.toUpperCase() || 'G'}</span>
            )}
          </div>
          <span className="font-bold text-base leading-tight text-slate-900" title={user?.user_metadata?.nome || 'Gestão Fin'}>
            {user?.user_metadata?.nome || 'Gestão Fin'}
          </span>
        </div>
        
        <nav className="flex-1 space-y-1 mt-5">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-5 py-3 mx-4 rounded-lg text-[15px] font-medium transition-all duration-200',
                  isActive 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                )}
              >
                <Icon size={18} className={cn(isActive ? "text-blue-600" : "text-slate-400")} />
                {item.name}
              </NavLink>
            );
          })}
          <div className="mt-5 mx-6 mb-2 text-[11px] uppercase text-slate-400 tracking-widest font-bold">Configurações</div>
            <NavLink
              to="/perfil"
              className={cn(
                'flex items-center gap-3 px-5 py-3 mx-4 rounded-lg text-[15px] font-medium transition-all duration-200',
                location.pathname === '/perfil'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              )}
            >
              <User size={18} className={cn(location.pathname === '/perfil' ? "text-blue-600" : "text-slate-400")} />
              Perfil
            </NavLink>
          </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="px-3 py-2 mb-2 hidden">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Conta</p>
            <p className="text-sm font-medium text-slate-900 truncate">{user?.user_metadata?.nome || 'Usuário'}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-5 py-3 text-[15px] font-medium text-slate-500 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {/* <LogOut size={18} /> */}
            Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col relative w-full">
        {/* Mobile Nav Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 w-10 h-10 rounded-full flex items-center justify-center text-white overflow-hidden border border-blue-700/20 shrink-0">
              {user?.user_metadata?.logo_url ? (
                <img src={user.user_metadata.logo_url} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <span className="font-bold text-lg">{user?.user_metadata?.nome?.charAt(0)?.toUpperCase() || 'G'}</span>
              )}
            </div>
            <span className="font-bold text-[15px] leading-tight text-slate-900">
              {user?.user_metadata?.nome || 'Gestão Fin'}
            </span>
          </div>
          <button onClick={signOut} className="text-slate-500 hover:text-red-600 p-2">
            <LogOut size={20} />
          </button>
        </header>

        {/* Mobile Tabs */}
        <nav className="md:hidden flex overflow-x-auto border-b border-slate-200 bg-white px-2 scrolling-touch">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  'whitespace-nowrap px-4 py-3 text-sm font-medium border-b-2',
                  isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'
                )}
              >
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 md:p-8 flex-1 w-full max-w-6xl mx-auto flex flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}
