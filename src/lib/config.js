// Configuração pública do Supabase. As variáveis PUBLIC_* são embutidas no
// build; a chave anon é pública por natureza — quem protege os dados é a RLS.
// Sem as duas variáveis, o site e o painel rodam em modo demonstração local.

const url = import.meta.env.PUBLIC_SUPABASE_URL;
const chave = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

export const supabaseUrl = typeof url === 'string' ? url.trim() : '';
export const supabaseKey = typeof chave === 'string' ? chave.trim() : '';
export const modoDemo = !supabaseUrl || !supabaseKey;
export const LOJA = 'terra-viva';
