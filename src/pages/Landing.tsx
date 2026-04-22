import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Wallet, ArrowRight, CheckCircle2, TrendingUp, Tags, TrendingDown, ShieldCheck } from 'lucide-react';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-blue-100 selection:text-blue-900 flex flex-col overflow-x-hidden">
      {/* Header / Nav */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-600/20">
              <span className="font-bold text-xl">G</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">Gestão Fin</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link 
                to="/dashboard" 
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 hover:-translate-y-0.5"
              >
                Ir para o App <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-slate-500 hover:text-slate-900 text-sm font-semibold px-4 py-2 transition-colors">
                  Entrar
                </Link>
                <Link 
                  to="/login" 
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 hover:-translate-y-0.5"
                >
                  Começar Grátis
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center pt-24 pb-20 px-4 relative">
        {/* Background decorative elements */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-blue-50/50 rounded-[100%] blur-[120px] -z-10"></div>
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-teal-50/50 rounded-[100%] blur-[120px] -z-10"></div>

        <div className="max-w-4xl mx-auto text-center z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-blue-600 text-xs font-bold uppercase tracking-wider mb-8">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            V1 Disponível Agora
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.1]">
            Descubra o seu <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Lucro Real.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Pare de se iludir com faturamento bruto. Calcule automaticamente as taxas das maquininhas, desconte suas despesas e saiba exatamente quanto sobra no seu bolso.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to={user ? "/dashboard" : "/login"} 
              className="flex items-center justify-center w-full sm:w-auto gap-2 px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all duration-200"
            >
              Criar Conta Gratuita <ArrowRight size={20} />
            </Link>
          </div>
          
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-slate-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-teal-500" /> Sem taxas escondidas
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-teal-500" /> Acesso imediato
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-teal-500" /> Focado em Autônomos
            </div>
          </div>
        </div>

        {/* Dashboard Preview / Authentic Mockup */}
        <div className="mt-24 max-w-5xl w-full relative z-10 hidden md:block animate-fade-in-up">
          <div className="relative mx-auto w-full">
            {/* Soft decorative glow behind the mockup */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-100 to-teal-100 rounded-[32px] blur-xl opacity-50"></div>
            
            {/* The Web Window */}
            <div className="relative rounded-2xl border border-slate-200/60 bg-white shadow-[0_35px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden">
              {/* Window Header */}
              <div className="flex h-12 items-center gap-2.5 border-b border-slate-100 bg-white px-5">
                <div className="h-3 w-3 rounded-full bg-[#FF5F56] border border-[#E0443E]"></div>
                <div className="h-3 w-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]"></div>
                <div className="h-3 w-3 rounded-full bg-[#27C93F] border border-[#1AAB29]"></div>
                <div className="ml-4 px-3 py-1 bg-slate-100 rounded-md text-[10px] font-mono text-slate-400 flex items-center gap-2">
                  <ShieldCheck size={12}/> app.gestaofin.com.br
                </div>
              </div>
              
              {/* Window Body (App background) */}
              <div className="bg-[#F8FAFC] p-8 sm:p-10">
                
                {/* User Greeting Mockup */}
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Visão Geral do Negócio</h2>
                    <p className="text-sm text-slate-500">Métricas referentes a este mês</p>
                  </div>
                </div>

                {/* Top Statistics Cards */}
                <div className="grid grid-cols-4 gap-6 mb-8">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500 mb-3">
                      <div className="bg-slate-100 p-1.5 rounded-lg text-slate-600"><Wallet size={16} /></div>
                      Faturamento Bruto
                    </div>
                    <div className="text-2xl font-bold text-slate-800 tracking-tight font-mono text-right">R$ 45.200<span className="text-sm text-slate-400">,00</span></div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500 mb-3">
                      <div className="bg-amber-50 p-1.5 rounded-lg text-amber-600"><Tags size={16} /></div>
                      Taxas e Impostos
                    </div>
                    <div className="text-2xl font-bold text-amber-500 tracking-tight font-mono text-right">- R$ 3.842<span className="text-sm opacity-60">,00</span></div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500 mb-3">
                      <div className="bg-red-50 p-1.5 rounded-lg text-red-600"><TrendingDown size={16} /></div>
                      Custos Fixos
                    </div>
                    <div className="text-2xl font-bold text-red-500 tracking-tight font-mono text-right">- R$ 8.150<span className="text-sm opacity-60">,00</span></div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-emerald-300 bg-gradient-to-br from-emerald-50 to-white flex flex-col shadow-sm relative overflow-hidden transform scale-105 origin-bottom z-10 shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-shadow">
                    <div className="flex items-center gap-2 text-[13px] font-bold text-emerald-700 mb-3">
                      <div className="bg-emerald-500 p-1.5 rounded-lg text-white"><CheckCircle2 size={16} /></div>
                      Lucro Líquido Real
                    </div>
                    <div className="text-3xl font-black text-emerald-700 tracking-tight font-mono text-right">
                      R$ 33.208<span className="text-lg opacity-80">,00</span>
                    </div>
                    <div className="absolute -bottom-2 -left-2 text-emerald-100 opacity-30 pointer-events-none">
                      <TrendingUp size={70} />
                    </div>
                  </div>
                </div>

                {/* Split Content: Chart & List */}
                <div className="grid grid-cols-3 gap-6">
                  {/* CSS Bar Chart Mockup */}
                  <div className="col-span-2 bg-white rounded-2xl border border-slate-200 p-6 flex flex-col shadow-sm">
                     <div className="flex justify-between items-center mb-8">
                        <h3 className="text-sm font-bold text-slate-800">Evolução do Lucro</h3>
                        <div className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-md text-xs font-semibold text-slate-500">Últimos 6 meses</div>
                     </div>
                     <div className="flex flex-1 h-56 w-full relative">
                        {/* Y-axis Labels */}
                        <div className="flex flex-col justify-between text-[10px] text-slate-400 font-mono w-14 pb-6">
                          <span>R$40k</span>
                          <span>R$30k</span>
                          <span>R$20k</span>
                          <span>R$10k</span>
                          <span>0</span>
                        </div>
                        
                        {/* Grid lines */}
                        <div className="absolute inset-0 left-14 right-0 flex flex-col justify-between pointer-events-none pb-6">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className="w-full h-px bg-slate-100"></div>
                          ))}
                        </div>

                        {/* Chart Bars */}
                        <div className="flex gap-4 items-end h-full w-full flex-1 border-b border-slate-200 z-10 ml-2">
                           {[
                             { label: 'Dez', fill: 45, max: 70 },
                             { label: 'Jan', fill: 35, max: 60 },
                             { label: 'Fev', fill: 60, max: 85 },
                             { label: 'Mar', fill: 50, max: 75 },
                             { label: 'Abr', fill: 80, max: 95 },
                             { label: 'Mai', fill: 100, max: 100 },
                           ].map((d, i) => (
                             <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group pb-2">
                               <div className="w-full relative flex flex-1 overflow-hidden h-full rounded-t-lg mx-1 group-hover:scale-[1.02] transition-transform">
                                  {/* Light Background Bar (Gross) */}
                                  <div className="absolute bottom-0 w-full bg-blue-50 rounded-t-md border-t border-x border-blue-100 transition-all duration-700" style={{ height: `${d.max}%` }}></div>
                                  {/* Dark Fill Bar (Net) */}
                                  <div className="absolute bottom-0 w-full bg-blue-500 group-hover:bg-blue-600 rounded-t-md transition-all duration-700" style={{ height: `${d.fill}%` }}></div>
                               </div>
                               <span className="text-[11px] font-semibold text-slate-500 mt-3">{d.label}</span>
                             </div>
                           ))}
                        </div>
                     </div>
                  </div>

                  {/* Mockup Transaction List */}
                  <div className="col-span-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col">
                    <h3 className="text-sm font-bold text-slate-800 mb-6">Últimas Transações</h3>
                    
                    <div className="flex flex-col gap-6 flex-1 justify-center">
                      {[
                        { title: 'Consultoria VIP', time: 'Hoje, 14:30', val: '+ R$ 3.500', isPos: true },
                        { title: 'Taxa Stripe (Credit)', time: 'Hoje, 14:30', val: '- R$ 145,00', isPos: false },
                        { title: 'Assinatura AWS', time: 'Ontem, 09:12', val: '- R$ 350,00', isPos: false },
                        { title: 'Mentoria Extra', time: '18 Mai, 16:00', val: '+ R$ 1.200', isPos: true },
                      ].map((item, i) => (
                        <div key={i} className="flex justify-between items-center group cursor-default">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-xl transition-colors ${item.isPos ? 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100' : 'bg-slate-50 text-slate-600 group-hover:bg-slate-100'}`}>
                               {item.isPos ? <TrendingUp size={14} strokeWidth={2.5} /> : <Wallet size={14} strokeWidth={2.5} />}
                            </div>
                            <div>
                              <div className="text-[13px] font-bold text-slate-700">{item.title}</div>
                              <div className="text-[11px] text-slate-400 font-medium">{item.time}</div>
                            </div>
                          </div>
                          <div className={`text-[13px] font-bold font-mono ${item.isPos ? 'text-emerald-600' : 'text-slate-600'}`}>
                            {item.val}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Outline */}
      <section className="bg-white border-t border-slate-200/60 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-5">
              A matemática feita para você.
            </h2>
            <p className="text-lg text-slate-500 leading-relaxed">
              Diga adeus às planilhas complexas. GestãoFin unifica e simplifica todos os números do seu negócio em uma única tela perfeita.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 px-4 sm:px-0">
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-10 hover:shadow-xl hover:shadow-slate-200/50 hover:bg-white transition-all duration-300 group">
              <div className="bg-blue-100 w-14 h-14 rounded-2xl flex items-center justify-center text-blue-600 mb-8 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                <Tags size={26} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Simulador de Taxas</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Cadastre as taxas das suas plataformas ou maquininhas e deixe o sistema deduzir automaticamente de cada venda registrada.
              </p>
            </div>
            
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-10 hover:shadow-xl hover:shadow-slate-200/50 hover:bg-white transition-all duration-300 group">
              <div className="bg-red-100 w-14 h-14 rounded-2xl flex items-center justify-center text-red-600 mb-8 group-hover:scale-110 group-hover:bg-red-600 group-hover:text-white transition-all duration-300">
                <TrendingDown size={26} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Despesas na Linha</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Registre os custos do seu negócio, sejam assinaturas sistêmicas ou equipamentos, para ter visibilidade total da sua margem.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-10 hover:shadow-xl hover:shadow-slate-200/50 hover:bg-white transition-all duration-300 group">
              <div className="bg-teal-100 w-14 h-14 rounded-2xl flex items-center justify-center text-teal-600 mb-8 group-hover:scale-110 group-hover:bg-teal-600 group-hover:text-white transition-all duration-300">
                <TrendingUp size={26} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Dashboard Consolidado</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Tenha um relatório em tempo real do Total Bruto, Pago em Taxas e Custos Fixos para chegar no seu Lucro Líquido impecável.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-16 text-center border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center">
          <div className="flex items-center gap-3 mb-6 opacity-90">
            <div className="bg-blue-600 w-10 h-10 rounded-xl flex items-center justify-center text-white">
              <span className="font-bold text-lg">G</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-white">Gestão Fin</span>
          </div>
          <p className="text-[15px] mb-4">© {new Date().getFullYear()} GestãoFin.</p>
          <p className="text-sm text-slate-500">Desenvolvido para autônomos e pequenas empresas.</p>
        </div>
      </footer>
    </div>
  );
}
