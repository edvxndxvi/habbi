# Documento de Requisitos — Habbi

> **Versão 3, atualizada em 03/12/2026.** Incorpora as decisões da rodada de pontos em aberto da versão 2: tipo e slots passam a valer por data, "a cada N dias" fica só para lembretes periódicos, a pausa pode ser feita por seleção de hábitos, e o app se chama Habbi. Pontos ainda para confirmar estão na seção 11.

---

## 1. Visão Geral

App mobile (iOS e Android, React Native com Expo) para rastrear hábitos de qualquer natureza. Não é só de saúde e não é um to-do. Existem três tipos de hábito:

- **Construir**: hábitos que você quer manter e pelos quais aceita ser cobrado.
- **Lembrete periódico**: intenções que você não quer esquecer, sem cobrança.
- **Abandonar**: contador de tempo sem fazer algo, com registro de recaídas.

A visualização principal é um calendário de anéis de progresso (dia, semana e mês), geral e por hábito, com heatmap estilo GitHub como visão complementar. O app é offline-first: tudo funciona sem internet, com banco SQLite local.

---

## 2. Conceitos e Regras de Negócio

### 2.1 Tipos de hábito

| Tipo | Para quê | Cobra falha? | Entra na % dos anéis? | Recorrência |
|---|---|---|---|---|
| **BUILD** (construir) | Água, academia, skincare, ler | Sim | Sim | Diária, N por semana, N por mês |
| **PERIODIC** (lembrete periódico) | Cortar o cabelo, lavar o carro | Não, nunca vermelho | Não, tem linha própria | N por semana, N por mês, a cada N dias |
| **QUIT** (abandonar) | Parar de fumar | Recaída, com marcador próprio | Não, tem métricas próprias | Contínuo, sem recorrência |

- O que separa BUILD de PERIODIC é **se falhar deve doer**, não a frequência. Academia 4x por semana é BUILD com meta semanal. Corte de cabelo 2x no mês é lembrete periódico.
- BUILD e PERIODIC usam os mesmos registros ("fiz") e quase os mesmos formatos de recorrência. A única exceção é "a cada N dias", exclusivo do lembrete periódico (2.2). Por isso é permitido **trocar entre os dois** depois de criado.
- A troca **vale a partir da data em que foi feita**. O passado continua avaliado pelo tipo que o hábito tinha na época: semanas antigas de um lembrete não viram vermelhas se ele passar a ser construir. Ao trocar um periódico "a cada N dias" para construir, é preciso escolher antes um formato de construir (diário, N por semana ou N por mês).
- **Trocar de ou para QUIT é proibido**, porque os registros têm outro significado (recaída em vez de "fiz").

### 2.2 Recorrência

Formatos:

| Formato | Exemplo | Unidade de contagem |
|---|---|---|
| Diário | Beber água, ler 10 páginas | O dia |
| N vezes por semana | Academia 4x. Natação 2x (ter, sex). Lavar o carro 1x (quinta) | A semana |
| N vezes por mês | Cortar o cabelo 2x. Natação em 2 sextas do mês | O mês |
| A cada N dias (só lembrete periódico) | Lavar o carro a cada 15 dias. Corte de cabelo a cada 2 semanas (14 dias) | Ciclo móvel |

- A **semana vai de domingo a sábado**, alinhada ao calendário visual. O mês é o mês de calendário.
- **Dias sugeridos** são opcionais e valem para "N por semana" e "N por mês". Servem para decidir quando o item aparece, não para cobrar naquele dia (ver 2.3).
- **A cada N dias** usa âncora móvel: a próxima data é a data do último "feito" mais N. Se você lava o carro com 2 dias de atraso, o próximo ciclo desliza junto. Sem nenhum registro, o primeiro vencimento é a data de início do hábito mais N.
- **Versionamento**: mudar a meta, a frequência, o tipo (construir ⇄ periódico) ou os slots do dia vale **a partir da data da edição**. O passado continua avaliado pela regra que estava em vigor na época.
- **Menos frequente que semanal**: "uma vez por mês" é "1 por mês". "A cada 2 semanas" é "a cada 14 dias", contado a partir da última vez que você fez. O app pode oferecer "a cada N semanas" na criação e converter para dias.
- **Data de início**: por padrão é o dia da criação. Pode ser uma data anterior, para lançar histórico.

### 2.3 Dia sugerido: aparecer, adiantar, compensar

O dia sugerido é sempre uma **sugestão**. Faltar num dia sugerido por causa da chuva não é falha, e compensar em outro dia da mesma semana vale. O item de meta semanal ou mensal se comporta assim na tela Hoje:

