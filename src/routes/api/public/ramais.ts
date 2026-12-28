import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const Ramal = z.object({
  id: z.number(),
  numero: z.string().nullable(),
  setor: z.string().nullable(),
  responsavel: z.string().nullable(),
  localizacao: z.string().nullable(),
  categoria: z.string().nullable(),
  situacao: z.string(),
  observacoes: z.string().nullable(),
});

// Lista telefônica interna; quem pode ver é decidido pelas regras de acesso da tabela.
export const Route = createFileRoute("/api/public/ramais")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listarRamais",
        output: z.object({ ramais: z.array(Ramal) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("ramais")
            .select("id, numero, setor, responsavel, localizacao, categoria, situacao, observacoes")
            .order("setor", { ascending: true })
            .order("id", { ascending: true });
          if (error) throw error;
          return { ramais: data };
        },
      }),
    ),
  },
});
