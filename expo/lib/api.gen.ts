// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface EntrarComUsuarioInput {
  login: string;
  senha: string;
}
export interface EntrarComUsuarioOutput {
  accessToken: string;
  refreshToken: string;
}
export function entrarComUsuario(input: EntrarComUsuarioInput): Promise<EntrarComUsuarioOutput> {
  return api.post<EntrarComUsuarioOutput>(`/api/public/entrar`, input);
}

export interface ListarMenuOutput {
  itens: {
    chave: string;
    grupo: string;
    rotulo: string;
    destino: string;
  }[];
}
export function listarMenu(): Promise<ListarMenuOutput> {
  return api.get<ListarMenuOutput>(`/api/public/menu`);
}

export interface ListarRamaisOutput {
  ramais: {
    id: number;
    numero: string | null;
    setor: string | null;
    responsavel: string | null;
    localizacao: string | null;
    categoria: string | null;
    situacao: string;
    observacoes: string | null;
  }[];
}
export function listarRamais(): Promise<ListarRamaisOutput> {
  return api.get<ListarRamaisOutput>(`/api/public/ramais`);
}

export interface ObterSessaoOutput {
  userId: string;
  nome: string;
  username: string | null;
  setor: string | null;
  ativo: boolean;
  papeis: string[];
  modulos: string[];
  administrador: boolean;
}
export function obterSessao(): Promise<ObterSessaoOutput> {
  return api.get<ObterSessaoOutput>(`/api/public/sessao`);
}