| Situação | Comportamento |
|---|---|
| Antes do dia sugerido | Fora da tela Hoje. Dá para **adiantar** pela página do hábito ou pela seção "Outros da semana". Conta para o período |
| No dia sugerido | Aparece normalmente |
| Depois do dia sugerido, sem ter feito, com o período ainda aberto | Continua em Hoje com a etiqueta "pendente de quinta". Sem vermelho |
| Meta do período já cumprida | Some de Hoje |
| Período fechado (sábado ou fim do mês) | Conta vezes feitas ÷ meta |

- Cada hábito tem o interruptor **"mostrar como pendente nos dias seguintes"**, ligado por padrão. Desligado, o item aparece só no dia sugerido.
- Fazer o hábito em qualquer dia, sugerido ou não, conta 100% naquele item no dia.

### 2.4 Progresso e cores

O **progresso** de um hábito num período é "quanto foi feito ÷ quanto era esperado", limitado a 100%. Passar da meta não gera crédito extra e não adianta o período seguinte.

| Caso | Progresso |
|---|---|
| Hábito simples | Feito = 100%, não feito = 0% |
| Hábito com slots (manhã e noite) | Slots feitos ÷ slots do hábito |
| Quantitativo | Soma dos lançamentos ÷ meta vigente no dia |
| Meta semanal ou mensal | Soma das frações de cada dia feito ÷ N, limitada a 100% |

Cada dia feito vale uma **fração**, não uma sessão cheia: 3 km de uma sessão de 5 km valem 60% de uma sessão, e uma rotina de manhã e noite com só a manhã feita vale 50%. Numa meta semanal de N, a semana soma as frações dos dias e divide por N.

| Estado | Cor | Quando |
|---|---|---|
| Completo | Verde | 100% |
| Parcial | Laranja | De 1% a 99% |
| Não feito | Vermelho | 0% num dia ou período esperado de hábito BUILD |
| Recaída | Marcador vermelho com ícone no dia | Registro de recaída, distinto do vermelho de "não feito" |
| Pausado | Tracejado cinza | Dia dentro de uma pausa |
| Neutro, sem hábito | Vazio | Nada esperado, ou só lembretes periódicos |

Não existe um estado separado de "atenção". O laranja já cumpre esse papel. O app não depende só de cor para comunicar estado (ícones e formas também).

### 2.5 Falha é derivada

O app **só grava o que você fez**. Falha e neutro nunca viram linhas no banco: um dia esperado de hábito BUILD sem nenhum registro é lido como 0%. O app pode ficar uma semana fechado e o histórico continua correto.

- Dias anteriores à data de início do hábito não contam.
- Dias pausados não contam.
- Hábito PERIODIC sem registro fica neutro, nunca vermelho.
- Cobrar ou não é decidido pelo tipo que o hábito tinha **em cada data** (2.1). Os slots também valem por data: um slot removido hoje continua existindo nos dias anteriores.

### 2.6 Sequência e "perfeitos"

- **Sequência**: quantos períodos seguidos **sem zero**. A unidade segue o hábito: dias (diário), semanas (meta semanal), meses (meta mensal). Só o zero quebra. O parcial mantém a sequência.
- **Perfeitos**: quantos dias, semanas ou meses fecharam em 100%. As "semanas perfeitas" entram aqui.
- Períodos pausados são **pulados** e não quebram a sequência.
- O período em andamento não quebra a sequência. Hoje ainda sem check não zera nada até o dia acabar.
- A sequência atual é sempre calculada na hora. Só o melhor valor (`best_streak`) é guardado, e é recalculado por varredura completa quando há edição retroativa ou mudança de recorrência.

### 2.7 Anéis de progresso

O anel mede **o que você faz ativamente**. Hábitos de abandonar e lembretes periódicos ficam de fora.

**Anel do dia**: média do progresso dos itens que entram no dia:

- Entram: hábitos BUILD diários esperados no dia e hábitos BUILD de meta semanal ou mensal que tiveram registro naquele dia.
- Não entram: PERIODIC, QUIT, hábitos pausados, hábitos de meta semanal ou mensal sem registro no dia, e dias anteriores ao início.
- Sem nenhum item, o dia fica neutro ("sem hábito").

**Anel da semana**: média dos scores dos hábitos BUILD. Hábito diário usa a média do seu progresso nos dias esperados e não pausados. Hábito de meta semanal usa vezes feitas ÷ N. Hábitos de meta mensal ficam fora da semana. "Semana perfeita" é 100%. **Semana em andamento**: hábitos diários comparam só os dias já passados e hoje, e metas semanais comparam com a meta cheia. O anel vai subindo conforme os registros entram.

**Anel do mês**: mesma lógica, com hábito diário usando a média dos dias, meta semanal usando a média das semanas fechadas no mês, e meta mensal usando vezes feitas ÷ N.

**Resumo do mês** (cabeçalho da tela Progresso): dias executados (dias com ao menos um registro), dias de sequência geral (dias seguidos com anel acima de 0%, onde dias neutros não quebram) e média do mês.

