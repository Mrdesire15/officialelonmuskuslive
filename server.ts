import 'dotenv/config';
import express from 'express';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface CryptoNewsItem {
  headline: string;
  summary: string;
  coinTag: string;
  sentiment: 'Bullish' | 'Neutral' | 'Alert';
  sourceTitle: string;
  publishedHint: string;
  url?: string;
}

interface GroundingSource {
  title: string;
  uri: string;
}

const TOPIC_PROMPTS: Record<string, string> = {
  all: 'latest breaking cryptocurrency market headlines covering Bitcoin (BTC), Ethereum (ETH), Dogecoin (DOGE), Solana (SOL), ETF flows, and crypto regulation today',
  bitcoin: 'latest Bitcoin (BTC) price news, institutional ETF inflows, halving cycle, mining, and corporate Bitcoin treasury news today',
  elon: 'latest news about Elon Musk, Dogecoin (DOGE), X Payments crypto integration, Tesla Bitcoin holdings, D.O.G.E. department updates, and Elon Musk crypto market impact',
  altcoins: 'latest Ethereum (ETH), Solana (SOL), BNB, Litecoin (LTC), AI crypto tokens, and major altcoin ecosystem headlines today',
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractJsonArray(rawText: string): CryptoNewsItem[] {
  const cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  const startIdx = cleaned.indexOf('[');
  const endIdx = cleaned.lastIndexOf(']');
  if (startIdx !== -1 && endIdx > startIdx) {
    const slice = cleaned.slice(startIdx, endIdx + 1);
    try {
      const parsed = JSON.parse(slice);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item) => item && typeof item.headline === 'string')
          .map((item) => ({
            headline: String(item.headline).trim(),
            summary: typeof item.summary === 'string' ? item.summary.trim() : '',
            coinTag:
              typeof item.coinTag === 'string' && item.coinTag.trim()
                ? item.coinTag.trim().toUpperCase().slice(0, 10)
                : 'CRYPTO',
            sentiment:
              item.sentiment === 'Bullish' || item.sentiment === 'Alert'
                ? item.sentiment
                : 'Neutral',
            sourceTitle:
              typeof item.sourceTitle === 'string' && item.sourceTitle.trim()
                ? item.sourceTitle.trim()
                : 'Google Search Grounded',
            publishedHint:
              typeof item.publishedHint === 'string' && item.publishedHint.trim()
                ? item.publishedHint.trim()
                : 'Recent',
          }));
      }
    } catch {
      // Fallback to line-based parsing below if JSON parsing fails
    }
  }

  // Graceful structured text fallback if search-grounded prose wasn't strict JSON
  const lines = cleaned
    .split('\n')
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length > 20);

  return lines.slice(0, 6).map((line) => ({
    headline: line.slice(0, 140),
    summary: line.length > 140 ? line : 'Live market intelligence grounded via Google Search.',
    coinTag: /doge|elon|musk/i.test(line)
      ? 'DOGE'
      : /bitcoin|btc/i.test(line)
      ? 'BTC'
      : /eth|ethereum/i.test(line)
      ? 'ETH'
      : /sol|solana/i.test(line)
      ? 'SOL'
      : 'CRYPTO',
    sentiment: /surge|rally|high|approve|gain|inflow|bull/i.test(line)
      ? 'Bullish'
      : /drop|warn|sec|hack|crash|risk|ban/i.test(line)
      ? 'Alert'
      : 'Neutral',
    sourceTitle: 'Google Search',
    publishedHint: 'Live Search',
  }));
}

async function startServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  app.use(express.json({ limit: '1mb' }));

  const handleCryptoNews = async (req: express.Request, res: express.Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured. Open Settings > Secrets in AI Studio and add your Gemini API key to load live Google Search Grounded crypto news.',
      });
      return;
    }

    const rawTopic =
      typeof req.body?.topic === 'string'
        ? req.body.topic
        : typeof req.query?.topic === 'string'
        ? req.query.topic
        : 'all';
    const topicKey = rawTopic in TOPIC_PROMPTS ? rawTopic : 'all';
    const topicFocus = TOPIC_PROMPTS[topicKey];

    const prompt = `Search the web right now and gather 6 of the most important, current cryptocurrency news headlines focused on: ${topicFocus}.

Return ONLY a valid JSON array of 6 objects (no markdown outside the JSON array) where each object has:
- "headline": concise news headline (max 110 characters)
- "summary": 1-2 sentence factual summary based strictly on current search results (max 220 characters)
- "coinTag": primary ticker/category ("BTC", "DOGE", "ETH", "SOL", "XRP", "ALT", or "MARKET")
- "sentiment": exactly one of "Bullish", "Neutral", or "Alert"
- "sourceTitle": name of the news publication
- "publishedHint": relative recency like "Today", "2h ago", or date`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a real-time financial crypto news desk assistant. Always rely on the googleSearch tool for current facts and return strictly valid JSON array entries.',
        },
      });

      const rawText = (response.text ?? '').trim();
      const groundingMeta = response.candidates?.[0]?.groundingMetadata;
      const chunks = groundingMeta?.groundingChunks ?? [];
      const searchQueries = groundingMeta?.webSearchQueries ?? [];

      const sources: GroundingSource[] = [];
      const seenUris = new Set<string>();
      for (const chunk of chunks) {
        const uri = chunk.web?.uri;
        const title = chunk.web?.title;
        if (uri && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({
            title: title || new URL(uri).hostname.replace(/^www\./, ''),
            uri,
          });
        }
      }

      const items = extractJsonArray(rawText).map((item, idx) => ({
        ...item,
        url: sources[idx]?.uri || sources[0]?.uri,
      }));

      res.json({
        topic: topicKey,
        fetchedAt: new Date().toISOString(),
        items,
        sources: sources.slice(0, 10),
        searchQueries,
      });
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : 'Failed to fetch live crypto news.';
      let friendlyMsg = rawMsg;
      try {
        const parsed = JSON.parse(rawMsg);
        if (parsed?.error?.message) {
          friendlyMsg = String(parsed.error.message);
        }
      } catch {
        // Keep rawMsg if not JSON
      }

      const status =
        /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMsg)
          ? 403
          : /RESOURCE_EXHAUSTED|429|quota/i.test(rawMsg)
          ? 429
          : 502;
      res.status(status).json({
        error:
          status === 403
            ? 'Gemini API key check failed (PERMISSION_DENIED / API_KEY_INVALID). Verify your key in Settings > Secrets.'
            : status === 429
            ? 'Live crypto search quota limit reached (429). Check your API plan or Settings > Secrets, then tap Try Again.'
            : friendlyMsg,
      });
    }
  };

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, status: 'active', timestamp: new Date().toISOString() });
  });
  app.get('/api/crypto-news', handleCryptoNews);
  app.post('/api/crypto-news', handleCryptoNews);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-hmr-ws-in-preview',
          enforce: 'post',
          transform(code: string, id: string) {
            if (
              id.includes('vite/dist/client/client.mjs') ||
              id === '/@vite/client'
            ) {
              const patched = code.replace(
                /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
                'const transport = normalizeModuleRunnerTransport({ connect() {}, disconnect() {}, send() {} });'
              );
              return {
                code: patched,
                map: null,
              };
            }
            return undefined;
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const msg = err instanceof Error ? err.message : 'Unexpected server error';
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      }
    }
  );

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
