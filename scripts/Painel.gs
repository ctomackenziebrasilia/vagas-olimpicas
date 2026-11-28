// Painel de Vagas Olímpicas (CTO) – gravações pelo site com senha.
//
// O site (https://ctomackenziebrasilia.github.io/vagas-olimpicas/) chama este script para:
//   - conferir a senha de ENTRADA (ver o painel) e a senha de GRAVAÇÃO (mudar a planilha);
//   - marcar uma pendência como resolvida (aba Pendencias);
//   - registrar a decisão da equipe sobre uma pista do radar: Acompanhar, Descartada ou Confirmada (aba Radar);
//   - DESFAZER uma gravação feita pelo painel (até 72 horas depois, se ninguém mexeu nas mesmas células).
// O nome de quem gravou (digitado no painel) vai para a planilha e para a aba "Registro do painel".
// As senhas ficam guardadas só aqui (resumo criptográfico nas Propriedades do script), nunca no site.
//
// Instalação (uma vez, no computador, logado só na conta do CTO):
//   1. Abra a planilha "Painel de Vagas Olímpicas" → Extensões → Apps Script.
//   2. Apague o conteúdo do arquivo Código.gs, cole este código e salve (ícone de disquete).
//   3. Volte à planilha e recarregue a página. Aparece o menu "Vagas Olímpicas".
//   4. Menu Vagas Olímpicas → "Definir senhas do painel" (pede autorização na primeira vez).
//   5. No Apps Script: Implantar → Nova implantação → engrenagem → "App da Web".
//      Executar como: "Eu". Quem pode acessar: "Qualquer pessoa". Implantar e autorizar.
//   6. Copie o endereço do app da Web (termina em /exec) e mande para o Claude colocar no site.
// Para trocar uma senha depois: repita o passo 4 (não precisa reimplantar).
// Se mudar este código: Implantar → Gerenciar implantações → lápis → Versão: "Nova versão" → Implantar
// (assim o endereço continua o mesmo).

const PLANILHA_VAGAS = '1d4pvTr1gUTDq6NLgYladsczHroibXFbgK9ltX5YRtNg';
const FUSO_VAGAS = 'America/Sao_Paulo';
const DECISOES_RADAR = ['Acompanhar', 'Descartada', 'Confirmada'];
const DESFAZER_HORAS = 72;      // por quanto tempo uma gravação pode ser desfeita
const MAX_ERROS = 8;            // tentativas erradas de senha...
const BLOQUEIO_SEG = 15 * 60;   // ...bloqueiam novas tentativas por 15 minutos
let AUTOR = '', LOG = [];

// ===== Menu da planilha =====
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Vagas Olímpicas')
    .addItem('Definir senhas do painel', 'definirSenhasPainel')
    .addToUi();
}

// ===== Senhas =====
function definirSenhasPainel() {
  const ui = SpreadsheetApp.getUi();
  const pedir = (titulo) => {
    const r = ui.prompt(titulo, 'Mínimo de 8 caracteres. Deixe em branco para manter a senha atual.', ui.ButtonSet.OK_CANCEL);
    if (r.getSelectedButton() !== ui.Button.OK) return null;
    return r.getResponseText().trim();
  };
  const entrada = pedir('Senha de ENTRADA do painel (para ver)');
  if (entrada === null) return;
  const gravacao = pedir('Senha de GRAVAÇÃO do painel (para mudar a planilha)');
  if (gravacao === null) return;
  const props = PropertiesService.getScriptProperties();
  const msgs = [];
  for (const [nome, valor] of [['entrada', entrada], ['gravacao', gravacao]]) {
    if (!valor) { msgs.push(`Senha de ${nome}: mantida.`); continue; }
    if (valor.length < 8) { ui.alert(`A senha de ${nome} precisa ter pelo menos 8 caracteres. Nada foi alterado.`); return; }
  }
  for (const [nome, valor] of [['entrada', entrada], ['gravacao', gravacao]]) {
    if (!valor) continue;
    const sal = Utilities.getUuid();
    props.setProperty(`painel_sal_${nome}`, sal);
    props.setProperty(`painel_hash_${nome}`, resumo_(sal, valor));
    msgs.push(`Senha de ${nome}: definida.`);
  }
  if (entrada && gravacao && entrada === gravacao) msgs.push('Atenção: as duas senhas são iguais. O ideal é usar senhas diferentes.');
  if (!props.getProperty('painel_hash_entrada') || !props.getProperty('painel_hash_gravacao')) msgs.push('Falta definir uma das senhas: o painel só funciona com as duas.');
  CacheService.getScriptCache().remove('painel_erros');
  ui.alert(msgs.join('\n'));
}