**Linha de periódicos**: abaixo dos anéis, os lembretes periódicos aparecem à parte, por exemplo "Periódicos: 1 de 3 esta semana". Eles não entram na porcentagem.

### 2.8 Hábito de abandonar

- O contador de "dias sem" parte de **o mais recente entre**: a última recaída, a data "sem fazer desde" (opcional, informada na criação) e a data de início do hábito.
- A recaída é um registro com data e pode ser **retroativa**. Ela zera o contador a partir daquela data.
- Fora das médias dos anéis. A recaída aparece como marcador no dia do calendário (geral e do hábito).
- Métricas próprias: dias limpos na semana (ex.: 6 de 7), dias limpos no mês (ex.: 22 de 22) e melhor marca.

### 2.9 Pausar, arquivar e excluir

- **Pausar**: guarda o período (início e fim, fim em aberto enquanto estiver pausado). Dias pausados ficam fora dos cálculos e dos pendentes, e não quebram sequência. Fazer o hábito num dia pausado vale normalmente: a pausa só protege contra a falta.
- **Pausar vários hábitos**: uma tela em que você escolhe quais hábitos pausar e por quanto tempo (numa viagem, por exemplo, dá para manter treino e skincare ativos). Cada hábito recebe a sua própria pausa.
- **Arquivar**: o hábito some das telas ativas e todo o histórico permanece.
- **Excluir**: apaga o hábito e todo o histórico relacionado, em cascata. Ação irreversível, com confirmação clara. Antes de apagar, as notificações já agendadas no sistema operacional precisam ser canceladas.

---

## 3. Requisitos Funcionais (RF)

### Gestão de hábitos
- **RF01** Criar hábito com nome, ícone, cor, tipo, recorrência, meta e unidade (se quantitativo), slots do dia, bloco e data de início (padrão: o dia da criação, podendo ser anterior para lançar histórico). Para QUIT, "sem fazer desde" opcional.
- **RF02** Editar hábito sem perder histórico. Mudanças de meta e frequência valem a partir da data da edição (2.2).
- **RF03** Trocar o tipo entre BUILD e PERIODIC, valendo a partir da data da troca. Trocar de ou para QUIT é bloqueado (2.1).
- **RF04** Pausar e retomar com período registrado, por hábito ou por uma tela de seleção de vários hábitos (2.9).
- **RF05** Arquivar e excluir definitivamente em cascata (2.9).

### Tipos de hábito
- **RF06** BUILD: contribui para os anéis, fica vermelho ou laranja quando não cumprido (2.4, 2.5).
- **RF07** PERIODIC: lembrete sem cobrança, nunca vermelho, fora da porcentagem, com linha própria (2.7).
- **RF08** QUIT: contador de dias sem, recaída retroativa, marcador próprio e métricas de dias limpos (2.8).

### Recorrência e dias sugeridos
- **RF09** Definir recorrência diária, N por semana, N por mês ou a cada N dias (este só em lembrete periódico), com dias sugeridos opcionais (2.2).
- **RF10** Semana de domingo a sábado, mês de calendário.
- **RF11** Itens de meta semanal ou mensal seguem as regras de aparecer, adiantar e ficar pendente (2.3).
- **RF12** Interruptor por hábito para mostrar ou não o pendente nos dias seguintes.
- **RF13** Recorrência "a cada N dias" (só lembrete periódico) com âncora móvel (2.2).

### Progresso e sequência
- **RF14** Calcular progresso parcial para quantitativos, slots e metas semanais (2.4).
- **RF15** Cores: verde em 100%, laranja de 1% a 99%, vermelho em 0%. Recaída, pausado e neutro com marcadores distintos.
- **RF16** Falha derivada da ausência de registro, nunca gravada (2.5).
- **RF17** Sequência atual, melhor sequência e contagem de perfeitos por hábito (2.6).
- **RF18** Anéis do dia, da semana e do mês, gerais e por hábito, com as regras de 2.7.
- **RF19** Linha separada de periódicos no resumo da semana e do mês.

### Registro
- **RF20** Marcar um check em no máximo 1 a 2 toques a partir da tela Hoje.
- **RF21** Check retroativo: marcar ou editar qualquer dia passado. Recalcula sequência e anéis a partir da data editada.
- **RF22** Lançamentos parciais em hábitos quantitativos (ex.: +1 L de uma meta de 3 L). Cada lançamento é um registro.
- **RF23** Hábitos com slots no mesmo dia (ex.: skincare de manhã e à noite), cada slot com seu check. Adicionar ou remover um slot vale a partir da data da alteração e o passado não muda.

