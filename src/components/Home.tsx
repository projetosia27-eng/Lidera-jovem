import React from 'react';
import { motion } from 'motion/react';
import { Wand2, Rocket, Zap, Shield, ChevronRight, Check, Star } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { Link } from 'react-router-dom';

export function Home() {
  const { user, loginWithGoogle } = useAuth();

  return (
    <div className="relative isolate">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 h-20 z-50 px-6 lg:px-12 flex items-center justify-between backdrop-blur-xl bg-white/70 border-b border-slate-200/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <Wand2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-display font-bold tracking-tight">PageGen AI</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-500">
           <a href="#features" className="hover:text-black transition-all">Features</a>
           <a href="#templates" className="hover:text-black transition-all">Templates</a>
           <a href="#pricing" className="hover:text-black transition-all">Pricing</a>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <Link 
              to="/dashboard"
              className="px-6 py-2.5 bg-black text-white rounded-full text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-black/10"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <button onClick={loginWithGoogle} className="text-sm font-bold text-slate-600 hover:text-black transition-all">
                Login
              </button>
              <button 
                onClick={loginWithGoogle}
                className="px-6 py-2.5 bg-black text-white rounded-full text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-black/10"
              >
                Começar Grátis
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-40 pb-32 overflow-hidden hero-gradient">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-12 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold uppercase tracking-wider"
          >
            <Zap className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            Nova Geração de Landing Pages com IA
          </motion.div>
          
          <div className="space-y-6">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.8 }}
              className="text-6xl md:text-8xl font-display font-bold tracking-tight leading-[0.9] text-slate-950"
            >
               Landing Pages <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-600 to-slate-900">Geradas em segundos.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="max-w-2xl mx-auto text-xl text-slate-500 leading-relaxed"
            >
              A plataforma ultra-premium que utiliza IA avançada para criar páginas de vendas de alta conversão, com checkout integrado e design nível Apple.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={loginWithGoogle}
              className="group px-10 py-5 bg-black text-white rounded-2xl font-bold text-xl flex items-center gap-3 hover:bg-slate-800 transition-all shadow-2xl shadow-black/20"
            >
              Gerar minha página
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex -space-x-3 items-center px-4">
               {[1,2,3,4].map(i => (
                 <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200"></div>
               ))}
               <div className="pl-6 text-sm font-semibold text-slate-500 border-l border-slate-300 ml-6">
                 +2.4k marketers usando
               </div>
            </div>
          </motion.div>

          {/* Screenshot Demo */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="max-w-5xl mx-auto mt-20 relative px-4"
          >
             <div className="absolute -inset-1 bg-gradient-to-t from-slate-200 to-transparent blur-3xl opacity-50"></div>
             <div className="relative rounded-[32px] bg-white border border-slate-200 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden">
                <div className="h-12 bg-slate-50 border-b border-slate-100 flex items-center px-6 gap-2">
                   <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                   <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                   <div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div>
                </div>
                <div className="p-8 aspect-[16/9] flex items-center justify-center bg-slate-50/50">
                   <div className="w-full max-w-lg space-y-6 text-center scale-90">
                      <div className="inline-block px-3 py-1 rounded-full bg-white text-slate-600 text-[10px] font-bold uppercase border border-slate-200">Editor IA Ativo</div>
                      <h3 className="text-3xl font-display font-bold">Gerando página de vendas...</h3>
                      <div className="space-y-3">
                         <div className="h-4 bg-slate-200 rounded-full w-full"></div>
                         <div className="h-4 bg-slate-200 rounded-full w-5/6 mx-auto"></div>
                         <div className="h-4 bg-slate-200 rounded-full w-4/6 mx-auto"></div>
                      </div>
                      <div className="h-12 bg-black rounded-xl w-48 mx-auto mt-8 animate-pulse"></div>
                   </div>
                </div>
             </div>
          </motion.div>
        </div>
      </section>

      {/* Trust & Stats */}
      <section className="py-24 border-y border-slate-100">
         <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12 text-center">
            {[
              { label: 'Páginas Criadas', val: '150k+' },
              { label: 'Conversão Média', val: '43%' },
              { label: 'Templates IA', val: '500+' },
              { label: 'Satisfação', val: '4.9/5' },
            ].map((stat, i) => (
              <div key={i} className="space-y-1">
                <div className="text-3xl font-display font-bold text-slate-950">{stat.val}</div>
                <div className="text-sm font-semibold text-slate-400 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
         </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-slate-50/30">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
           <div className="text-center max-w-3xl mx-auto space-y-4">
              <h2 className="text-4xl md:text-6xl font-display font-bold tracking-tight">Tudo o que você precisa para converter.</h2>
              <p className="text-xl text-slate-500">Desenvolvido com o que há de mais moderno em design e tecnologia de persuasão.</p>
           </div>

           <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: 'IA Copywriter', desc: 'Copy persuasiva gerada automaticamente focada em gatilhos mentais e conversão.', icon: <Wand2 className="w-6 h-6" /> },
                { title: 'Checkout 2 Etapas', desc: 'Integre fluxos de pagamento otimizados para reduzir o abandono de carrinho.', icon: <Zap className="w-6 h-6" /> },
                { title: 'Design Exclusivo', desc: 'Layouts modernos inspirados nas startups de tecnologia mais bem-sucedidas do mundo.', icon: <Star className="w-6 h-6" /> },
                { title: 'Editor Visual', desc: 'Ajuste cada detalhe da sua página em tempo real com nosso editor intuitivo.', icon: <Rocket className="w-6 h-6" /> },
                { title: 'SEO Otimizado', desc: 'Páginas que carregam instantaneamente e são amigáveis aos motores de busca.', icon: <Shield className="w-6 h-6" /> },
                { title: 'Mobile First', desc: 'Responsividade total garantindo uma experiência perfeita em qualquer dispositivo.', icon: <Zap className="w-6 h-6" /> },
              ].map((feat, i) => (
                <div key={i} className="p-10 bg-white border border-slate-200 rounded-3xl space-y-6 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 group">
                   <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all duration-300">
                     {feat.icon}
                   </div>
                   <div className="space-y-3">
                      <h3 className="text-xl font-bold text-slate-950">{feat.title}</h3>
                      <p className="text-slate-500 leading-relaxed">{feat.desc}</p>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-32">
         <div className="max-w-7xl mx-auto px-6 space-y-20">
            <div className="text-center space-y-4">
               <h2 className="text-4xl md:text-5xl font-display font-bold">Planos Simples e Transparentes</h2>
               <p className="text-slate-500 text-lg">Comece a gerar leads e vendas hoje mesmo.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
               <div className="p-10 bg-white border border-slate-200 rounded-[40px] space-y-8">
                  <div className="space-y-2">
                     <h3 className="font-bold text-slate-400 uppercase tracking-widest text-sm">Starter</h3>
                     <div className="text-5xl font-display font-bold">Grátis</div>
                  </div>
                  <ul className="space-y-4 text-slate-600 font-medium">
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-500" /> 3 Landing Pages Ativas</li>
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-500" /> Gerador IA Básico</li>
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-500" /> Domínio PageGen</li>
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-500" /> Editor em Tempo Real</li>
                  </ul>
                  <button onClick={loginWithGoogle} className="w-full py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all">Começar Agora</button>
               </div>
               <div className="p-10 bg-slate-950 text-white border border-slate-900 rounded-[40px] space-y-8 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-6 right-6 px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold text-white uppercase border border-white/10">Popular</div>
                  <div className="space-y-2">
                     <h3 className="font-bold text-slate-500 uppercase tracking-widest text-sm">Pro</h3>
                     <div className="text-5xl font-display font-bold">R$ 97<span className="text-xl text-slate-500 font-medium">/mês</span></div>
                  </div>
                  <ul className="space-y-4 font-medium">
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-400" /> Landing Pages Ilimitadas</li>
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-400" /> Gerador IA Avançado</li>
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-400" /> Domínio Personalizado</li>
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-400" /> Analytics Avançado</li>
                     <li className="flex gap-3 items-center"><Check className="w-5 h-5 text-emerald-400" /> Suporte Prioritário</li>
                  </ul>
                  <button onClick={loginWithGoogle} className="w-full py-4 bg-white text-black rounded-2xl font-bold hover:bg-slate-100 transition-all">Eu quero o Pro</button>
               </div>
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-slate-950 text-white">
         <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12 border-b border-slate-900 pb-20 mb-20">
            <div className="space-y-6 md:col-span-2">
               <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-white rounded flex items-center justify-center">
                    <Wand2 className="w-4 h-4 text-black" />
                  </div>
                  <span className="text-xl font-display font-bold">PageGen AI</span>
               </div>
               <p className="text-slate-500 max-w-sm leading-relaxed">A plataforma líder para criação de landing pages de alta conversão usando IA. Construído para empreendedores que buscam excelência.</p>
            </div>
            <div className="space-y-6">
               <h4 className="font-bold uppercase tracking-widest text-xs text-slate-400">Produto</h4>
               <ul className="space-y-4 text-slate-500 text-sm font-medium">
                  <li><a href="#" className="hover:text-white transition-colors">Funcionalidades</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Templates</a></li>
               </ul>
            </div>
            <div className="space-y-6">
               <h4 className="font-bold uppercase tracking-widest text-xs text-slate-400">Suporte</h4>
               <ul className="space-y-4 text-slate-500 text-sm font-medium">
                  <li><a href="#" className="hover:text-white transition-colors">Central de Ajuda</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Contato</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
               </ul>
            </div>
         </div>
         <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-600 text-xs font-bold uppercase tracking-widest">
            <div>© 2024 PageGen AI. Todos os direitos reservados.</div>
            <div className="flex gap-8">
               <a href="#">Privacidade</a>
               <a href="#">Termos</a>
            </div>
         </div>
      </footer>
    </div>
  );
}
