# TGT Green Tech API

Backend da TGT Green Tech em NestJS 12, com Fastify 5, TypeScript 6 em modo estrito e logs em JSON. A API oferece uma saudação e uma verificação de disponibilidade. Não exige banco de dados nem serviços externos.

## Requisitos

- Node.js 26 LTS
- Bun 1.5.0 para instalar as dependências e executar os scripts
- Git para os hooks locais

Se ainda não tiver o Bun, instale-o com o npm que acompanha o Node.js.

```sh
npm install --global bun@1.5.0 --allow-scripts=bun
```

## Início rápido

Na raiz do repositório, instale as dependências e inicie o servidor com recarga automática.

```sh
bun install --frozen-lockfile
bun run dev
```

Em outro terminal, confira as respostas.

```sh
curl http://localhost:3333/
curl http://localhost:3333/health
```

| Método | Rota      | HTTP | Resposta                   |
| ------ | --------- | ---- | -------------------------- |
| GET    | `/`       | 200  | `{"message":"Hello TGT!"}` |
| GET    | `/health` | 200  | `{"status":"ok"}`          |

O health check indica que a aplicação consegue responder a requisições HTTP. Para compilar e executar uma vez, sem observar alterações nos arquivos, use `bun run start`.

## Configuração

O arquivo `.env` é opcional. Para personalizar os valores, execute `cp .env.example .env`, edite a cópia e reinicie o servidor. O dotenv preserva as variáveis já definidas no ambiente.

| Variável          | Padrão    | Uso                                                                                           |
| ----------------- | --------- | --------------------------------------------------------------------------------------------- |
| `HOST`            | `0.0.0.0` | Escuta em todas as interfaces IPv4. Use `127.0.0.1` para restringir o acesso à máquina local. |
| `PORT`            | `3333`    | Porta TCP de 1 a 65535.                                                                       |
| `SWAGGER_ENABLED` | `false`   | Aceita `true` ou `false`. Ativa a interface Swagger e o documento OpenAPI.                    |

Com `SWAGGER_ENABLED=true`, abra [Swagger UI](http://localhost:3333/docs) ou [OpenAPI em JSON](http://localhost:3333/docs-json). Ajuste o endereço se tiver alterado a porta ou o host. A versão exibida vem do campo `version` em `package.json`.

## Build e execução em produção

Após instalar as dependências, gere o JavaScript em `dist/` e execute a aplicação compilada.

```sh
bun run build
bun run start:prod
```

O log de inicialização informa o adaptador HTTP, o host e a porta. Para encerrar o servidor de forma graciosa, use `Ctrl+C` ou envie `SIGTERM` ao processo Node.js.

## Qualidade e testes

| Comando                | O que faz                                                           |
| ---------------------- | ------------------------------------------------------------------- |
| `bun run lint`         | Analisa o código com ESLint e proíbe `any` explícito.               |
| `bun run typecheck`    | Verifica os tipos da aplicação e dos testes sem gerar arquivos.     |
| `bun run format`       | Formata os arquivos com Biome.                                      |
| `bun run format:check` | Verifica a formatação sem alterar arquivos.                         |
| `bun run test`         | Executa os testes unitários em `src/` com Jest.                     |
| `bun run test:e2e`     | Testa a API em `test/` com `Fastify.inject()`, sem abrir uma porta. |

Use `bun run test` para executar o script do Jest. O comando `bun test` aciona o executor de testes nativo do Bun. O Jest usa o suporte a módulos ES da VM do Node.js e pode emitir o aviso `ExperimentalWarning: VM Modules`.

## Organização e contribuições

- `src/main.ts` carrega o ambiente, inicia o servidor e configura o encerramento. Mantenha o import de `NestFactory` e a chamada a `app.listen()` nesse arquivo para que a Vercel identifique a entrada do NestJS.
- `src/create-app.ts` cria a aplicação Fastify usada pelo servidor e pelos testes HTTP.
- `src/app.module.ts` registra o controlador da raiz e os módulos da API. O módulo de disponibilidade está em `src/modules/health/`.

A instalação ativa o Husky em um repositório Git. O hook `pre-commit` executa lint-staged nos arquivos preparados e roda os testes unitários. O hook `commit-msg` usa Commitlint para validar [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/), como `chore: configurar a API da TGT`.

Em cada pull request, o GitHub Actions verifica a formatação, o lint e os tipos, executa as duas suítes de testes e gera o build.

## GitHub Releases

A cada push na `main`, o [workflow de releases](.github/workflows/release.yml) reúne as mensagens dos commits ainda não publicados, preenche o [modelo da TGT](.github/releases/MODELO.md) e cria a tag e a release no último commit do push. Um merge de pull request também aciona o fluxo. Basta fazer o commit e enviar as alterações normalmente.

```sh
git commit -m "fix(servidor): respeitar a porta configurada" -m "A variável PORT tem prioridade sobre a porta padrão."
git push origin main
```

O título e o corpo do commit aparecem nas notas, junto com o escopo e um link para o commit. Use apenas informações que possam ser publicadas. O workflow agrupa `feat`, `fix`, `docs`, `perf` e `test` por categoria e destaca mudanças incompatíveis. Mensagens sem prefixo entram em **Outras mudanças**. Em merges, entram os commits da alteração. Em squash, entra a mensagem do commit resultante.

A primeira release usa a versão do `package.json`. Na fase beta, o contador avança a cada publicação, por exemplo, de `0.1.0-beta.1` para `0.1.0-beta.2` e depois para `0.1.0-beta.3`. O workflow cria as versões no GitHub sem gravar commits na `main`. O `package.json` e o Swagger continuam com a versão base.

Se a versão base passar a ser superior à última release, o workflow adota a nova base. Em versões estáveis, `!` ou `BREAKING CHANGE` aumenta a versão principal, `feat` aumenta a secundária e as demais mudanças aumentam a correção. Vale a mudança de maior impacto do conjunto.

O GitHub Actions usa o token do repositório e marca a release como **Latest**, inclusive durante a beta. Uma reexecução sem commits novos não publica outra versão.