### Histórico e visualização
- **RF24** Tela Progresso: calendário mensal de anéis, resumo do mês, filtro por hábito e alternador Semana e Mês.
- **RF25** Dentro de cada hábito, o mesmo calendário de anéis escopado só àquele hábito.
- **RF26** Heatmap estilo GitHub como visão complementar por hábito.
- **RF27** Gráfico de evolução da meta (histórico de metas) em hábitos quantitativos.
- **RF28** Seção "Por hábito no mês" com a nota de cada hábito (dias limpos para abandonar).

### Blocos
- **RF29** Agrupar hábitos em blocos. O bloco é só organização visual, sem streak, heatmap ou % próprios.
- **RF30** Mover hábito entre blocos ou tirá-lo de um bloco sem perder histórico. Hábito sem bloco funciona normalmente.
- **RF31** Reordenar hábitos e blocos.

### Notificações e privacidade
- **RF32** Lembretes locais de hábitos periódicos: no dia esperado e reforços seguintes, sem nunca marcar falha.
- **RF33** Notificação matinal de incentivo, opcional, com horário configurável.
- **RF34** Opção de nome discreto em notificações e widget, para hábitos sensíveis (especialmente abandonar).
- **RF35** Marcos de 7, 30 e 100 dias com celebração discreta, aplicados a sequências em dias e a hábitos de abandonar.

### Pós-MVP
- **RF36** Widget de tela inicial para check rápido (WidgetKit no iOS, App Widgets no Android), como workstream separado.

---

## 4. Requisitos Não Funcionais (RNF)

- **RNF01 Offline-first**: funciona 100% sem internet, com dados em SQLite local.
- **RNF02 Performance**: cálculos de sequência e anéis não travam a UI com anos de histórico (consultas indexadas, agregação por período).
- **RNF03 Notificações**: disparam com o app fechado, via notificação local agendada pelo SO.
- **RNF04 Integridade**: nenhuma perda de dados ao editar meta ou recorrência de hábito com histórico (versionamento por data de vigência).
- **RNF05 Escala de uso**: dezenas de hábitos simultâneos sem degradação.
- **RNF06 Consistência de datas**: lógica de dia e semana idêntica em iOS e Android, com a regra de timezone da seção 9.
- **RNF07 Privacidade**: dados sensíveis ficam locais por padrão. Se houver sync, será opt-in e criptografado.
- **RNF08 Usabilidade**: check em 1 a 2 toques. Alvos de toque de pelo menos 44 px e contraste adequado.
- **RNF09 Integridade referencial**: `PRAGMA foreign_keys = ON` em toda conexão aberta, senão a exclusão em cascata falha em silêncio.

---

## 5. Casos de Uso (UC)

| ID | Nome | Ator | Descrição resumida |
|---|---|---|---|
| UC01 | Criar hábito | Usuário | Define tipo, recorrência, meta, slots, bloco e data de início |
| UC02 | Marcar check | Usuário | Registra "fiz" (com valor, se quantitativo, e slot, se houver) |
| UC03 | Registrar recaída | Usuário | Informa a data e o contador do hábito é zerado a partir dela |
| UC04 | Adiantar ou compensar | Usuário | Marca um item de meta semanal ou mensal fora do dia sugerido |
| UC05 | Receber lembrete | Sistema | Notificação local agendada pelo SO dispara para um hábito periódico |
| UC06 | Ver progresso | Usuário | Calendário de anéis geral ou por hábito, semana ou mês |
| UC07 | Pausar e retomar hábitos | Usuário | Escolhe quais hábitos pausar e o período, e depois retoma |
| UC08 | Editar meta ou recorrência | Usuário | Nova regra vale a partir da data da edição |
| UC09 | Check retroativo | Usuário | Marca ou edita um dia passado |
| UC10 | Trocar tipo BUILD e PERIODIC | Usuário | Muda se o hábito cobra ou só lembra, a partir da data da troca |
| UC11 | Arquivar ou excluir hábito | Usuário | Arquivar mantém histórico. Excluir apaga tudo |

**Fluxo detalhado, UC03 (registrar recaída):**
1. O usuário abre o hábito de abandonar e vê o contador ("22 dias sem fumar").
2. Toca em "registrar recaída" e ajusta a data, se quiser (padrão: hoje).
3. O sistema grava o registro de recaída com a data.
4. O contador passa a contar a partir dessa data, e o dia ganha o marcador de recaída no calendário.
5. Se o período anterior superou a melhor marca, o recorde é atualizado.

---

## 6. Relacionamentos

- `habit_blocks 1 —— N habits` (opcional; um hábito pertence a no máximo um bloco)
- `habits 1 —— N recurrence_rules` (versões da regra, uma por data de vigência; QUIT não tem regras)
- `habits 1 —— N habit_logs`
- `habits 1 —— N habit_slots`
- `habits 1 —— N habit_pauses`
- `habits 1 —— N habit_progression_log`
- `habits 1 —— N reminders`
- `habit_slots 1 —— N habit_logs` (opcional, só em hábitos com slots)

