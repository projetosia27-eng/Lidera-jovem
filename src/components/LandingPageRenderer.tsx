import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import * as LucideIcons from 'lucide-react';
import { PageConfig } from '../types';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface RendererProps {
  config: PageConfig;
  pageId?: string;
  preview?: boolean;
  exportMode?: boolean;
}

export function LandingPageRenderer({ config, pageId, preview, exportMode }: RendererProps) {
  const [checkoutStep, setCheckoutStep] = useState(0);
  const [leadSent, setLeadSent] = useState(false);
  const [email, setEmail] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card'|'pix'>('card');
  const [checkoutProcessing, setCheckoutProcessing] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const renderIcon = (name: string, className?: string) => {
    const Icon = (LucideIcons as any)[name] || LucideIcons.HelpCircle;
    return <Icon className={className || "w-6 h-6"} />;
  };

  const handleLeadCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (preview || !pageId) return;
    try {
      await addDoc(collection(db, 'pages', pageId, 'leads'), {
        email,
        createdAt: serverTimestamp(),
      });
      setLeadSent(true);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCheckoutProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (preview) {
        alert("Modo de pré-visualização. Nenhum pagamento real será processado.");
        return;
    }
    setCheckoutProcessing(true);
    try {
        const resp = await fetch('/api/create-preference', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: selectedPlan?.name || 'Assinatura',
                price: selectedPlan ? Number(selectedPlan.price.replace(/[^\d]/g, '')) / 100 : 99.00,
                quantity: 1
            })
        });
        const { id } = await resp.json();
        window.location.href = `https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=${id}`;
    } catch (error) {
        console.error(error);
        alert('Erro ao processar pagamento');
        setCheckoutProcessing(false);
    }
  };

  return (
    <div 
      className={cn(
        "min-h-screen selection:bg-black selection:text-white",
        config.theme?.darkMode ? "bg-slate-950 text-white" : "bg-white text-slate-900"
      )}
      style={{ fontFamily: config.theme?.fontFamily || 'Inter' }}
    >
      {/* Header */}
      <nav className="p-6 flex items-center justify-between max-w-7xl mx-auto">
        <div className="text-xl font-display font-bold tracking-tight">{config.footer?.logo || 'PageGen'}</div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium opacity-70">
          {config.footer?.links?.map((link, i) => (
            <a key={i} href={link.href} className="hover:opacity-100 transition-opacity">{link.label}</a>
          ))}
        </div>
        <button 
          onClick={() => setShowCheckout(true)}
          style={{ backgroundColor: config.theme?.primaryColor }}
          className="px-5 py-2.5 rounded-full text-white text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          {config.hero?.cta}
        </button>
      </nav>

      {/* Hero */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            {config.hero?.showTrustBadge && (
              <motion.div 
                {...(exportMode ? {} : { initial: { opacity: 0, y: 10 }, whileInView: { opacity: 1, y: 0 } })}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-widest border border-slate-200"
              >
                <LucideIcons.Shield className="w-3 h-3" />
                Trusted by 500+ users
              </motion.div>
            )}
            <motion.h1 
              {...(exportMode ? {} : { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, transition: { duration: 0.8 } })}
              className="text-5xl md:text-7xl font-display font-bold leading-[1.1] tracking-tight"
            >
              {config.hero?.headline}
            </motion.h1>
            <motion.p 
              {...(exportMode ? {} : { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: 0.2 } })}
              className="text-xl text-slate-500 max-w-xl leading-relaxed"
            >
              {config.hero?.subheadline}
            </motion.p>
            <motion.div 
              {...(exportMode ? {} : { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: 0.4 } })}
              className="flex flex-col sm:flex-row gap-4"
            >
              <button 
                onClick={() => setShowCheckout(true)}
                style={{ backgroundColor: config.theme?.primaryColor }}
                className="px-8 py-4 rounded-xl text-white font-bold text-lg shadow-2xl shadow-slate-200 hover:scale-[1.02] active:scale-[0.98] transition-all animate-pulse"
              >
                {config.hero?.cta}
              </button>
              <button className="px-8 py-4 rounded-xl font-bold text-lg border border-slate-200 hover:bg-slate-50 transition-all">
                Ver demonstração
              </button>
            </motion.div>
          </div>
          
          <motion.div 
            {...(exportMode ? {} : { initial: { opacity: 0, scale: 0.8 }, whileInView: { opacity: 1, scale: 1 }, transition: { duration: 1, delay: 0.3 } })}
            className="relative w-full h-full flex justify-center items-center"
          >
            {config.heroImage ? (
               <motion.div 
                  animate={{ 
                    y: [0, -20, 0],
                    scale: [1, 1.05, 1],
                    boxShadow: [
                      "0px 20px 40px rgba(0,0,0,0.2)",
                      "0px 40px 80px rgba(0,0,0,0.4)",
                      "0px 20px 40px rgba(0,0,0,0.2)"
                    ]
                  }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className="relative w-full rounded-[40px] overflow-visible z-20"
               >
                  <img src={config.heroImage} alt="Hero" className="w-full h-auto object-cover rounded-[40px]" />
               </motion.div>
            ) : (
               <>
                 <div className="absolute -inset-4 bg-gradient-to-tr from-slate-200 to-white rounded-3xl blur-2xl opacity-50"></div>
                 <div className="relative w-full aspect-square bg-slate-50 rounded-[40px] border border-slate-200 flex items-center justify-center p-12 overflow-hidden shadow-inner">
                    <div className="grid grid-cols-2 gap-4 w-full">
                       {[1,2,3,4].map(i => (
                         <div key={i} className="aspect-video bg-white rounded-2xl border border-slate-200 shadow-sm p-4 animate-pulse">
                           <div className="w-1/2 h-2 bg-slate-100 rounded-full mb-2"></div>
                           <div className="w-full h-2 bg-slate-50 rounded-full"></div>
                         </div>
                       ))}
                    </div>
                 </div>
               </>
            )}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className={cn("py-32", config.theme?.darkMode ? "bg-slate-950" : "bg-slate-50/50")}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
            <h2 className={cn("text-3xl md:text-5xl font-display font-bold tracking-tight", config.theme?.darkMode ? "text-white" : "text-slate-900")}>{config.features?.title}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {config.features?.items?.map((item, i) => (
              <motion.div 
                key={i}
                {...(exportMode ? {} : { initial: { opacity: 0, scale: 0.9 }, whileInView: { opacity: 1, scale: 1 }, whileHover: { y: -10 }, transition: { duration: 0.3 } })}
                className={cn(
                  "p-8 rounded-[32px] border space-y-6 transition-all duration-500",
                  config.theme?.darkMode ? "bg-slate-900 border-slate-800 shadow-xl hover:border-slate-700" : "bg-white border-slate-100 shadow-lg hover:shadow-xl hover:shadow-slate-200/50"
                )}
              >
                <div 
                  style={{ backgroundColor: config.theme?.primaryColor + '20', color: config.theme?.primaryColor }}
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                >
                  {renderIcon(item.icon)}
                </div>
                <div className="space-y-2">
                  <h3 className={cn("text-xl font-bold", config.theme?.darkMode ? "text-white" : "text-slate-900")}>{item.title}</h3>
                  <p className={cn("leading-relaxed", config.theme?.darkMode ? "text-slate-400" : "text-slate-500")}>{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      {/* Video */}
      {config.videoUrl && (
        <section className="py-32">
          <div className="max-w-5xl mx-auto px-6">
             <div className="aspect-video bg-black rounded-[40px] overflow-hidden shadow-2xl">
                <iframe src={config.videoUrl} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
             </div>
          </div>
        </section>
      )}
      {/* Testimonials */}
      {config.testimonials && (
        <section className="py-32 bg-white">
          <div className="max-w-7xl mx-auto px-6 text-center space-y-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold">{config.testimonials.title}</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {config.testimonials.items.map((t, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "p-8 rounded-[32px] space-y-6 text-left border transition-all duration-300 hover:shadow-xl",
                    config.theme?.darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-100 text-slate-800"
                  )}
                >
                  <p className={cn("leading-relaxed italic", config.theme?.darkMode ? "text-slate-400" : "text-slate-600")}>"{t.content}"</p>
                  <div className="flex items-center gap-4">
                    <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full ring-2 ring-slate-100" />
                    <div>
                      <div className={cn("font-bold", config.theme?.darkMode ? "text-white" : "text-slate-900")}>{t.name}</div>
                      <div className="text-sm text-slate-500">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      {config.pricing && (
        <section className="py-32 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 text-center space-y-20">
             <div className="space-y-4">
              <h2 className="text-4xl md:text-6xl font-display font-bold">{config.pricing.title}</h2>
              <p className="text-xl text-slate-500">{config.pricing.subtitle}</p>
             </div>
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
               {config.pricing.plans.map((plan, i) => (
                 <div 
                   key={i}
                   className={cn(
                     "relative p-10 rounded-[40px] border transition-all text-left flex flex-col h-full overflow-hidden hover:scale-105 duration-300",
                     plan.featured 
                      ? "bg-black text-white border-black shadow-2xl z-10" 
                      : config.theme?.darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
                   )}
                 >
                   <div className="space-y-6 flex-1">
                     <div className="space-y-2">
                      <h3 className="text-lg font-bold opacity-80 uppercase tracking-widest">{plan.name}</h3>
                      <div className="text-5xl font-display font-bold">{plan.price}</div>
                     </div>
                     <ul className="space-y-4">
                       {plan.features.map((f, fi) => (
                         <li key={fi} className="flex items-start gap-3 text-sm opacity-80 leading-relaxed font-medium">
                           <LucideIcons.Check className="w-5 h-5 shrink-0" />
                           {f}
                         </li>
                       ))}
                     </ul>
                   </div>
                   <button 
                     onClick={() => setShowCheckout(true)}
                     className={cn(
                       "mt-10 py-4 px-8 rounded-2xl font-bold transition-all",
                       plan.featured ? "bg-white text-black hover:bg-slate-100" : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                     )}
                   >
                     Começar agora
                   </button>
                 </div>
               ))}
             </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-20 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12 text-center md:text-left">
           <div className="space-y-4">
             <div className="text-2xl font-display font-bold tracking-tight">{config.footer?.logo}</div>
             <p className="text-slate-400 text-sm">{config.footer?.copyright}</p>
           </div>
           <div className="flex gap-12 font-medium text-slate-500">
            {config.footer?.links?.map((link, i) => (
              <a key={i} href={link.href} className="hover:text-black transition-colors">{link.label}</a>
            ))}
           </div>
        </div>
      </footer>
      {/* WhatsApp Floating Button */}
      {config.whatsapp && (
        <a
          href={`https://wa.me/${config.whatsapp.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-xl hover:scale-110 transition-transform"
        >
          <LucideIcons.MessageCircle className="w-8 h-8" />
        </a>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        (() => {
          const modalContent = (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden my-8"
              >
            {checkoutSuccess ? (
              <div className="p-12 text-center space-y-6">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                  <LucideIcons.CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-display font-bold text-slate-900">Pagamento Confirmado!</h3>
                  <p className="text-slate-500">Seu pedido foi processado com sucesso. Verifique seu e-mail para mais detalhes.</p>
                </div>
                <button 
                  onClick={() => { setShowCheckout(false); setCheckoutSuccess(false); }}
                  className="px-8 py-3 bg-black text-white font-bold rounded-xl hover:bg-slate-800 transition-all w-full"
                >
                  Continuar
                </button>
              </div>
            ) : (
              <>
                <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                  <h3 className="text-xl font-display font-bold text-slate-900">Finalizar Compra</h3>
                  <button 
                    onClick={() => setShowCheckout(false)}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
                  >
                    <LucideIcons.X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 max-h-[70vh] overflow-y-auto">
                  <form id="checkout-form" onSubmit={handleCheckoutProcess} className="space-y-8">
                    {/* User Info */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Seus Dados</h4>
                      <div className="space-y-3">
                         <input type="text" required placeholder="Nome completo" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-black outline-none transition-all" />
                         <input type="email" required placeholder="E-mail" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-black outline-none transition-all" />
                         <input type="tel" required placeholder="Telefone / WhatsApp" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-black outline-none transition-all" />
                      </div>
                    </div>

                    {/* Payment Method */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Pagamento</h4>
                      <div className="grid grid-cols-2 gap-3">
                         <button 
                           type="button"
                           onClick={() => setPaymentMethod('card')}
                           className={cn(
                             "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all",
                             paymentMethod === 'card' ? "border-black bg-slate-50" : "border-slate-200 hover:border-slate-300"
                           )}
                         >
                           <LucideIcons.CreditCard className="w-6 h-6" />
                           <span className="font-semibold text-sm">Cartão</span>
                         </button>
                         <button 
                           type="button"
                           onClick={() => setPaymentMethod('pix')}
                           className={cn(
                             "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all",
                             paymentMethod === 'pix' ? "border-[#00bdae] bg-[#00bdae]/5 text-[#00bdae]" : "border-slate-200 hover:border-slate-300 text-slate-600"
                           )}
                         >
                           <LucideIcons.QrCode className="w-6 h-6" />
                           <span className="font-semibold text-sm">PIX</span>
                         </button>
                      </div>
                      
                      {/* Card Details */}
                      {paymentMethod === 'card' && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3 pt-2">
                           <input type="text" required placeholder="Número do cartão" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-black outline-none transition-all" />
                           <div className="grid grid-cols-2 gap-3">
                             <input type="text" required placeholder="Validade (MM/AA)" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-black outline-none transition-all" />
                             <input type="text" required placeholder="CVV" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-black outline-none transition-all" />
                           </div>
                           <input type="text" required placeholder="Nome no cartão" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-black outline-none transition-all" />
                           <input type="text" required placeholder="CPF/CNPJ" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-black outline-none transition-all" />
                        </motion.div>
                      )}

                      {/* PIX Details */}
                      {paymentMethod === 'pix' && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-2 text-center p-6 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                           <div className="w-32 h-32 bg-white rounded-lg p-2 mx-auto border border-slate-200 flex items-center justify-center">
                             <LucideIcons.QrCode className="w-full h-full text-slate-300" />
                           </div>
                           <div className="space-y-1">
                             <p className="text-sm font-semibold text-slate-900">Escaneie o QR Code</p>
                             <p className="text-xs text-slate-500">Ou copie o código para pagar no seu banco.</p>
                           </div>
                           <button type="button" className="text-sm font-bold text-black border-b border-black pb-0.5 hover:text-slate-600 transition-colors">
                             Copiar código PIX
                           </button>
                        </motion.div>
                      )}
                    </div>
                  </form>
                </div>
                <div className="p-6 border-t border-slate-100 bg-slate-50 sticky bottom-0 z-10">
                  <button 
                    form="checkout-form"
                    type="submit"
                    disabled={checkoutProcessing}
                    style={{ backgroundColor: paymentMethod === 'pix' ? '#00bdae' : config.theme?.primaryColor || 'black' }}
                    className="w-full py-4 rounded-xl text-white font-bold text-lg hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {checkoutProcessing ? (
                      <>
                        <LucideIcons.Loader2 className="w-5 h-5 animate-spin" />
                        Processando...
                      </>
                    ) : (
                      <>
                        <LucideIcons.Lock className="w-5 h-5" />
                        {paymentMethod === 'pix' ? 'Gerar PIX' : 'Concluir Pagamento'}
                      </>
                    )}
                  </button>
                  <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                    <LucideIcons.ShieldCheck className="w-4 h-4" /> Pagamento 100% seguro
                  </p>
                </div>
              </>
            )}
              </motion.div>
            </div>
          );
          if (exportMode || typeof document === 'undefined') return modalContent;
          return createPortal(modalContent, document.body);
        })()
      )}
    </div>
  );
}
