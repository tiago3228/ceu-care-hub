// Ponto único de entrada no aplicativo: as telas importam daqui, nunca direto do provedor de login.
// As contas são as mesmas do sistema web.
import { supabase } from "../integrations/supabase/client";
import { ApiError, entrarComUsuario } from "./api.gen";
import { signIn, signOut, useSession } from "./supabase-auth";

export { useSession };

/** Recusa de login com um texto que já pode ser mostrado para a pessoa. */
export class ErroDeEntrada extends Error {}

const RECUSA = "Usuário ou senha incorretos.";
const SEM_CONEXAO = "Não foi possível entrar. Confira a internet e tente de novo.";

/** Entra com e-mail ou com o nome de usuário do sistema (ex.: "admin"). */
export async function entrar(login: string, senha: string): Promise<void> {
  const valor = login.trim();
  if (valor.includes("@")) {
    try {
      await signIn(valor.toLowerCase(), senha);
    } catch (erro) {
      const status = (erro as { status?: number } | null)?.status;
      throw new ErroDeEntrada(status === 400 || status === 401 ? RECUSA : SEM_CONEXAO);
    }
    return;
  }
  let tokens: { accessToken: string; refreshToken: string };
  try {
    tokens = await entrarComUsuario({ login: valor, senha });
  } catch (erro) {
    throw new ErroDeEntrada(erro instanceof ApiError && erro.status === 401 ? RECUSA : SEM_CONEXAO);
  }
  const { error } = await supabase.auth.setSession({
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  });
  if (error) throw new ErroDeEntrada(SEM_CONEXAO);
}

export async function sair(): Promise<void> {
  await signOut();
}
