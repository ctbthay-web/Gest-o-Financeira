import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Upload } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  
  const [nome, setNome] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [endereco, setEndereco] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [email, setEmail] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setEmail(user.email || '');
      setNome(user.user_metadata?.nome || '');
      setCnpj(user.user_metadata?.cnpj || '');
      setEndereco(user.user_metadata?.endereco || '');
      setLogoUrl(user.user_metadata?.logo_url || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          nome,
          cnpj,
          endereco,
          logo_url: logoUrl
        }
      });

      if (error) throw error;
      setMessage('Perfil atualizado com sucesso!');
      if (logoUrl) {
         localStorage.setItem('company_logo', logoUrl);
      }
    } catch (err: any) {
      console.error(err);
      setMessage(`Erro ao atualizar: ${err.message || 'Verifique sua conexão.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione uma imagem válida.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 128;
        const MAX_HEIGHT = 128;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to base64 jpeg
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setLogoUrl(dataUrl);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 m-0">Perfil da Empresa</h1>
          <p className="text-slate-500 text-sm mt-1">Gerencie os dados, endereço e marca do seu negócio.</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200">
        {message && (
          <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${message.includes('Erro') ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-1/3 flex flex-col items-center gap-4">
              <div className="relative group w-32 h-32 rounded-full flex items-center justify-center border-2 border-dashed border-slate-300 overflow-hidden shrink-0 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                {logoUrl ? (
                  <>
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Upload className="text-white" size={24} />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
                    <Upload size={24} className="mb-2" />
                    <span className="text-xs font-medium text-center">Fazer Upload</span>
                  </div>
                )}
              </div>
              <div className="w-full text-center hidden">
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </div>
              <p className="text-[11px] text-slate-400 text-center px-4">
                Clique na imagem para enviar uma logo do seu computador.
              </p>
            </div>

            <div className="w-full md:w-2/3 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                 <div>
                    <label className="block text-[13px] font-medium text-slate-500 mb-1">Nome da Empresa / Completo</label>
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Nome da sua empresa"
                      className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-slate-500 mb-1">E-mail (Login via Supabase)</label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="appearance-none block w-full px-3 py-2 border border-slate-100 rounded-lg bg-slate-50 text-slate-500 text-sm cursor-not-allowed"
                    />
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[13px] font-medium text-slate-500 mb-1">CNPJ</label>
                  <input
                    type="text"
                    value={cnpj}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      if (val.length > 14) val = val.substring(0, 14);
                      if (val.length > 12) val = val.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{1,2}).*/, '$1.$2.$3/$4-$5');
                      else if (val.length > 8) val = val.replace(/^(\d{2})(\d{3})(\d{3})(\d{1,4}).*/, '$1.$2.$3/$4');
                      else if (val.length > 5) val = val.replace(/^(\d{2})(\d{3})(\d{1,3}).*/, '$1.$2.$3');
                      else if (val.length > 2) val = val.replace(/^(\d{2})(\d{1,3}).*/, '$1.$2');
                      setCnpj(val);
                    }}
                    placeholder="00.000.000/0000-00"
                    className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>
                 <div className="md:col-span-2">
                    <label className="block text-[13px] font-medium text-slate-500 mb-1">Endereço Completo</label>
                    <input
                      type="text"
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      placeholder="Rua, Número, Bairro, Cidade - Estado"
                      className="appearance-none block w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 flex justify-end">
            <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 py-2.5 px-6 border border-transparent rounded-lg text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Salvar Alterações'}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}
