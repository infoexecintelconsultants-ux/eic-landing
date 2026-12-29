import { checkBotId } from 'botid/server';

/** Vercel's verdict on this request. A check that fails or takes over 3 s counts as "no": the lead is stored either way. */
export async function isHuman(): Promise<boolean> {
  let timer;
  try {
    const late = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('no answer in 3 s')), 3000); });
    // the bypass is for local work only; the package ignores it in production
    return (await Promise.race([checkBotId({ developmentOptions: { bypass: 'HUMAN' } }), late])).isHuman;
  } catch (e) {
    console.error('bot check failed:', (e as Error).message);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
