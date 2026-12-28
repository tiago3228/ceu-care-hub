import type { Href } from "expo-router";

// Módulos do sistema que já têm tela no celular, pelo destino que cada um tem no menu do sistema web.
// Quem pode ver cada um continua sendo decidido pelas permissões do usuário, no servidor.
export const MODULOS_NO_CELULAR: Record<string, { rota: Href; icone: string }> = {
  "/ramais": { rota: "/ramais", icone: "phone" },
};
