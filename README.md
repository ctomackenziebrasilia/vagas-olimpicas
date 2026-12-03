# vagas-olimpicas

Painel da equipe do CTO (Centro de Treinamento Olímpico — Colégio Presbiteriano Mackenzie Brasília) para acompanhar as vagas para medalhistas de olimpíadas científicas nas universidades.

**Acesso:** https://ctomackenziebrasilia.github.io/vagas-olimpicas/ (pede a senha de entrada da equipe).

## O que mostra
- **Início:** campo "Onde a medalha do aluno é aceita?", prazos de inscrição em ordem de urgência (com os dias que faltam), próximas datas (14 dias), itens para a equipe conferir e o que mudou.
- **Instituições:** agrupadas pelo momento da seleção (abertas, por abrir, encerradas, sem edital, sem seleção, legislação), com pesquisa. Cada uma abre o seu **relatório**.
- **Relatório da instituição:** página única com atalhos (Antes de inscrever, Regras, Olimpíadas aceitas, Datas, Falta confirmar, Histórico, Fontes). "Falta confirmar" mostra também o que a instituição ainda não publicou (só o que está vazio na planilha) e "Fontes" lista todos os links citados, marcados como oficial ou não oficial e os botões **Abrir edital**, **Copiar lista de olimpíadas**, **Imprimir / PDF** (resumido: sumário no início e uma linha por curso com as olimpíadas aceitas; a Unicamp fica com cerca de 6 páginas) e **PDF completo** (todas as tabelas de cada curso, com níveis, premiações e pontos). Com uma olimpíada escolhida, os dois saem só com os cursos que a aceitam.
  Em Olimpíadas aceitas, as etiquetas são botões: escolha uma ou mais olimpíadas e aparecem só os cursos que aceitam pelo menos uma delas.
- **Busca por medalha:** junte as olimpíadas do aluno e veja todos os cursos que aceitam pelo menos uma delas, por instituição e com o prazo de cada uma. Filtros por **premiação** (ouro, prata, bronze, menção honrosa, participação), por **nível ou modalidade** e só com inscrição aberta ou por abrir.
  Quando o edital não traz premiação ou nível curso a curso (por exemplo Unicamp e UFMS, em que a regra vale para a instituição toda), o curso continua na lista com a marca **ver regras**.
- **Calendário** mês a mês, com filtro por instituição, e **Pendências** com o radar.

## Versão para alunos e famílias
**Endereço:** https://ctomackenziebrasilia.github.io/vagas-olimpicas/alunos/ (aberta, sem senha).

Mostra Início, Instituições (com o relatório de cada uma e o PDF), Busca por medalha e Calendário. Não mostra pendências, radar, registro, botões de gravação nem notas internas, e não lê as abas Pendencias, Radar, Registro do painel e Varreduras. "Falta confirmar" vira "Ainda não publicado".

O arquivo `alunos/index.html` é **gerado** a partir do `index.html` da equipe pelo script `scripts/gerar-alunos.py` (`python3 scripts/gerar-alunos.py` na raiz do repositório). Não edite `alunos/index.html` à mão: mude o `index.html` e gere de novo. O script para com erro se sobrar algum conteúdo interno.

## Detalhes de uso
- A lista de sugestões aparece depois que se começa a digitar e ignora acentos ("quim" acha "Química").
- As olimpíadas escolhidas valem para o painel todo: o que se escolhe na busca já aparece marcado nos relatórios, e o contrário também.
- **Link com a escolha:** o endereço guarda as olimpíadas e os filtros (por exemplo `#busca?o=OBF,OBMEP&p=ouro`). O botão **Copiar link desta busca** copia esse endereço para mandar a um colega da equipe.
- **Situação pelas datas:** entre uma verificação da tarefa e outra, uma instituição marcada na planilha como "aberta" ou "por abrir" muda sozinha para encerrada ou aberta quando passa a data oficial de inscrição. Passando o mouse na etiqueta, aparece o que a planilha ainda diz.
- O painel lê a planilha ao abrir, no botão **Atualizar** e quando se volta à aba depois de 30 minutos ou mais.
- O título da aba muda por página. Ao salvar o PDF de um relatório, o nome do arquivo já vem com a sigla da instituição.