function resumo_(sal, senha) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + '|' + senha, Utilities.Charset.UTF_8);
  return Utilities.base64Encode(bytes);
}
function confereSenha_(nome, senha) {
  const props = PropertiesService.getScriptProperties();
  const sal = props.getProperty(`painel_sal_${nome}`), hash = props.getProperty(`painel_hash_${nome}`);
  if (!sal || !hash || typeof senha !== 'string' || !senha) return false;
  return resumo_(sal, senha) === hash;
}
function bloqueado_() { return Number(CacheService.getScriptCache().get('painel_erros') || 0) >= MAX_ERROS; }
function erroSenha_() {
  const c = CacheService.getScriptCache();
  c.put('painel_erros', String(Number(c.get('painel_erros') || 0) + 1), BLOQUEIO_SEG);
}

// ===== Entrada do app da Web =====
function doGet() { return json_({ok: true, painel: 'vagas-olimpicas'}); }

function doPost(e) {
  let pedido;
  try { pedido = JSON.parse(e.postData.contents); } catch (err) { return json_({ok: false, erro: 'pedido_invalido'}); }
  if (bloqueado_()) return json_({ok: false, erro: 'bloqueado', msg: 'Muitas senhas erradas. Tente de novo em 15 minutos.'});
  const acao = String(pedido.acao || '');
  AUTOR = String(pedido.autor || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60);
  LOG = [];
  const gravar = acao !== 'entrar';
  const okGravacao = confereSenha_('gravacao', pedido.senha);
  const okEntrada = okGravacao || confereSenha_('entrada', pedido.senha);
  if (gravar ? !okGravacao : !okEntrada) {
    erroSenha_();
    return json_({ok: false, erro: 'senha', msg: gravar ? 'Senha de gravação incorreta.' : 'Senha incorreta.'});
  }
  if (gravar && !AUTOR) return json_({ok: false, erro: 'dados', msg: 'Digite o seu nome para gravar.'});
  const lock = LockService.getScriptLock();
  if (gravar && !lock.tryLock(20000)) return json_({ok: false, erro: 'ocupado', msg: 'A planilha está ocupada. Tente de novo em instantes.'});
  try {
    if (acao === 'entrar') return json_({ok: true, podeGravar: okGravacao});
    if (acao === 'resolverPendencia') return json_(resolverPendencia_(pedido));
    if (acao === 'decidirRadar') return json_(decidirRadar_(pedido));
    if (acao === 'desfazer') return json_(desfazer_(pedido));
    return json_({ok: false, erro: 'acao_desconhecida'});
  } catch (err) {
    console.error(err);
    return json_({ok: false, erro: 'falha', msg: 'Erro no script: ' + err.message});
  } finally {
    if (gravar) lock.releaseLock();
  }
}

function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

// ===== Ações =====
function agora_() { return Utilities.formatDate(new Date(), FUSO_VAGAS, 'dd/MM/yyyy HH:mm'); }

// Lê uma aba e localiza as colunas pelo título da linha 1 (sem acento, como o site).
function aba_(nome, colunas) {
  const aba = SpreadsheetApp.openById(PLANILHA_VAGAS).getSheetByName(nome);
  if (!aba) return {erro: {ok: false, erro: 'planilha', msg: `Aba ${nome} não encontrada.`}};
  const valores = aba.getDataRange().getDisplayValues();
  const tit = valores[0].map(v => String(v).trim());
  const col = {};
  for (const t of colunas) {
    col[t] = tit.indexOf(t);
    if (col[t] < 0) return {erro: {ok: false, erro: 'planilha', msg: `Coluna "${t}" não encontrada na aba ${nome}.`}};
  }
  return {aba, valores, col};
}

// pedido: {id}
function resolverPendencia_(p) {
  const id = String(p.id || '').trim();
  if (!id) return {ok: false, erro: 'dados', msg: 'Pendência sem código.'};
  const t = aba_('Pendencias', ['ID', 'Instituicao', 'Situacao', 'Resolvido por', 'Resolvido em']);
  if (t.erro) return t.erro;
  const r = t.valores.findIndex((row, i) => i > 0 && String(row[t.col['ID']]).trim() === id);
  if (r < 0) return {ok: false, erro: 'dados', msg: `Pendência ${id} não encontrada.`};
  if (String(t.valores[r][t.col['Situacao']]).trim() === 'Resolvida') return {ok: false, erro: 'dados', msg: 'Esta pendência já estava resolvida.'};
  const linha = r + 1, quando = agora_();
  gravar_(t.aba, linha, t.col['Situacao'] + 1, 'Resolvida');
  gravar_(t.aba, linha, t.col['Resolvido por'] + 1, AUTOR);
  gravar_(t.aba, linha, t.col['Resolvido em'] + 1, quando);
  registrar_('Pendência resolvida', id, String(t.valores[r][t.col['Instituicao']]));
  return {ok: true, por: AUTOR, em: quando, desfazer: guardarDesfazer_('Pendência resolvida', id)};
}

