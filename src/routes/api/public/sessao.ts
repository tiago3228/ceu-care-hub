import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

// Quem está usando o aplicativo: os mesmos perfis e permissões por módulo do sistema web.
const Sessao = z.object({
  userId: z.string(),
  nome: z.string(),
  username: z.string().nullable(),
  setor: z.string().nullable(),
  ativo: z.boolean(),
  papeis: z.array(z.string()),
  modulos: z.array(z.string()),
  administrador: z.boolean(),
});

export const Route = createFileRoute("/api/public/sessao")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "obterSessao",
        output: Sessao,
        handler: async ({ supabase, userId }) => {
          const [perfil, papeis, permissoes] = await Promise.all([
            supabase.from("profiles").select("nome, setor, username, ativo").eq("id", userId).maybeSingle(),
            supabase.from("user_roles").select("role").eq("user_id", userId),
            supabase.from("usuario_permissoes").select("modulo").eq("user_id", userId),
          ]);
          if (perfil.error) throw perfil.error;
          if (papeis.error) throw papeis.error;
          if (permissoes.error) throw permissoes.error;
          const listaPapeis = (papeis.data ?? []).map((p) => String(p.role));
          return {
            userId,
            nome: perfil.data?.nome || "Usuário",
            username: perfil.data?.username ?? null,
            setor: perfil.data?.setor ?? null,
            ativo: perfil.data?.ativo ?? true,
            papeis: listaPapeis,
            modulos: (permissoes.data ?? []).map((p) => p.modulo),
            administrador: listaPapeis.some((p) => p === "admin_master" || p === "administrador"),
          };
        },
      }),
    ),
  },
});
