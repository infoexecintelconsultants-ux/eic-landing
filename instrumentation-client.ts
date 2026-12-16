import { initBotId } from 'botid/client/core';
import '@/lib/plain-fetch'; // must load before initBotId replaces window.fetch

// Vercel's bot check. It loads nothing until a lead is sent, and lib/human.ts reads its verdict.
initBotId({ protect: [{ path: '/api/lead', method: 'POST' }] });
