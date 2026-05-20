import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { 
  ChevronLeft, 
  Save, 
  Settings, 
  Type, 
  Palette, 
  Layout, 
  Eye, 
  Rocket,
  CheckCircle2,
  RefreshCw,
  Download,
  Code
} from 'lucide-react';
import { renderToString } from 'react-dom/server';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { LandingPage, PageConfig } from '../types';
import { LandingPageRenderer } from './LandingPageRenderer';
import { generateWithGemini } from '../lib/gemini';
import { cn } from '../lib/utils';

export function Editor() {
  const { id } = useParams();
  const [page, setPage] = useState<LandingPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRebranding, setIsRebranding] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'theme'>('content');

  useEffect(() => {
    const fetchPage = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'pages', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPage({ id: docSnap.id, ...docSnap.data() } as LandingPage);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, [id]);

  const handleSave = async () => {
    if (!page || !id) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'pages', id), {
        config: page.config,
        name: page.name,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const updateConfig = (path: string, value: any) => {
    if (!page) return;
    const newConfig = { ...page.config };
    const parts = path.split('.');
    let current: any = newConfig;
    for (let i = 0; i < parts.length - 1; i++) {
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
    setPage({ ...page, config: newConfig });
  };

  const handleRebrand = async () => {
    if (!page) return;
    setIsRebranding(true);
    try {
      const result = await generateWithGemini({
        prompt: `Melhore as cores e o copy desta landing page: ${JSON.stringify(page.config)}. Torne mais premium e impactante.`,
        systemInstruction: "Você é um diretor de arte sênior. Retorne APENAS o objeto config atualizado em JSON.",
        responseMimeType: 'application/json',
      });
      setPage({ ...page, config: result });
    } catch (error: any) {
      console.error('Rebranding error:', error);
      alert(error.message || 'Ocorreu um erro ao gerar. Tente novamente.');
    } finally {
      setIsRebranding(false);
    }
  };

  const handleDownload = () => {
    if (!page) return;
    const htmlContent = renderToString(
      <LandingPageRenderer config={page.config} pageId={page.id} preview={false} exportMode={true} />
    );

    const fullHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.name}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
    html { fontFamily: ${page.config.theme?.fontFamily || 'Inter'}, sans-serif; }
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${page.slug}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleOpenCodePen = () => {
    if (!page) return;
    const htmlContent = renderToString(
      <LandingPageRenderer config={page.config} pageId={page.id} preview={false} exportMode={true} />
    );

    const fullHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.name}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
    html { fontFamily: ${page.config.theme?.fontFamily || 'Inter'}, sans-serif; }
  </style>
</head>
<body>
  ${htmlContent}
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const form = document.getElementById('checkout-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          alert('Formulário enviado!');
        });
      }
    });
  </script>