Excluir um hábito apaga em cascata `recurrence_rules`, `habit_logs`, `habit_slots`, `habit_pauses`, `habit_progression_log` e `reminders`. Excluir um bloco **não** apaga os hábitos: eles ficam sem bloco.

---

## 7. Schema do Banco de Dados (SQLite via Drizzle)

Esta seção é a **única fonte** do modelo de dados. Não há uma segunda descrição das entidades.

### 7.1 Tipos no SQLite

O SQLite tem só cinco tipos reais: `INTEGER`, `REAL`, `TEXT`, `BLOB` e `NULL`. Não existem data, boolean, UUID, enum nem array. Convenções do projeto:

| O que queremos | Como fica no SQLite |
|---|---|
| UUID | `TEXT`, gerado pelo app (ex.: `expo-crypto`), nunca pelo banco |
| Dia do calendário | `TEXT` no formato `YYYY-MM-DD` |
| Instante (data e hora) | `TEXT` ISO em UTC: `YYYY-MM-DDTHH:mm:ss.sssZ` |
| Verdadeiro ou falso | `INTEGER` 0 ou 1, com `CHECK (col IN (0,1))` |
| Enum | `TEXT` com `CHECK (col IN (...))`, senão o banco aceita qualquer texto |
| Lista (só `suggested_weekdays`) | `TEXT` com JSON, ex.: `["TUE","FRI"]` |
| Horário do dia | `TEXT` no formato `HH:mm` |

O SQLite é permissivo: uma coluna numérica aceita texto sem reclamar. A validação fica a cargo de `CHECK` no banco e do código do app.

Regras gerais:
- Toda conexão executa `PRAGMA foreign_keys = ON`.
- Campos "dia do calendário" são calculados **uma única vez**, no momento do registro, a partir do relógio local do aparelho, e nunca são recalculados a partir de um timestamp.
- Campos de instante (`created_at`, `updated_at`) são sempre UTC e servem ao sync futuro (last-write-wins).
- Toda coluna "obrigatória só em certos casos" tem um `CHECK` que a amarra ao caso (ver 7.2).

### 7.2 Tabelas

**habits**

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | TEXT | PK |
| `name` | TEXT NOT NULL | |
| `type` | TEXT NOT NULL | `CHECK IN ('BUILD','PERIODIC','QUIT')`. É o tipo **atual**, usado nas telas. Para BUILD e PERIODIC, a verdade histórica de cobrar ou não está em `recurrence_rules.charges_failure`, e o serviço mantém os dois em sincronia |
| `icon` | TEXT NOT NULL | |
| `color` | TEXT NOT NULL | |
| `status` | TEXT NOT NULL | padrão `'ACTIVE'`, `CHECK IN ('ACTIVE','ARCHIVED')`. Pausa **não** é status, vem de `habit_pauses` |
| `block_id` | TEXT NULL | FK para `habit_blocks`, `ON DELETE SET NULL` |
| `sort_order` | INTEGER NOT NULL | padrão 0 |
| `start_date` | TEXT NOT NULL | `YYYY-MM-DD`. Dias antes dela não contam |
| `quit_since` | TEXT NULL | "sem fazer desde", só QUIT |
| `target_type` | TEXT NOT NULL | padrão `'BOOLEAN'`, `CHECK IN ('BOOLEAN','QUANTITATIVE')` |
| `unit` | TEXT NULL | ex.: "L", "km". Obrigatório se `QUANTITATIVE` |
| `remind_lead_days` | INTEGER NULL | antecedência do lembrete, só PERIODIC |
| `show_pending` | INTEGER NOT NULL | padrão 1, `CHECK IN (0,1)`. Interruptor do pendente (2.3) |
| `best_streak` | INTEGER NOT NULL | padrão 0. Cache da melhor sequência. A atual nunca é guardada |
| `created_at` | TEXT NOT NULL | instante UTC |
| `updated_at` | TEXT NOT NULL | instante UTC |

`CHECK` da tabela:
- `quit_since IS NULL OR type = 'QUIT'`
- `type <> 'QUIT' OR target_type = 'BOOLEAN'`
- `target_type <> 'QUANTITATIVE' OR unit IS NOT NULL`
- `remind_lead_days IS NULL OR type = 'PERIODIC'`

A **meta** de hábitos quantitativos não vive aqui. Ela vem de `habit_progression_log`, que é a única fonte da meta.