## De onde vêm os dados
Tudo vem ao vivo da planilha Google **"Painel de Vagas Olímpicas"** (conta do CTO), pela consulta pública do Google. O site não guarda dados dentro do arquivo.

- Abas: Instituicoes, Datas, Olimpiadas, Aceites, Novidades, Pendencias, Radar (com a coluna ID) Registro do painel (criada pelo Apps Script na primeira gravação) e Varreduras (uma linha por execução da tarefa: buscas feitas, páginas oficiais abertas, estados e olimpíadas cobertos; o painel não lê esta aba).
- Nomes das abas e cabeçalhos ficam **sem acento**. O site encontra cada coluna pelo título da linha 1; trocar um título quebra a leitura daquela coluna.
- Colunas de número recebem só o número. Datas no formato DD/MM/AAAA e horas no formato HH:MM.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `index.html` | O painel inteiro (visual e funcionamento). `SHEET_ID` guarda o endereço da planilha; `WEBAPP_VAGAS`, o do app da Web do Apps Script. |
| `alunos/index.html` | Versão aberta para alunos e famílias, gerada pelo `scripts/gerar-alunos.py`. |
| `scripts/gerar-alunos.py` | Gera a versão para alunos a partir do painel da equipe, tirando o que é interno. |
| `icone.png`, `icone-180.png`, `compartilhar-equipe.png`, `alunos/compartilhar.png` | Ícone da aba (selo do CTO) e imagens de prévia quando o link é enviado no WhatsApp ou nas redes. |
| `scripts/Painel.gs` | Código do Apps Script ligado à planilha (conta do CTO). Confere as senhas e faz as gravações do painel. Depois de mudar o código: Implantar → Gerenciar implantações → lápis → Versão "Nova versão" → Implantar (o endereço continua o mesmo). |
| `scripts/tarefa-agendada-prompt.md` | Cópia do texto da tarefa agendada "Acompanhar vagas olímpicas 2027", que grava na planilha uma vez por semana, às quartas-feiras, às 08h03. A tarefa em si fica na lista de tarefas agendadas da conta; mudanças são pedidas numa conversa do Projeto "CTO - Vagas Olímpicas". |

## Senhas e gravação
- **Senha de entrada:** só para ver o painel. O aparelho lembra por 30 dias; **Sair** apaga.
- **Senha de gravação:** pedida na primeira gravação, junto com o nome de quem grava. O nome fica lembrado no aparelho; a senha, só enquanto a página estiver aberta.
- As duas são definidas na planilha, no menu **Vagas Olímpicas → Definir senhas do painel** (conta do CTO). Ficam guardadas só no Apps Script, como resumo criptográfico, nunca no site. Depois de 8 senhas erradas, novas tentativas ficam bloqueadas por 15 minutos.
- O que a equipe grava pelo painel:
  - **Pendências:** botão **Marcar resolvida** (na página Pendências e em "Falta confirmar" de cada relatório). Grava Situacao = Resolvida, Resolvido por e Resolvido em.
  - **Radar:** botões **Acompanhar**, **Descartar** e **Confirmada**. Gravam Decisao, Decidido por e Decidido em. A pista é localizada pela coluna **ID** (ou, sem ID, pela data, instituição e texto da pista).
- Depois de cada gravação aparece **Desfazer** (vale por 72 horas; não desfaz se alguém mexeu nas mesmas células depois).
- Cada gravação fica anotada na aba **Registro do painel** (quando, quem, ação, item, detalhe).
- A senha de entrada só impede o acesso casual: este repositório é público e os dados do painel são informações públicas dos editais.

## Regras
- Repositório público: nunca enviar dados de alunos nem senhas.
- No corpo do painel, só dados confirmados em fonte oficial; notícia não oficial vai em Observação ou no Radar.
