import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "./api.gen";
import { BackendUnavailableError } from "./lovable-api";

export type Carga<T> = {
  dados: T | null;
  /** Texto pronto para mostrar na tela; nunca a mensagem técnica do erro. */
  erro: string | null;
  carregando: boolean;
  recarregar: () => void;
};

function mensagem(erro: unknown, oQue: string): string {
  if (erro instanceof BackendUnavailableError) return "O sistema não está disponível nesta visualização.";
  if (erro instanceof ApiError && erro.status === 403) return `Sua conta não tem permissão para ver ${oQue}.`;
  if (erro instanceof ApiError && erro.status === 401) return "Sua sessão terminou. Saia e entre de novo.";
  return `Não foi possível carregar ${oQue}.`;
}

/** Busca dados do sistema para uma tela. `oQue` completa a frase de erro: "os ramais", "seus módulos". */
export function useCarga<T>(buscar: () => Promise<T>, oQue: string): Carga<T> {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [tentativa, setTentativa] = useState(0);
  const buscarRef = useRef(buscar);
  buscarRef.current = buscar;

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    buscarRef.current().then(
      (resultado) => {
        if (!ativo) return;
        setDados(resultado);
        setErro(null);
        setCarregando(false);
      },
      (falha: unknown) => {
        if (!ativo) return;
        setErro(mensagem(falha, oQue));
        setCarregando(false);
      },
    );
    return () => {
      ativo = false;
    };
  }, [tentativa, oQue]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);
  return { dados, erro, carregando, recarregar };
}