</body>
</html>`;

    const data = {
      title: page.name,
      html: fullHtml,
      editors: "100",
    };

    const form = document.createElement('form');
    form.action = 'https://codepen.io/pen/define';
    form.method = 'POST';
    form.target = '_blank';

    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'data';
    input.value = JSON.stringify(data);

    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  };

  const handlePublish = async () => {
    if (!page) return;
    const zip = new JSZip();
    
    const htmlContent = renderToString(
      <LandingPageRenderer config={page.config} pageId={page.id} preview={false} exportMode={true} />
    );

    const fullHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.name}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
    html { fontFamily: ${page.config.theme?.fontFamily || 'Inter'}, sans-serif; }
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;

    zip.file("index.html", fullHtml);
    zip.file("script.js", `
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Formulário enviado! Implemente a lógica de processamento aqui.');
    });
  }
});
    `);
    
    const content = await zip.generateAsync({type:"blob"});
    saveAs(content, `${page.slug}.zip`);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50">Carregando editor...</div>;
  if (!page) return <div className="min-h-screen flex items-center justify-center bg-slate-50">Página não encontrada.</div>;

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Top Bar */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-20 shrink-0">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-slate-500" />
          </Link>
          <div className="hidden sm:block h-4 w-px bg-slate-200 mx-2" />
          <div className="hidden sm:block">
            <h1 className="font-semibold text-slate-900">{page.name}</h1>
            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest leading-none">/p/{page.slug}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          <button 
            onClick={handleRebrand}
            disabled={isRebranding}
            className="flex items-center gap-2 px-2 sm:px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-50 rounded-lg hover:bg-slate-100 border border-slate-200 transition-all disabled:opacity-50"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", isRebranding && "animate-spin")} />
            <span className="hidden sm:inline">IA</span>
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm font-bold bg-black text-white rounded-xl hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            <Save className={cn("w-4 h-4", isSaving && "animate-pulse")} />
            <span className="hidden sm:inline">{isSaving ? 'Salvando...' : 'Salvar'}</span>
          </button>
          
          <button 
            onClick={handleDownload}
            className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-bold bg-white text-slate-800 rounded-xl hover:bg-slate-100 border border-slate-200 transition-all shadow-sm"
          >
            <Download className="w-4 h-4" />
            Baixar
          </button>
          <button 
            onClick={handleOpenCodePen}
            className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-bold bg-white text-slate-800 rounded-xl hover:bg-slate-100 border border-slate-200 transition-all shadow-sm"
          >
            <Code className="w-4 h-4" />
            CodePen
          </button>
          <button 
            onClick={handlePublish}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm font-bold bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
          >
            <Rocket className="w-4 h-4" />
            <span className="hidden sm:inline">Publicar</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Sidebar - Editor Controls */}
        <aside className="w-full md:w-80 bg-white border-b md:border-r border-slate-200 flex flex-col max-h-[40vh] md:max-h-full overflow-hidden shadow-2xl z-10 shrink-0">
          <div className="p-2 sm:p-4 border-b border-slate-100 grid grid-cols-2 gap-2">
            <button 
              onClick={() => setActiveTab('content')}
              className={cn(
                "flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all",
                activeTab === 'content' ? "bg-slate-100 text-black" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <Type className="w-3.5 h-3.5" />
              Conteúdo
            </button>
            <button 
              onClick={() => setActiveTab('theme')}
              className={cn(
                "flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all",
                activeTab === 'theme' ? "bg-slate-100 text-black" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <Palette className="w-3.5 h-3.5" />
              Design
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 scrollbar-hide">
            {activeTab === 'content' ? (
              <div className="space-y-8">
                {/* Hero Section */}
                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Hero Section</label>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-slate-500">Headline</span>
                      <textarea 
                        value={page.config.hero.headline}
                        onChange={(e) => updateConfig('hero.headline', e.target.value)}
                        className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm focus:border-black outline-none transition-all"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-slate-500">Subheadline</span>
                      <textarea 
                        value={page.config.hero.subheadline}
                        onChange={(e) => updateConfig('hero.subheadline', e.target.value)}
                        className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm focus:border-black outline-none transition-all"
                        rows={4}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-slate-500">Texto do CTA</span>
                      <input 
                        type="text"
                        value={page.config.hero.cta}
                        onChange={(e) => updateConfig('hero.cta', e.target.value)}
                        className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm focus:border-black outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Integrations Section */}
                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Integrações & Mídia</label>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-slate-500">WhatsApp (Número)</span>
                      <input 
                        type="text"
                        value={page.config.whatsapp || ''}
                        onChange={(e) => updateConfig('whatsapp', e.target.value)}
                        className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm focus:border-black outline-none transition-all"
                        placeholder="Ex: 5511999999999"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-slate-500">Video Embed URL</span>
                      <input 
                        type="text"
                        value={page.config.videoUrl || ''}
                        onChange={(e) => updateConfig('videoUrl', e.target.value)}
                        className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm focus:border-black outline-none transition-all"
                        placeholder="Ex: https://www.youtube.com/embed/..."
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-slate-500">Imagem Principal (URL)</span>
                      <input 
                        type="text"
                        value={page.config.heroImage || ''}
                        onChange={(e) => updateConfig('heroImage', e.target.value)}
                        className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm focus:border-black outline-none transition-all"
                        placeholder="Ex: https://sua-imagem.com/img.png"
                      />
                    </div>
                  </div>
                </div>

                {/* Features Section */}
                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Funcionalidades</label>
                  <div className="space-y-3">
                    <input 
                      type="text"
                      value={page.config.features.title}
                      onChange={(e) => updateConfig('features.title', e.target.value)}
                      className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm font-bold focus:border-black outline-none"
                    />
                    {page.config.features.items.map((item, i) => (
                      <div key={i} className="p-3 border border-slate-100 rounded-xl space-y-2">
                        <input 
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const newItems = [...page.config.features.items];
                            newItems[i].title = e.target.value;
                            updateConfig('features.items', newItems);
                          }}
                          className="w-full bg-transparent font-semibold text-sm outline-none"
                        />
                         <textarea 
                          value={item.description}
                          onChange={(e) => {
                            const newItems = [...page.config.features.items];
                            newItems[i].description = e.target.value;
                            updateConfig('features.items', newItems);
                          }}
                          className="w-full bg-transparent text-xs text-slate-500 outline-none resize-none"
                          rows={2}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Identidade Visual</label>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="text-xs font-medium text-slate-500">Cor Principal</span>
                      <div className="flex items-center gap-3">
                        <input 
                          type="color" 
                          value={page.config.theme.primaryColor}
                          onChange={(e) => updateConfig('theme.primaryColor', e.target.value)}
                          className="w-10 h-10 rounded-lg border-2 border-white shadow-sm ring-1 ring-slate-200 cursor-pointer"
                        />
                        <input 
                          type="text" 
                          value={page.config.theme.primaryColor}
                          onChange={(e) => updateConfig('theme.primaryColor', e.target.value)}
                          className="flex-1 p-2 bg-slate-50 rounded-lg border border-slate-100 text-xs font-mono uppercase"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-xs font-medium text-slate-500">Tipografia</span>
                      <select 
                        value={page.config.theme.fontFamily}
                        onChange={(e) => updateConfig('theme.fontFamily', e.target.value)}
                        className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm focus:border-black outline-none"
                      >
                        <option value="Inter">Inter (Padrão)</option>
                        <option value="Outfit">Outfit (Display)</option>
                        <option value="Space Grotesk">Space Grotesk (Tech)</option>
                        <option value="Libre Baskerville">Libre Baskerville (Luxury)</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="space-y-0.5">
                        <span className="text-sm font-semibold">Dark Mode</span>
                        <p className="text-[10px] text-slate-400">Ativar tema escuro na página</p>
                      </div>
                      <button 
                        onClick={() => updateConfig('theme.darkMode', !page.config.theme.darkMode)}
                        className={cn(
                          "w-12 h-6 rounded-full p-1 transition-all duration-200 flex items-center",
                          page.config.theme.darkMode ? "bg-black justify-end" : "bg-slate-200 justify-start"
                        )}
                      >
                        <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Real-time Preview Area */}
        <main className="flex-1 bg-slate-200 p-4 lg:p-8 overflow-y-auto flex flex-col items-center">
          <div className="w-full max-w-5xl rounded-3xl sm:rounded-[40px] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] bg-white min-h-[80vh]">
            <LandingPageRenderer config={page.config} pageId={page.id} preview={true} exportMode={false} />
          </div>
        </main>
      </div>
    </div>
  );
}
