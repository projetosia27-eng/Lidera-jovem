import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wand2, 
  Eye, 
  ExternalLink, 
  Rocket, 
  Trash2, 
  Settings, 
  Copy,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Check
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { generateWithGemini } from '../lib/gemini';
import { PageConfig, LandingPage } from '../types';
import { Type } from '@google/genai';
import { cn } from '../lib/utils';
import { Link, useNavigate } from 'react-router-dom';

export function Dashboard() {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchPages = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'pages'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const fetchedPages = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as LandingPage[];
      setPages(fetchedPages.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds));
    } catch (error) {
      console.error('Error fetching pages:', error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchPages();
  }, [user]);

  const handleGenerate = async () => {
    if (!prompt.trim() || !user) return;
    setIsGenerating(true);

    try {
      const pageSchema = {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Short name for the project' },
          slug: { type: Type.STRING, description: 'URL-friendly slug' },
          config: {
            type: Type.OBJECT,
            properties: {
              theme: {
                type: Type.OBJECT,
                properties: {
                  primaryColor: { type: Type.STRING },
                  secondaryColor: { type: Type.STRING },
                  fontFamily: { type: Type.STRING },
                  darkMode: { type: Type.BOOLEAN }
                },
                required: ['primaryColor', 'fontFamily']
              },
              hero: {
                type: Type.OBJECT,
                properties: {
                  headline: { type: Type.STRING },
                  subheadline: { type: Type.STRING },
                  cta: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING },
                  showTrustBadge: { type: Type.BOOLEAN }
                },
                required: ['headline', 'subheadline', 'cta']
              },
              features: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        icon: { type: Type.STRING },
                        title: { type: Type.STRING },
                        description: { type: Type.STRING }
                      }
                    }
                  }
                },
                required: ['title', 'items']
              },
              pricing: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  subtitle: { type: Type.STRING },
                  plans: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        price: { type: Type.STRING },
                        features: { type: Type.ARRAY, items: { type: Type.STRING } },
                        featured: { type: Type.BOOLEAN }
                      }
                    }
                  }
                }
              },
              checkout: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  steps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        fields: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              label: { type: Type.STRING },
                              type: { type: Type.STRING },
                              placeholder: { type: Type.STRING }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        required: ['name', 'slug', 'config']
      };

      const result = await generateWithGemini({
        prompt: `Crie uma landing page de alta conversão para: ${prompt}. Estilo premium Apple/Stripe. Retorne JSON estruturado.`,
        systemInstruction: "Você é um especialista em marketing e design UX. Gere copies persuasivos, gatilhos mentais e estrutura otimizada. Os ícones devem ser nomes de ícones da Lucide React (ex: Rocket, Shield, Star).",
        responseMimeType: 'application/json',
        responseSchema: pageSchema as any,
      });

      const newPageRef = await addDoc(collection(db, 'pages'), {
        userId: user.uid,
        name: result.name || 'Nova Landing Page',
        slug: (result.slug || 'slug-' + Date.now()).toLowerCase().replace(/\s+/g, '-'),
        config: result.config,
        published: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      navigate(`/editor/${newPageRef.id}`);
    } catch (error: any) {
      console.error('Generation error:', error);
      alert(error.message || 'Ocorreu um erro ao gerar sua página. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const [pageToDelete, setPageToDelete] = useState<string | null>(null);

  const confirmDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'pages', id));
      setPages(pages.filter(p => p.id !== id));
      setPageToDelete(null);
    } catch (e: any) {
      console.error('Delete error:', e);
      alert(e.message || 'Erro ao excluir');
      setPageToDelete(null);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-slate-50/50">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Generator Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold tracking-wider uppercase border border-slate-200"
          >
            <Rocket className="w-3 h-3" />
            Gerador Inteligente
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-display font-bold tracking-tight"
          >
            O que vamos vender hoje?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 max-w-2xl mx-auto text-lg"
          >
            Descreva seu produto ou serviço e nossa IA criará uma landing page 
            ultra-premium com copy persuasiva e estrutura de conversão em segundos.
          </motion.p>
        </div>

        {/* Input Bar */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="max-w-3xl mx-auto"
        >
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-slate-200 to-slate-300 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-200 shadow-2xl">
              <input
                type="text"
                placeholder="Ex: Um curso de investimentos para iniciantes..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                className="flex-1 px-4 py-3 bg-transparent outline-none text-slate-800 placeholder:text-slate-400"
              />
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className={cn(
                  "px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all duration-200 shadow-sm",
                  isGenerating || !prompt.trim() 
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                    : "bg-black text-white hover:bg-slate-800 active:scale-95"
                )}
              >
                <Wand2 className={cn("w-4 h-4", isGenerating && "animate-spin")} />
                {isGenerating ? 'Gerando...' : 'Gerar Página'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* My Pages Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold">Meus Projetos</h2>
            <div className="text-sm text-slate-400">{pages.length} páginas criadas</div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-48 bg-slate-100 rounded-xl animate-pulse border border-slate-200" />
              ))}
            </div>
          ) : pages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pages.map((page, idx) => (
                <motion.div
                  key={page.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group relative bg-white rounded-2xl border border-slate-200 p-6 space-y-4 hover:border-slate-400 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg text-slate-900 group-hover:text-black transition-colors">
                        {page.name}
                      </h3>
                      <p className="text-xs text-slate-400 font-mono">/{page.slug}</p>
                    </div>
                    <div className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                      page.published ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-slate-100 text-slate-400 border border-slate-200"
                    )}>
                      {page.published ? 'Ativa' : 'Rascunho'}
                    </div>
                  </div>

                  <div className="pt-4 flex items-center border-t border-slate-100 gap-2">
                    <Link 
                      to={`/editor/${page.id}`}
                      className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Editar
                    </Link>
                    <a 
                      href={`/p/${page.slug}`}
                      target="_blank"
                      className="p-2 text-slate-400 hover:text-black hover:bg-slate-50 rounded-lg transition-all"
                    >
                      <Eye className="w-4 h-4" />
                    </a>
                    <button 
                      onClick={() => setPageToDelete(page.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-200">
              <div className="max-w-xs mx-auto space-y-4">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto border border-slate-100">
                  <Wand2 className="w-6 h-6 text-slate-300" />
                </div>
                <div className="space-y-1">
                  <p className="text-slate-900 font-medium">Nenhuma página ainda</p>
                  <p className="text-sm text-slate-400">Use o gerador acima para criar sua primeira landing page premium.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {pageToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full space-y-6"
          >
            <div className="space-y-2 text-center">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Excluir projeto?</h3>
              <p className="text-sm text-slate-500">Esta ação não pode ser desfeita. A página será removida permanentemente.</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setPageToDelete(null)}
                className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={() => confirmDelete(pageToDelete)}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-colors"
              >
                Excluir
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
