# Plano de desenvolvimento — Habbi (mobile primeiro)

Projeto de estudo, para praticar conceitos de ambiente profissional (monorepo, TDD, CI, qualidade, revisão de código). As regras do produto estão em [requisitos.md](requisitos.md).

**Legenda:** `[x]` feito · `[ ]` pendente

## Onde estamos

**Começando a Fase 1** (atualizado em 11/12/2026). O app roda no emulador Android com development build.

PR #1 (app Expo e documentação) já está na `main`.

ESLint, Prettier, `.editorconfig` e CI já estão na `main` (PRs #2 e #3). ADRs criados na branch `docs/adr`. Husky, lint-staged e commitlint foram descartados (10/12/2026).

**Fase 0 concluída.** Próximo passo: NativeWind, primeiro item da Fase 1.

## Modo de trabalho

Quem desenvolve escreve o código; o assistente guia e revisa. Em cada etapa: objetivo, conceito praticado, passos e critério de pronto. Configuração de ferramentas (lint, formatação, hooks, CI) fica com o assistente, que resume o que é preciso saber.

Fluxo: branch curta → PR → squash merge na `main`, com commits no padrão Conventional Commits.

## Decisões de stack

| Tema | Escolha | Observação |
|---|---|---|
| App | React Native com Expo (SDK 58), development build | Sem Expo Go |
| Navegação | Expo Router (`src/app`) | |
| UI | React Native Reusables + NativeWind | Componentes entram aos poucos. Conferir a versão do NativeWind compatível com a SDK |
| Formulários | React Hook Form + Zod | Schemas em `domain/`, espelhando os CHECKs do banco |
| Estado de UI | Zustand | Nunca guarda dados do banco |
| Dados | TanStack Query sobre Drizzle + `expo-sqlite` | |
| HTTP | Axios | Só na fase de backend |
| Anéis | `react-native-svg`, componentes próprios | Biblioteca de gráfico só na fase 5 |
| Testes | Jest (`jest-expo`), React Native Testing Library, Maestro | |
| Qualidade | TypeScript strict, ESLint, Prettier; Conventional Commits por convenção, sem hooks | |
| CI | GitHub Actions | CD adiado |
| Monorepo | pnpm workspaces | Turborepo adiado até existir um 2º pacote ou o CI ficar lento |

## Fase 0 — Fundação do repositório

- [x] Git, repositório no GitHub, `.gitignore`, `README`, `requisitos.md` em `docs/`
- [x] pnpm workspaces
- [x] App Expo + Expo Router em `apps/mobile`
- [x] Development build rodando no emulador Android
- [x] TypeScript strict e alias `@/`
- [x] ESLint (`apps/mobile`), Prettier, `.editorconfig` e `.gitattributes` (raiz)
- [x] Scripts `lint`, `typecheck`, `format` e `format:check` na raiz
- [x] CI (`.github/workflows/ci.yml`): `format:check`, `lint`, `typecheck` no push das branches; `expo-doctor` e `expo export` no PR para a `main` (`test` entra com o Jest)
- [x] Proteção da `main` (exige repositório público ou GitHub Pro), template de PR, convenções
- [x] ADRs em [`docs/adr/`](adr/README.md)

**Pronto quando:** um PR de teste passa no CI.

## Como as fases funcionam (ordem revista em 11/12/2026)

Primeiro uma base visível, depois dados reais, e então regras com TDD. Duas regras evitam retrabalho:

- **Cálculo não mora em componente.** Mesmo sem teste ainda, progresso, datas e sequência ficam em `domain/`.
- **Tipos e tabelas nascem quando são usados**, seguindo a seção 7 dos requisitos.

## Fase 1 — Base visual (dados fictícios)

Uma branch por item, nesta ordem. Dados falsos ficam em `src/mocks/`.

- [ ] NativeWind + tema, com as cores da seção 2.4 e dark mode
- [ ] Abas Hoje, Progresso, Hábitos e Ajustes
- [ ] Tela Hoje: `HabitRow` e check que só muda o estado na tela
- [ ] Formulário de criar hábito (BUILD diário) com React Hook Form + Zod, sem salvar
- [ ] `ProgressRing` e tela Progresso estática
- [ ] Componentes do Reusables conforme a necessidade
- [ ] Acessibilidade: alvo ≥ 44 px, estado nunca só por cor

**Pronto quando:** dá para navegar pelo app inteiro e ele parece o produto, mesmo sem salvar nada.

## Fase 2 — Primeira funcionalidade de verdade

Criar um hábito BUILD diário, listar em Hoje e marcar o check, com os dados salvos.

- [ ] Drizzle + `expo-sqlite`: só as tabelas necessárias, primeira migration, `PRAGMA foreign_keys = ON`
- [ ] Serviços de criar hábito, listar e marcar
- [ ] TanStack Query ligando as telas aos serviços, no lugar dos mocks

**Pronto quando:** fecho o app, abro de novo e o hábito e o check continuam lá.

## Fase 3 — Testes e primeiras regras com TDD

- [ ] Jest (`jest-expo`) e `pnpm test` no CI
- [ ] Testes do que já existe: datas e schemas
- [ ] TDD em `ruleAt`, `isPaused`, `habitProgress` e `dayRing`
- [ ] Anéis do Progresso com dados reais
- [ ] Testes de integração do banco (migrations e cascade)
- [ ] Cobertura mínima de 90% em `domain/`

## Fase 4 — Fatias verticais

A partir daqui, cada feature segue: teste da regra → regra → banco → tela.

- [ ] Quantitativo e slots (RF22, RF23)
- [ ] Metas semanal e mensal, dias sugeridos, pendentes (RF09–RF12)
- [ ] PERIODIC, "a cada N dias" e troca de tipo (RF13, RF03)
- [ ] QUIT e recaída (RF08)
- [ ] Edição com versionamento e check retroativo (RF02, RF21)
- [ ] Pausar, arquivar, excluir (RF04, RF05)
- [ ] Blocos e reordenação (RF29–RF31)

## Fase 5 — Progresso e visualização

- [ ] Calendário de anéis, resumo do mês, filtro, Semana/Mês (RF24)
- [ ] `weekRing`, `monthRing`, `streak`, `perfectCount`
- [ ] Anéis por hábito e heatmap (RF25, RF26)
- [ ] Gráfico de evolução da meta e "Por hábito no mês" (RF27, RF28)
- [ ] Teste de performance com 3+ anos de dados (RNF02)
- [ ] Maestro nos fluxos críticos

## Fase 6 — Notificações e privacidade

- [ ] `services/notifications.ts` conforme a seção 10 dos requisitos
- [ ] Notificação matinal, nome discreto, marcos de 7, 30 e 100 dias (RF32–RF35)
- [ ] Teste em aparelho real

## Fase 7 — Endurecimento

- [ ] Error boundary e Sentry
- [ ] Revisão de acessibilidade, ícones e splash
- [ ] Teste em aparelho Android real
- [ ] Dependabot ou Renovate e `pnpm audit`

## Adiado

- **CD:** EAS Build, Update e Submit, release automatizada, ambientes e publicação nas lojas. Sem conta Apple Developer por enquanto.
- **Backend (fase 2 dos requisitos):** `apps/backend` em Node + TypeScript, `packages/shared`, sync com Axios e tombstones.
- **Turborepo** e **widgets** (RF36).