// pedido: {id, decisao} – sem ID na linha, aceita {data, instituicao, pista} para achar a linha.
function decidirRadar_(p) {
  const decisao = String(p.decisao || '');
  if (DECISOES_RADAR.indexOf(decisao) < 0) return {ok: false, erro: 'dados', msg: 'Decisão inválida.'};
  const t = aba_('Radar', ['ID', 'Data', 'Instituicao', 'O que diz a pista', 'Decisao', 'Decidido por', 'Decidido em']);
  if (t.erro) return t.erro;
  const id = String(p.id || '').trim();
  const r = t.valores.findIndex((row, i) => i > 0 && (id
    ? String(row[t.col['ID']]).trim() === id
    : !String(row[t.col['ID']]).trim() && String(row[t.col['Data']]).trim() === String(p.data || '').trim() &&
      String(row[t.col['Instituicao']]).trim() === String(p.instituicao || '').trim() &&
      String(row[t.col['O que diz a pista']]).trim() === String(p.pista || '').trim()));
  if (r < 0) return {ok: false, erro: 'dados', msg: 'Pista não encontrada no radar (pode ter mudado). Clique em Atualizar.'};
  const linha = r + 1, quando = agora_();
  gravar_(t.aba, linha, t.col['Decisao'] + 1, decisao);
  gravar_(t.aba, linha, t.col['Decidido por'] + 1, AUTOR);
  gravar_(t.aba, linha, t.col['Decidido em'] + 1, quando);
  const item = id || `${t.valores[r][t.col['Instituicao']]} (${t.valores[r][t.col['Data']]})`;
  registrar_('Decisão no radar', item, decisao);
  return {ok: true, por: AUTOR, em: quando, desfazer: guardarDesfazer_('Decisão no radar', item)};
}

// ===== Registro =====
function registrar_(acao, item, detalhe) {
  const ss = SpreadsheetApp.openById(PLANILHA_VAGAS);
  let aba = ss.getSheetByName('Registro do painel');
  if (!aba) {
    aba = ss.insertSheet('Registro do painel');
    aba.appendRow(['Quando', 'Quem', 'Acao', 'Item', 'Detalhe']);
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, 5).setFontWeight('bold');
  }
  aba.appendRow([agora_(), AUTOR || '(sem nome)', acao, item, detalhe]);
}

// ===== Desfazer =====
// Grava uma célula guardando o valor anterior (para poder desfazer).
function gravar_(aba, linha, col, valor) {
  const r = aba.getRange(linha, col);
  LOG.push({aba: aba.getName(), l: linha, c: col, antes: r.getDisplayValue()});
  r.setNumberFormat('@').setValue(String(valor));
}

// Guarda o que foi gravado nesta chamada e devolve o código para desfazer.
function guardarDesfazer_(acao, item) {
  if (!LOG.length) return '';
  SpreadsheetApp.flush();
  const ss = SpreadsheetApp.openById(PLANILHA_VAGAS);
  LOG.forEach(x => { x.depois = ss.getSheetByName(x.aba).getRange(x.l, x.c).getDisplayValue(); });
  const props = PropertiesService.getScriptProperties();
  for (const k of props.getKeys()) {
    if (k.indexOf('desfazer_') !== 0) continue;
    try { if (JSON.parse(props.getProperty(k)).ate < Date.now()) props.deleteProperty(k); } catch (e) { props.deleteProperty(k); }
  }
  const id = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  props.setProperty('desfazer_' + id, JSON.stringify({ate: Date.now() + DESFAZER_HORAS * 3600 * 1000, acao, item, celulas: LOG}));
  return id;
}

// pedido: {id, forcar}
function desfazer_(p) {
  const id = String(p.id || '').replace(/[^0-9a-f]/gi, '');
  const props = PropertiesService.getScriptProperties();
  const bruto = id ? props.getProperty('desfazer_' + id) : null;
  if (!bruto) return {ok: false, erro: 'dados', msg: 'Não dá mais para desfazer esta gravação (passou o prazo ou já foi desfeita).'};
  const reg = JSON.parse(bruto);
  if (reg.ate < Date.now()) { props.deleteProperty('desfazer_' + id); return {ok: false, erro: 'dados', msg: 'Não dá mais para desfazer esta gravação (passou o prazo).'}; }
  const ss = SpreadsheetApp.openById(PLANILHA_VAGAS);
  const mudadas = reg.celulas.filter(x => ss.getSheetByName(x.aba).getRange(x.l, x.c).getDisplayValue() !== x.depois);
  if (mudadas.length && !p.forcar) return {ok: false, erro: 'conflito', msg: 'Alguém mudou estas células depois da gravação.', conflitos: mudadas.map(x => `${x.aba}, linha ${x.l}`)};
  for (const x of reg.celulas.slice().reverse()) ss.getSheetByName(x.aba).getRange(x.l, x.c).setValue(x.antes === null || x.antes === undefined ? '' : x.antes);
  SpreadsheetApp.flush();
  props.deleteProperty('desfazer_' + id);
  registrar_('Desfazer', reg.item, `Desfeito: ${reg.acao}` + (mudadas.length ? ' (mesmo com mudanças depois)' : ''));
  return {ok: true, acao: reg.acao, item: reg.item};
}
