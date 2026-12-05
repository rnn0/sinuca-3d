// Função "turn": entrega ao jogo os servidores ICE (STUN + TURN da Metered) para a voz funcionar em redes fechadas.
// Segredos (Supabase > Edge Functions > Secrets):
//   METERED_DOMAIN  = o endereço do app na Metered, por exemplo sinuqueira.metered.live
//   METERED_API_KEY = a "API Key" de uma credencial TURN (Metered > TURN Server > Credentials)
// A chave fica no servidor; o navegador só recebe usuário e senha do TURN.
// Só quem tem sessão no Supabase (o login anônimo do jogo serve) consegue chamar: verify_jwt fica ligado.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

let cache: { at: number; ice: unknown[] } | null = null;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const dom = (Deno.env.get("METERED_DOMAIN") || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const key = Deno.env.get("METERED_API_KEY");
  if (!dom || !key) return json({ error: "turn_nao_configurado" }, 503);
  if (!cache || Date.now() - cache.at > 10 * 60e3) {
    const r = await fetch(`https://${dom}/api/v1/turn/credentials?apiKey=${encodeURIComponent(key)}`);
    if (!r.ok) return json({ error: "metered_" + r.status }, 502);
    const ice = await r.json();
    if (!Array.isArray(ice)) return json({ error: "metered_formato" }, 502);
    cache = { at: Date.now(), ice };
  }
  return json({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }, ...cache.ice] });
});
