import { readSnapshot, saveSnapshot } from '../../../lib/leads.ts';

// A finished assessment, stored without a name. The page carries on whatever this answers.
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const snapshot = form && readSnapshot(form);
  if (!snapshot) return new Response(null, { status: 400 });
  try {
    await saveSnapshot(form, snapshot);
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error('assessment not saved:', (e as Error).message);
    return new Response(null, { status: 503 });
  }
}
