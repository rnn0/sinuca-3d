// Configuração do multiplayer (Supabase Realtime).
// Valores em: Supabase > Project Settings > API Keys / Data API.
// Use SOMENTE a chave pública (publishable/anon). Nunca coloque a secret/service_role aqui.
// O jogo só usa canais Realtime (broadcast + presence), sem banco de dados.
window.SINUCA_CONFIG = {
  url: "COLE_AQUI_A_PROJECT_URL", // ex.: https://abcdefgh.supabase.co
  key: "sb_publishable_fUlIhfGMvsQrPMR3VHL1rw_FqHg_2rR"
};