**recurrence_rules** (versões da regra de recorrência)

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | TEXT | PK |
| `habit_id` | TEXT NOT NULL | FK para `habits`, `ON DELETE CASCADE` |
| `effective_from` | TEXT NOT NULL | `YYYY-MM-DD`. A partir de quando esta regra vale |
| `frequency` | TEXT NOT NULL | `CHECK IN ('DAILY','WEEKLY','MONTHLY','INTERVAL')` |
| `charges_failure` | INTEGER NOT NULL | `CHECK IN (0,1)`. 1 = construir (a falta fica vermelha), 0 = lembrete periódico. É a verdade histórica de cobrar ou não |
| `times_per_period` | INTEGER NULL | obrigatório (>= 1) em `WEEKLY` e `MONTHLY`, nulo nos demais |
| `interval_days` | INTEGER NULL | obrigatório (>= 1) em `INTERVAL`, nulo nos demais |
| `suggested_weekdays` | TEXT NULL | JSON, só em `WEEKLY` e `MONTHLY`. Valores: `SUN`, `MON`, `TUE`, `WED`, `THU`, `FRI`, `SAT` |
| `updated_at` | TEXT NOT NULL | |

- `UNIQUE (habit_id, effective_from)`.
- Um `CHECK` com `CASE` amarra as colunas à frequência, para impedir combinações inválidas.
- `CHECK (frequency <> 'INTERVAL' OR charges_failure = 0)`: "a cada N dias" só existe em lembrete periódico.
- Trocar o tipo cria uma **nova versão** da regra (mesma frequência, novo `charges_failure`, `effective_from` igual à data da troca) e atualiza `habits.type`.
- Hábito BUILD diário também tem uma linha (`DAILY`). Hábito QUIT não tem linhas.
- Exemplos: "toda terça e sexta" é `WEEKLY` com 2 e `["TUE","FRI"]`. "2 sextas no mês" é `MONTHLY` com 2 e `["FRI"]`.
- Não existe `reference_date` nem `anchor_mode`: a âncora de "a cada N dias" é derivada do último registro de "fiz".

**habit_logs** (só o que o usuário fez)

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | TEXT | PK |
| `habit_id` | TEXT NOT NULL | FK para `habits`, `ON DELETE CASCADE` |
| `date` | TEXT NOT NULL | `YYYY-MM-DD`, congelado no registro |
| `slot_id` | TEXT NULL | FK para `habit_slots`, `ON DELETE CASCADE`. Nulo em hábitos sem slots |
| `kind` | TEXT NOT NULL | `CHECK IN ('DONE','RELAPSED')`. BUILD e PERIODIC gravam `DONE`, QUIT grava `RELAPSED` |
| `value` | REAL NULL | lançamento de hábito quantitativo. Cada lançamento é uma linha nova |
| `note` | TEXT NULL | |
| `updated_at` | TEXT NOT NULL | |

- Índice em `(habit_id, date)`.
- **Não existem** `FAILED`, `NOT_APPLICABLE` nem `PAUSED_DAY`: são derivados (2.5) ou vêm de `habit_pauses`.
- **Duplicata**: um índice único simples não funciona, porque o SQLite trata `NULL` como diferente de `NULL` (dois registros sem slot passariam). Em hábitos booleanos, a unicidade de `(habit_id, date, slot_id)` é garantida pelo serviço, dentro de transação (marcar de novo desfaz ou ignora). Hábitos quantitativos aceitam várias linhas por dia.

**habit_slots** (partes do dia de um hábito)

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | TEXT | PK |
| `habit_id` | TEXT NOT NULL | FK para `habits`, `ON DELETE CASCADE` |
| `name` | TEXT NOT NULL | ex.: "manhã", "noite" |
| `sort_order` | INTEGER NOT NULL | |
| `active_from` | TEXT NOT NULL | `YYYY-MM-DD`. Primeiro dia em que o slot vale |
| `active_until` | TEXT NULL | último dia em que o slot vale. Nulo = ainda vale. `CHECK (active_until IS NULL OR active_until >= active_from)` |
| `updated_at` | TEXT NOT NULL | |

Adicionar ou remover um slot vale **a partir da data da alteração**. Remover grava `active_until` com o dia anterior à remoção, e os dias passados continuam com o slot. Adicionar grava `active_from`. Numa data sem nenhum slot válido, o hábito tem uma ocorrência por dia (registro com `slot_id` nulo). Renomear um slot só muda o nome exibido.

**habit_pauses**

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | TEXT | PK |
| `habit_id` | TEXT NOT NULL | FK para `habits`, `ON DELETE CASCADE` |
| `start_date` | TEXT NOT NULL | |
| `end_date` | TEXT NULL | nulo = pausa em andamento. `CHECK (end_date IS NULL OR end_date >= start_date)` |
| `updated_at` | TEXT NOT NULL | |

**habit_blocks**

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | TEXT | PK |
| `name` | TEXT NOT NULL | ex.: "Skincare" |
| `icon` | TEXT NULL | |
| `color` | TEXT NULL | |
| `sort_order` | INTEGER NOT NULL | |
| `updated_at` | TEXT NOT NULL | |

