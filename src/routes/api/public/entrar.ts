import { createClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";

// Entrada do aplicativo com o nome de usuário do sistema (ex.: "admin"), como no login web.
// O e-mail da conta nunca sai do servidor: sem a senha certa, a resposta é sempre a mesma recusa.
const RECUSA = "Usuário ou senha incorretos.";

export const Route = createFileRoute("/api/public/entrar")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "entrarComUsuario",
        public: true,
        input: z.object({ login: z.string().trim().min(1).max(255), senha: z.string().min(1).max(72) }),
        output: z.object({ accessToken: z.string(), refreshToken: z.string() }),
        handler: async ({ input }) => {
          let email = input.login.toLowerCase();
          if (!email.includes("@")) {
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const { data: perfil } = await supabaseAdmin
              .from("profiles")
              .select("login")
              .ilike("username", input.login.replace(/[%_\\]/g, "\\$&"))
              .maybeSingle();
            if (!perfil?.login) throw apiError(401, RECUSA);
            email = perfil.login;
          }
          const url = process.env["SUPABASE_URL"];
          const chave = process.env["SUPABASE_PUBLISHABLE_KEY"];
          if (!url || !chave) throw new Error("Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY");
          const cliente = createClient(url, chave, {
            auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
          });
          const { data, error } = await cliente.auth.signInWithPassword({ email, password: input.senha });
          if (error || !data.session) throw apiError(401, RECUSA);
          return { accessToken: data.session.access_token, refreshToken: data.session.refresh_token };
        },
      }),
    ),
  },
});
