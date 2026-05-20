import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Groq } from 'groq-sdk';
import { MercadoPagoConfig, Preference } from 'mercadopago';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const mpConfig = new MercadoPagoConfig({ accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN || '' });
  const preference = new Preference(mpConfig);

  // Mercado Pago API
  app.post('/api/create-preference', async (req, res) => {
    try {
      const { title, price, quantity = 1 } = req.body;
      const result = await preference.create({
        body: {
          items: [{ title, unit_price: Number(price), quantity: Number(quantity) }],
          back_urls: { success: process.env.APP_URL },
          payment_methods: {
            excluded_payment_types: [],
          },
        },
      });
      res.json({ id: result.id });
    } catch (error: any) {
      console.error('Mercado Pago Error:', error);
      res.status(500).json({ error: error.message || 'Erro ao criar preferência' });
    }
  });

  // Groq API Handle
  app.post('/api/generate', async (req, res) => {
    try {
      const { prompt, systemInstruction, responseSchema, responseMimeType } = req.body;
      
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey || apiKey === 'undefined') {
        return res.status(500).json({ error: 'GROQ_API_KEY is missing. Please add your Groq API Key in the AI Studio Secrets panel (Settings menu).' });
      }

      const groq = new Groq({
        apiKey,
      });

      let finalSystemMessage = systemInstruction || "";
      if (responseMimeType === 'application/json') {
        finalSystemMessage += "\n\nYou MUST return raw JSON. Do NOT include markdown code blocks (```json).";
        if (responseSchema) {
          finalSystemMessage += "\nYour response must adhere exactly to the following JSON schema:\n" + JSON.stringify(responseSchema, null, 2);
        }
      }

      const response = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: finalSystemMessage },
          { role: 'user', content: prompt }
        ],
        model: 'llama-3.3-70b-versatile',
        response_format: responseMimeType === 'application/json' ? { type: 'json_object' } : undefined,
      });

      res.json({ text: response.choices[0]?.message?.content || "" });
    } catch (error: any) {
      console.error('Groq API Error:', error);
      let errMsg = error.message;
      if (error.status === 401 || error.message?.includes('Invalid API Key') || error.message?.includes('invalid_api_key')) {
         errMsg = "Chave da API do Groq (GROQ_API_KEY) inválida ou ausente. Adicione uma chave válida na opção 'Secrets' no menu de configurações do AI Studio.";
      }
      res.status(500).json({ error: errMsg });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
