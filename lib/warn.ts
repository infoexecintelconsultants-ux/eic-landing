/** Tells the team in chat, which still works when email does not. Never put personal data in the text.
    Slack: CHAT_WEBHOOK_URL is the incoming webhook. Telegram: it is https://api.telegram.org/bot<token>/sendMessage, with CHAT_ID. */
export async function tellTeam(text: string) {
  const url = process.env.CHAT_WEBHOOK_URL;
  if (!url) return;
  try {
    const res = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ text, chat_id: process.env.CHAT_ID }),
    });
    if (!res.ok) console.error('chat message not sent:', res.status);
  } catch (e) {
    // the name only: the message can contain the secret address
    console.error('chat message not sent:', (e as Error).name);
  }
}

export async function warn(text: string) {
  console.error(text);
  await tellTeam(`Warning: ${text}`);
}
