// Webhook secret derived from the bot token: no extra secret to store.
export async function webhookSecret(token) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('polysheep-webhook:' + token));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 48);
}
