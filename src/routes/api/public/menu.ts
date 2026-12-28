import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const ItemMenu = z.object({
  chave: z.string(),
  grupo: z.string(),
  rotulo: z.string(),
  destino: z.string(),
});

// O mesmo menu do sistema web, já filtrado pelas permissões de quem está usando o aplicativo.
export const Route = createFileRoute("/api/public/menu")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listarMenu",
        output: z.object({ itens: z.array(ItemMenu) }),
        handler: async ({ supabase, userId }) => {
          const [perfil, papeis, permissoes, menu] = await Promise.all([
            supabase.from("profiles").select("ativo").eq("id", userId).maybeSingle(),
            supabase.from("user_roles").select("role").eq("user_id", userId),
            supabase.from("usuario_permissoes").select("modulo").eq("user_id", userId),
            // A tabela ainda não aparece nos tipos gerados do banco.
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (supabase as any)
              .from("menu_itens")
              .select("chave, grupo, rotulo, destino, modulo, somente_admin")
              .eq("ativo", true)
              .order("grupo_ordem")
              .order("ordem")
              .order("rotulo"),
          ]);
          if (perfil.error) throw perfil.error;
          if (papeis.error) throw papeis.error;
          if (permissoes.error) throw permissoes.error;
          if (menu.error) throw menu.error;
          if (perfil.data?.ativo === false) return { itens: [] };
          const administrador = (papeis.data ?? []).some(
            (p) => String(p.role) === "admin_master" || String(p.role) === "administrador",
          );
          const modulos = new Set((permissoes.data ?? []).map((p) => p.modulo));
          type Linha = {
            chave: string;
            grupo: string;
            rotulo: string;
            destino: string;
            modulo: string | null;
            somente_admin: boolean | null;
          };
          return {
            itens: ((menu.data ?? []) as Linha[])
              .filter(
                (item) =>
                  (!item.somente_admin || administrador) &&
                  (!item.modulo || administrador || modulos.has(item.modulo)),
              )
              .map((item) => ({
                chave: String(item.chave),
                grupo: String(item.grupo),
                rotulo: String(item.rotulo),
                destino: String(item.destino),
              })),
          };
        },
      }),
    ),
  },
});
