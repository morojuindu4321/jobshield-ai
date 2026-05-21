import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

import { fileURLToPath } from 'url';

dotenv.config();

// Determine directory name safely for both ESM (tsx dev) and CommonJS (esbuild bundled start)
const currentDirName = typeof __dirname !== 'undefined'
  ? __dirname
  : path.dirname(fileURLToPath(import.meta.url));

const isProd = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const rootDir = process.cwd();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API endpoint for Gemini models - lazy initialized per-request
  app.post('/api/gemini/generate', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({
          error: 'GEMINI_API_KEY environment variable is not defined. Please configure it in Settings > Secrets in AI Studio.'
        });
      }

      const { prompt, systemInstruction, responseSchema, model, fileContent } = req.body;

      // Lazy load SDK client
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const selectedModel = model || 'gemini-3.5-flash';

      const config: any = {};
      if (systemInstruction) {
        config.systemInstruction = systemInstruction;
      }
      if (responseSchema) {
        config.responseMimeType = 'application/json';
        config.responseSchema = responseSchema;
      }

      let contents: any;
      if (fileContent && fileContent.data && fileContent.mimeType) {
        const filePart = {
          inlineData: {
            mimeType: fileContent.mimeType,
            data: fileContent.data,
          }
        };
        const textPart = {
          text: prompt || 'Analyze this uploaded item for recruitment authentication.'
        };
        contents = { parts: [filePart, textPart] };
      } else {
        contents = prompt;
      }

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents,
        config,
      });

      return res.json({ text: response.text });
    } catch (err: any) {
      console.error('Gemini API Error:', err);
      return res.status(500).json({ error: err.message || 'An error occurred during Gemini processing.' });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(rootDir, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    // Serve production static assets from dist
    app.use(express.static(path.resolve(rootDir, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(rootDir, 'dist/index.html'));
    });
  }

  // Bind to 0.0.0.0 because it runs on Cloud Run, port 3000 or custom PORT
  let currentPort = PORT;

  function tryListen(portToTry: number) {
    const server = app.listen(portToTry, '0.0.0.0', () => {
      console.log(`\n=============================================================`);
      console.log(`🚀 Server successfully started in ${isProd ? 'production' : 'development'} mode!`);
      console.log(`👉 Access locally in your browser: http://localhost:${portToTry}`);
      console.log(`⚠️  Do NOT open http://0.0.0.0:${portToTry} in your browser.`);
      console.log(`   Windows systems do not resolve 0.0.0.0 correctly. Always use: http://localhost:${portToTry}`);
      console.log(`=============================================================\n`);
    });

    server.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        const isEnvPort = !!process.env.PORT;
        if (isEnvPort || isProd) {
          console.error(`❌ Port ${portToTry} is already in use and cannot be changed (forced via environment/production).`);
          process.exit(1);
        } else {
          console.log(`⚠️  Port ${portToTry} is already in use on your machine.`);
          console.log(`🔄 Trying next available port: ${portToTry + 1}...`);
          tryListen(portToTry + 1);
        }
      } else {
        console.error('🔴 Server started with error:', err);
      }
    });
  }

  tryListen(currentPort);
}

startServer();
