<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Aplicativo para celular (expo/)
- O aplicativo em `expo/` compartilha contas, permissões e dados com o sistema web; nunca crie tabelas ou contas separadas para ele. Por quê: o usuário pediu um app integrado, com o web continuando a funcionar.
- O celular lê e grava dados só por operações declaradas em `src/routes/api/public/` (cliente gerado `expo/lib/api.gen.ts`); as regras de acesso das tabelas continuam valendo. Por quê: versões instaladas dependem desse contrato.
- Telas do celular importam login de `expo/lib/conta.ts`, não do provedor. Por quê: um único ponto para trocar a ligação de login.