**habit_progression_log** (histórico da meta de hábitos quantitativos)

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | TEXT | PK |
| `habit_id` | TEXT NOT NULL | FK para `habits`, `ON DELETE CASCADE` |
| `effective_date` | TEXT NOT NULL | a partir de quando esta meta vale |
| `target_value` | REAL NOT NULL | `CHECK (target_value > 0)` |
| `note` | TEXT NULL | |
| `updated_at` | TEXT NOT NULL | |

- `UNIQUE (habit_id, effective_date)`.
- A primeira linha é criada junto com o hábito, então a meta vigente em qualquer data sempre existe. A meta é ajustada manualmente pelo usuário.

**reminders** (controle do que está agendado no SO)

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | TEXT | PK |
| `habit_id` | TEXT NOT NULL | FK para `habits`, `ON DELETE CASCADE` |
| `kind` | TEXT NOT NULL | `CHECK IN ('DUE','FOLLOWUP')` (no dia esperado e reforços) |
| `scheduled_at` | TEXT NOT NULL | instante UTC |
| `os_notification_id` | TEXT NULL | ID devolvido pelo `expo-notifications`, para cancelar e reagendar |

- Não tem campo "enviado": quem dispara é o SO e o app não é avisado.
- É **local ao aparelho** (o ID do SO não serve em outro dispositivo) e pode ser reconstruída a qualquer momento a partir dos hábitos. Não entra no sync.

**app_settings** (configurações, chave e valor)

| Coluna | Tipo | Regras |
|---|---|---|
| `key` | TEXT | PK |
| `value` | TEXT NOT NULL | |
| `updated_at` | TEXT NOT NULL | |

Chaves previstas: `morning_enabled` (`'0'` ou `'1'`), `morning_time` (`HH:mm`), `default_remind_lead_days`, `discreet_names` (`'0'` ou `'1'`). Chaves com prefixo `local.` (ex.: `local.morning_os_notification_id`) são do aparelho e não sincronizam.

### 7.3 Colunas que só valem em certos casos

| Coluna | Vale para | Garantido por |
|---|---|---|
| `quit_since` | só QUIT | `CHECK` |
| `unit` | obrigatória em quantitativos | `CHECK` |
| `remind_lead_days` | só PERIODIC | `CHECK` (limpar ao trocar para BUILD) |
| `frequency = 'INTERVAL'` | só com `charges_failure = 0` | `CHECK` |
| `times_per_period`, `interval_days`, `suggested_weekdays` | conforme `frequency` | `CHECK` com `CASE` |
| `slot_id`, `habit_slots` | hábitos com slots | serviço |
| QUIT sem `recurrence_rules` | só QUIT | serviço |

### 7.4 Índices

`habit_logs (habit_id, date)`, `recurrence_rules (habit_id, effective_from)` único, `habit_progression_log (habit_id, effective_date)` único, `habit_pauses (habit_id, start_date)`, `habit_slots (habit_id, sort_order)`, `reminders (habit_id)`, `habits (block_id)`.

---

## 8. Funções do domínio (`domain/`, puras e testáveis)

Todas recebem dados e devolvem resultado, sem tocar em banco, notificações ou relógio (a data "hoje" entra por parâmetro).

- `ruleAt(rules, date)`, `targetAt(progressionLog, date)` e `slotsAt(slots, date)`: regra (incluindo se cobra ou não), meta e slots vigentes numa data.
- `isPaused(pauses, date)`.
- `habitProgress(habit, date | período)`: progresso de 0 a 1 (2.4).
- `dayRing(habits, date)`, `weekRing(habits, domingo)`, `monthRing(habits, mês)` (2.7).
- `streak(habit, hoje)` e `perfectCount(habit)` (2.6).
- `quitCounter(habit, logs, hoje)` e `cleanDays(habit, período)` (2.8).
- `pendingItems(habits, hoje)`: o que aparece em Hoje, adiantável ou pendente (2.3).
- `nextDue(habit, logs)`: próximo vencimento de "a cada N dias" (2.2).
- `computeNextReminders(habit, rules, logs)`: datas dos próximos lembretes.

Essas funções são a base da estratégia de testes (seção 10).

---

## 9. Arquitetura de Dados — Decisões

