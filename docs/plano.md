# Plano de desenvolvimento — Habbi (mobile primeiro)

Projeto de estudo, para praticar conceitos de ambiente profissional (monorepo, TDD, CI, qualidade, revisão de código). As regras do produto estão em [requisitos.md](requisitos.md).

**Legenda:** `[x]` feito · `[ ]` pendente

## Onde estamos

**Fase 0, em andamento** (atualizado em 10/12/2026). O app roda no emulador Android com development build.

PR #1 (app Expo e documentação) já está na `main`.

ESLint, Prettier e `.editorconfig` concluídos na branch `chore/lint` (falta PR e merge). CI criado na branch `chore/ci`, aguardando a primeira execução no GitHub. Husky, lint-staged e commitlint foram descartados (10/12/2026).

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
- [ ] Pastas `src/components`, `domain`, `services`, `utils` (criar conforme o uso)
- [x] ESLint (`apps/mobile`), Prettier, `.editorconfig` e `.gitattributes` (raiz)
- [x] Scripts `lint`, `typecheck`, `format` e `format:check` na raiz
- [ ] Jest com um primeiro teste em `domain/`
- [ ] CI (`.github/workflows/ci.yml`): `format:check`, `lint`, `typecheck` no push das branches; `expo-doctor` e `expo export` no PR para a `main` (`test` entra com o Jest)
- [ ] Proteção da `main` (exige repositório público ou GitHub Pro), template de PR, convenções
- [ ] ADRs em `docs/adr/`

**Pronto quando:** um PR de teste passa no CI.

## Fase 1 — Domínio puro com TDD

Escrever o teste a partir do requisito, ver falhar, implementar.

- [ ] Tipos, schemas Zod e utilitários de data (semana de domingo a sábado, `YYYY-MM-DD`)
- [ ] `ruleAt`, `targetAt`, `slotsAt`, `isPaused`
- [ ] `habitProgress`
- [ ] `dayRing`, `weekRing`, `monthRing`
- [ ] `streak`, `perfectCount`
- [ ] `quitCounter`, `cleanDays`
- [ ] `pendingItems`
- [ ] `nextDue`, `computeNextReminders`
- [ ] Casos de borda: troca de tipo no meio da semana, slot removido, pausa em aberto, check retroativo, virada de mês e semana, `start_date` no passado
- [ ] CI com cobertura mínima de 90% em `domain/`

**Pronto quando:** todas as funções da seção 8 dos requisitos estão cobertas, sem depender de React Native, banco ou relógio.

## Fase 2 — Banco e serviços

- [ ] Schema Drizzle fiel à seção 7, migrations rodando no início do app
- [ ] `PRAGMA foreign_keys = ON` + teste do cascade
- [ ] Serviços: criar e editar (versionando regra), registros, pausas, blocos, exclusão
- [ ] Testes de integração com SQLite em memória, no CI
- [ ] Seed de dados de desenvolvimento

**Pronto quando:** UC01, UC02, UC03 e UC07–UC11 funcionam via serviço, testados, sem UI.

## Fase 3 — Fundação de UI

- [ ] NativeWind + tema, com dark mode
- [ ] Componentes base do Reusables (Button, Text, Input, Dialog, Tabs, Switch, Select, Checkbox)
- [ ] TanStack Query sobre os serviços, stores Zustand, primeiro formulário com RHF + Zod
- [ ] `ProgressRing`, `DayCell`, `HabitRow`
- [ ] Abas Hoje, Progresso, Hábitos, Ajustes
- [ ] Acessibilidade: alvo ≥ 44 px, estado nunca só por cor, testes com RNTL

## Fase 4 — Fatias verticais

Cada fatia: 1 a 3 PRs pequenos com tela, hooks e testes.

- [ ] Criar hábito BUILD diário + tela Hoje + check (RF20)
- [ ] Quantitativo e slots (RF22, RF23)
- [ ] Metas semanal e mensal, dias sugeridos, pendentes (RF09–RF12)
- [ ] PERIODIC, "a cada N dias" e troca de tipo (RF13, RF03)
- [ ] QUIT e recaída (RF08)
- [ ] Edição com versionamento e check retroativo (RF02, RF21)
- [ ] Pausar, arquivar, excluir (RF04, RF05)
- [ ] Blocos e reordenação (RF29–RF31)

## Fase 5 — Progresso e visualização

- [ ] Tela Progresso: calendário de anéis, resumo do mês, filtro, Semana/Mês (RF24)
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
