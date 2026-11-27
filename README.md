# vagas-olimpicas

Painel da equipe do CTO (Centro de Treinamento Olímpico — Colégio Presbiteriano Mackenzie Brasília) para acompanhar as vagas para medalhistas de olimpíadas científicas nas universidades.

**Acesso:** https://ctomackenziebrasilia.github.io/vagas-olimpicas/ (pede a senha de entrada da equipe).

## O que mostra
- **Início:** campo "Onde a medalha do aluno é aceita?", prazos de inscrição em ordem de urgência (com os dias que faltam), próximas datas (14 dias), itens para a equipe conferir e o que mudou.
- **Instituições:** agrupadas pelo momento da seleção (abertas, por abrir, encerradas, sem edital, sem seleção, legislação), com pesquisa. Cada uma abre o seu **relatório**.
- **Relatório da instituição:** página única com atalhos (Antes de inscrever, Regras, Olimpíadas aceitas, Datas, Falta confirmar, Histórico) e os botões **Abrir edital**, **Copiar lista de olimpíadas** e **Imprimir / PDF** (sai com sumário no início e todos os cursos abertos).
  Em Olimpíadas aceitas, as etiquetas são botões: escolha uma ou mais olimpíadas e aparecem só os cursos que aceitam pelo menos uma delas.
- **Busca por medalha:** junte as olimpíadas do aluno e veja todos os cursos que aceitam pelo menos uma delas, por instituição e com o prazo de cada uma. Filtros por **premiação** (ouro, prata, bronze, menção honrosa, participação), por **nível ou modalidade** e só com inscrição aberta ou por abrir.
  Quando o edital não traz premiação ou nível curso a curso (por exemplo Unicamp e UFMS, em que a regra vale para a instituição toda), o curso continua na lista com a marca **ver regras**.
- **Calendário** mês a mês, com filtro por instituição, e **Pendências** com o radar.

## Detalhes de uso
- A lista de sugestões aparece depois que se começa a digitar e ignora acentos ("quim" acha "Química").
- As olimpíadas escolhidas valem para o painel todo: o que se escolhe na busca já aparece marcado nos relatórios, e o contrário também.
- **Link com a escolha:** o endereço guarda as olimpíadas e os filtros (por exemplo `#busca?o=OBF,OBMEP&p=ouro`). O botão **Copiar link desta busca** copia esse endereço para mandar a um colega da equipe.
- **Situação pelas datas:** entre uma verificação da tarefa e outra, uma instituição marcada na planilha como "aberta" ou "por abrir" muda sozinha para encerrada ou aberta quando passa a data oficial de inscrição. Passando o mouse na etiqueta, aparece o que a planilha ainda diz.
- O painel lê a planilha ao abrir, no botão **Atualizar** e quando se volta à aba depois de 30 minutos ou mais.
- O título da aba muda por página. Ao salvar o PDF de um relatório, o nome do arquivo já vem com a sigla da instituição.

## De onde vêm os dados
Tudo vem ao vivo da planilha Google **"Painel de Vagas Olímpicas"** (conta do CTO), pela consulta pública do Google. O site não guarda dados dentro do arquivo.

- Abas: Instituicoes, Datas, Olimpiadas, Aceites, Novidades, Pendencias, Radar.
- Nomes das abas e cabeçalhos ficam **sem acento**. O site encontra cada coluna pelo título da linha 1; trocar um título quebra a leitura daquela coluna.
- Colunas de número recebem só o número. Datas no formato DD/MM/AAAA e horas no formato HH:MM.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `index.html` | O painel inteiro (visual e funcionamento). `SHEET_ID` guarda o endereço da planilha; `WEBAPP`, o do Apps Script que confere a senha. |

## Senhas
- **Senha de entrada:** só para ver o painel. Por enquanto é conferida pelo Apps Script do painel-cto (a mesma senha de entrada da equipe). O aparelho lembra por 30 dias; **Sair** apaga.
- **Senha de gravação:** entra na etapa 6, com o Apps Script desta planilha (botões Marcar resolvida, Acompanhar e Descartar). Até lá, esses botões ficam desativados.
- A senha só impede o acesso casual: este repositório é público e os dados do painel são informações públicas dos editais.

## Regras
- Repositório público: nunca enviar dados de alunos nem senhas.
- No corpo do painel, só dados confirmados em fonte oficial; notícia não oficial vai em Observação ou no Radar.
