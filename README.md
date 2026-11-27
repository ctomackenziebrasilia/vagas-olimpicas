# vagas-olimpicas

Painel da equipe do CTO (Centro de Treinamento Olímpico — Colégio Presbiteriano Mackenzie Brasília) para acompanhar as vagas para medalhistas de olimpíadas científicas nas universidades.

**Acesso:** https://ctomackenziebrasilia.github.io/vagas-olimpicas/ (pede a senha de entrada da equipe).

## O que mostra
- **Início:** campo "Onde a medalha do aluno é aceita?", prazos de inscrição em ordem de urgência, próximas datas (14 dias), itens para a equipe conferir e o que mudou.
- **Instituições:** agrupadas pelo momento da seleção, com pesquisa. Cada uma abre o seu **relatório** (antes de inscrever, regras, olimpíadas aceitas por curso, datas, falta confirmar, histórico), com os botões **Copiar lista de olimpíadas** e **Imprimir / PDF**.
- **Busca por medalha:** todos os cursos que aceitam uma olimpíada, com o prazo de cada instituição.
- **Calendário** mês a mês e **Pendências** com o radar.

## De onde vêm os dados
Tudo vem ao vivo da planilha Google **"Painel de Vagas Olímpicas"** (conta do CTO), pela consulta pública do Google. O site não guarda dados dentro do arquivo. As abas e os cabeçalhos da planilha ficam sem acento; o site encontra cada coluna pelo título da linha 1.

Abas: Instituicoes, Datas, Olimpiadas, Aceites, Novidades, Pendencias, Radar.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `index.html` | O painel inteiro (visual e funcionamento). A constante `SHEET_ID` guarda o endereço da planilha e `WEBAPP` o do Apps Script que confere a senha. |

## Senhas
- **Senha de entrada:** só para ver o painel. Por enquanto é conferida pelo Apps Script do painel-cto (a mesma senha de entrada da equipe). O aparelho lembra por 30 dias; **Sair** apaga.
- **Senha de gravação:** entra na etapa 6, com o Apps Script desta planilha (botões Marcar resolvida, Acompanhar e Descartar). Até lá, esses botões ficam desativados.
- A senha só impede o acesso casual: este repositório é público e os dados do painel são informações públicas dos editais.

## Regras
- Repositório público: nunca enviar dados de alunos nem senhas.
- No corpo do painel, só dados confirmados em fonte oficial; notícia não oficial vai em Observação ou no Radar.