- **Local-first**: o SQLite local é a fonte da verdade imediata. Toda escrita acontece local e instantaneamente, sem depender de rede.
- **Backend Node.js** (fase 2, depois do MVP local): fila de mudanças pendentes sincronizada quando há conexão. IDs são UUID gerados no cliente. Conflito resolvido por last-write-wins com `updated_at`. Para sincronizar **exclusões** será preciso registrar remoções (tombstones), o que é tratado na fase 2.
- **Sequência de trabalho**: app 100% local primeiro, sync depois, com as entidades já modeladas com UUID.
- **Data e timezone** (`date-fns`): instantes em UTC com `Z`. Dias do calendário como `YYYY-MM-DD`, calculados uma vez no registro com o fuso local do aparelho e nunca recalculados, para que o mesmo check não "mude de dia" por viagem ou mudança de fuso. O dia termina à meia-noite do fuso local. Algo feito depois da meia-noite que pertence ao dia anterior (a rotina da noite, por exemplo) é registrado pelo check retroativo, com atalho "ontem".
- **Cálculo de streak**: a atual em tempo real, `best_streak` em cache.
- **Notificações**: locais, agendadas pelo SO. Sem serviço em background e sem push por servidor, o que mantém offline-first e a privacidade dos hábitos sensíveis.

---

## 10. Arquitetura Técnica

### Stack
- **Mobile**: React Native com **Expo** e **Expo Router** (rotas em `src/app`)
- **Banco local**: SQLite via **Drizzle ORM** (`expo-sqlite`), migrations geradas por `drizzle-kit`
- **Datas**: `date-fns`
- **Cache e reatividade**: **TanStack Query** sobre o Drizzle (o Drizzle sozinho não atualiza a UI quando o dado muda)
- **Notificações**: `expo-notifications`
- **Backend (fase 2)**: Node.js

### Repositório
Monorepo, preparado para crescer quando o backend entrar:
```
habit-tracker/
  apps/
    mobile/        <- projeto Expo (src/app, components, domain, services, utils, tipagens, estilos)
    backend/       <- Node.js (fase 2, não criar ainda)
  packages/
    shared/        <- tipos e enums compartilhados (fase 2)
  package.json
  pnpm-workspace.yaml
```
Ferramentas: pnpm workspaces e Turborepo. Por enquanto só `apps/mobile` existe.

### Camadas
- `domain/`: funções puras (seção 8).
- `services/`: efeitos colaterais (banco, notificações).

### Notificações: fluxo de reagendamento
1. `computeNextReminders` (puro, em `domain/`) calcula as datas.
2. `services/notifications.ts` cancela as notificações antigas no SO (usando `os_notification_id`), agenda as novas via `expo-notifications` e atualiza `reminders`.
3. **Gatilhos**: criar hábito PERIODIC, editar recorrência, marcar um "feito" que desloca o ciclo, pausar ou retomar, trocar o tipo.
4. **Exclusão**: ler os `os_notification_id` e cancelar cada notificação **antes** de apagar o hábito, porque o cascade do banco não cancela o que já está agendado no SO.
5. A notificação matinal vem de `app_settings` e é reagendada ao mudar o horário.

### Testes
- Prioridade alta: testes unitários (Jest) só em `domain/`, ao lado de cada arquivo (`streak.ts` e `streak.test.ts`).
- Testes de integração do banco (principalmente cascata e migrations) e E2E de UI ficam para depois.

---

## 11. Pontos em aberto e decisões

**Ainda para confirmar (assumidos, corrija se discordar)**
1. **"A cada N semanas" conta a partir da última vez** (ciclo móvel), e não em semanas alternadas fixas do calendário ("semana sim, semana não"). Se você fez na quinta, o próximo vence 14 dias depois, mesmo com atraso.
2. **Virada do dia**: o dia termina à meia-noite, e algo do dia anterior feito depois disso entra pelo check retroativo, com atalho "ontem". A alternativa seria o app jogar sozinho para o dia anterior até uma hora de corte configurável.
3. **Fazer o hábito num dia pausado conta normalmente.** A pausa só protege contra a falta.

**Decidido na rodada de 03/12/2026**
- "A cada N dias" (incluindo "a cada 2 semanas") só existe em lembrete periódico. Construir usa diário, N por semana ou N por mês.
- Trocar construir ⇄ periódico vale a partir da data da troca, e o passado mantém o tipo que tinha.
- Adicionar ou remover um slot vale a partir da data da alteração, e o passado não muda.
- O anel da semana em andamento vai contando enquanto os registros entram.
- Cada dia vale uma fração (3 km de 5 km = 60%; só a manhã de manhã e noite = 50%).
- Pausa por tela de seleção, escolhendo quais hábitos pausar e por quanto tempo.
- Dias pausados pulam a sequência sem quebrá-la.
- Excluir um bloco deixa os hábitos sem bloco.
- Sequência geral do app: dias seguidos com anel acima de 0%, onde dias neutros não quebram.
- Sequência em semanas e meses para metas semanais e mensais. Marcos de 7, 30 e 100 dias só para sequências em dias e abandonar.
- Fórmulas do anel do mês e "dias executados" como descritas em 2.7.
- Data de início do hábito como descrita em 2.2.
- Reordenar hábitos e blocos, nome discreto e a seção "Outros da semana" fazem parte do escopo.
- Lembrete periódico fica fora da porcentagem e tem linha própria.
- O app se chama **Habbi**.
