# <picture><source media="(prefers-color-scheme: dark)" srcset="../../public/images/site/tgt.svg"><img align="right" height="36" alt="TGT" src="../../public/images/site/icon-192.png"></picture>🌱 Transitions Green Tech

> Tecnologia para uma transição mais verde.

A versão **{{version}}** da API da TGT já está disponível.

---

## ✨ Destaques desta versão

{{changes}}

---

## 🧪 Como testar

Na raiz do projeto, com Node.js e Bun instalados, execute os comandos abaixo.

```sh
bun install --frozen-lockfile
bun run dev
```

Em outro terminal, rode `curl http://localhost:3333/health`. A resposta esperada é **HTTP 200** com `{"status":"ok"}`.

[Ver alterações no GitHub]({{changesUrl}})
