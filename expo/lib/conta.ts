// Ponto único de entrada no aplicativo: as telas importam daqui, nunca direto do provedor de login.
// As contas são as mesmas do sistema web. A ligação com elas ainda não foi instalada, então o
// login fica indisponível e a tela diz isso em vez de fingir que entrou.
export const LOGIN_DISPONIVEL = false;
