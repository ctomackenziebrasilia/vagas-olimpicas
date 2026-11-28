"""Gera alunos/index.html (versão aberta para alunos e responsáveis) a partir do index.html da equipe.
Uso: python3 scripts/gerar-alunos.py   (rodar na raiz do repositório depois de mudar o index.html)
Tira o que é interno: senha, pendências, radar, botões de gravação, notas da equipe."""
import re, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
h = (raiz / "index.html").read_text(encoding="utf-8")

def rep(a, b, n=1):
    global h
    c = h.count(a)
    if c != n:
        sys.exit(f"trecho não encontrado ({c}x): {a[:80]}")
    h = h.replace(a, b)

# título e cabeçalho
rep("<title>Painel de Vagas Olímpicas</title>", "<title>Vagas Olímpicas · para alunos e famílias</title>")
rep('<div class="ui-app-subtitle">Centro de Treinamento Olímpico · painel da equipe</div>',
    '<div class="ui-app-subtitle">Centro de Treinamento Olímpico · para alunos e famílias</div>')
rep('<meta name="color-scheme" content="light">',
    '<meta name="color-scheme" content="light">\n<meta name="description" content="Universidades que aceitam medalhas de olimpíadas científicas para ingresso: prazos, regras e cursos. CTO Mackenzie Brasília.">')
h = re.sub(r'\n<!--og-equipe-->.*?<!--/og-equipe-->', '', h, count=1, flags=re.S)
# ícone e prévia de compartilhamento (WhatsApp, redes); a página dos alunos pode aparecer em buscadores
rep('<meta name="robots" content="noindex">\n<link rel="icon" type="image/png" href="icone.png">\n<link rel="apple-touch-icon" href="icone-180.png">',
    '<link rel="icon" type="image/png" href="../icone.png">\n<link rel="apple-touch-icon" href="../icone-180.png">\n'
    '<meta property="og:type" content="website">\n<meta property="og:locale" content="pt_BR">\n'
    '<meta property="og:title" content="Vagas Olímpicas · CTO Mackenzie Brasília">\n'
    '<meta property="og:description" content="Onde a sua medalha de olimpíada científica vale vaga na universidade: prazos, regras e cursos, conferidos nos editais oficiais.">\n'
    '<meta property="og:url" content="https://ctomackenziebrasilia.github.io/vagas-olimpicas/alunos/">\n'
    '<meta property="og:image" content="https://ctomackenziebrasilia.github.io/vagas-olimpicas/alunos/compartilhar.png">\n'
    '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
    '<meta name="twitter:card" content="summary_large_image">')
# sem o atalho "Página dos alunos" do painel da equipe
h = re.sub(r'<div class="pub-link".*?</div></div>', '</div>', h, count=1, flags=re.S)
rep('  document.querySelectorAll("[data-copy-pub]").forEach(b=>b.onclick=()=>copiar(new URL("alunos/",location.href.split("#")[0]).href,"Link da página dos alunos copiado"));\n', '')
# sem senha: tira a tela de entrada e o botão Sair
h = re.sub(r'<div class="gate" id="gate" hidden>.*?</form></div>\n', '', h, count=1, flags=re.S)
rep('<button class="ui-btn ui-btn-sm" id="btnSair" title="Pedir a senha de novo neste aparelho">Sair</button>', '')
rep('if(entradaValida())abrir();else{$("#gate").hidden=false;setTimeout(()=>$("#gateSenha").focus(),50)}', 'carregar();')
rep('&&$("#gate").hidden)carregar()', ')carregar()')
rep('$("#btnSair").onclick=()=>{store.del(CHAVE);location.reload()};\n', '')
# sem janela de senha de gravação
h = re.sub(r'<div class="modal" id="modal" hidden>.*?</form></div>', '', h, count=1, flags=re.S)
i1 = h.index('/* ================= senha de entrada'); i2 = h.index('$("#btnAtualizar").onclick=carregar;')
h = h[:i1] + h[i2:]
# só as abas públicas (pendências, radar e registro não são lidos)
rep('const ABAS=["Instituicoes","Datas","Olimpiadas","Aceites","Novidades","Pendencias","Radar"];',
    'const ABAS=["Instituicoes","Datas","Olimpiadas","Aceites","Novidades"];')
rep('PEN=tab(d.Pendencias);RAD=tab(d.Radar);', 'PEN=[];RAD=[];')
# navegação sem Pendências
rep(',["pendencias","Pendências"]];', '];')
rep('.bnav{display:grid;grid-template-columns:repeat(5,1fr);', '.bnav{display:grid;grid-template-columns:repeat(4,1fr);')
# Início: sem "Para a equipe conferir"; próximas datas na largura toda
i1 = h.index('    <section class="sec"><div class="sec-head"><h2>Para a equipe conferir</h2>')
i2 = h.index('    </section>\n  </div>\n  <section class="sec"><div class="sec-head"><h2>O que mudou</h2>')
h = h[:i1] + h[i2 + len('    </section>\n'):]
rep('  <div class="two">\n    <section class="sec"><div class="sec-head"><h2>Próximas datas</h2>', '  <div>\n    <section class="sec"><div class="sec-head"><h2>Próximas datas</h2>')
rep('<div class="ui-help">O que precisa de atenção agora e um atalho para responder “minha medalha vale onde?”.</div>',
    '<div class="ui-help">Universidades que aceitam medalhas de olimpíadas científicas para entrar na graduação. Sempre confira o edital oficial antes de se inscrever.</div>')
# novidades: só as mudanças das seleções (sem registros internos)
rep('const nov=[...NOV].reverse().slice(0,4);', 'const nov=NOV.filter(n=>!/^Carga inicial|Pend[eê]ncia/i.test(n["O que mudou"]||"")).reverse().slice(0,5);')
rep('const nv=NOV.filter(n=>(n.Instituicao||"").split(/;\\s*/).includes(i.ID));',
    'const nv=NOV.filter(n=>(n.Instituicao||"").split(/;\\s*/).includes(i.ID)&&!/^Carga inicial|Pend[eê]ncia/i.test(n["O que mudou"]||""));')
# relatório: "Falta confirmar" vira "Ainda não publicado", sem pendências da equipe
rep('["s-falta","Falta confirmar",pe.length+naoPub.length]', '["s-falta","Ainda não publicado",naoPub.length]')
rep('<section class="sec" id="s-falta"><div class="sec-head"><h2>Falta confirmar</h2><span class="ui-help">uso da equipe</span></div>',
    '<section class="sec" id="s-falta"><div class="sec-head"><h2>Ainda não publicado</h2><span class="ui-help">a instituição ainda não divulgou</span></div>')
h = re.sub(r'\n    <div class="ui-card list">\$\{pe\.map\(p=>`<div class="row"><div><div style="font-size:13px">\$\{esc\(p\["O que falta"\]\)\}</div>.*?\|\|vazio\("Nenhuma pendência da equipe"\)\}</div></section>',
           '${naoPub.length?"":`<div class="ui-card">${vazio("Nada pendente","As informações principais já foram publicadas.")}</div>`}</section>', h, count=1, flags=re.S)
rep('<span class="ui-label">Ainda não publicado pela instituição (ou não conferido)</span>', '<span class="ui-label">Ainda não divulgado (ou ainda não conferido pela equipe do CTO)</span>')
# sem a nota interna "Conferido pela equipe"
rep('      ${i["Conferido pela equipe"]?`<div class="ui-help">${esc(i["Conferido pela equipe"])}</div>`:""}</div></section>', '      </div></section>')
rep("a planilha ainda diz: '+esc(i.Situacao)+'\"'", "confira o edital\"'")
# sem a página de pendências e radar
i1 = h.index('/* ================= PENDÊNCIAS E RADAR'); i2 = h.index('/* ================= navegação')
h = h[:i1] + 'function vPendencias(){return vInicio()}\n\n' + h[i2:]
rep('  document.querySelectorAll("[data-rv]").forEach(b=>b.onclick=()=>{radVer=b.dataset.rv;render()});\n  document.querySelectorAll("[data-res]").forEach(b=>b.onclick=()=>resolverPendencia(b.dataset.res,b));\n  document.querySelectorAll("[data-rad]").forEach(b=>b.onclick=()=>decidirRadar(+b.dataset.rad,b.dataset.dec,b));\n', '')
rep('  document.querySelectorAll("[data-pv]").forEach(b=>b.onclick=()=>{penVer=b.dataset.pv;render()});\n', '')
# textos
rep('>Onde a medalha do aluno é aceita?</label>', '>Onde a sua medalha é aceita?</label>')
rep('<label class="ui-label" for="q">Olimpíadas do aluno</label>', '<label class="ui-label" for="q">Suas olimpíadas</label>')
rep('Junte as medalhas do aluno e veja', 'Junte as suas medalhas e veja')
rep('<b>Não foi possível ler a planilha.</b>', '<b>Não foi possível carregar as informações.</b>')
rep('$("#status").innerHTML=`<span class="ui-status-dot"></span>Planilha lida em ${esc(LIDO)}`;', '$("#status").innerHTML=`<span class="ui-status-dot"></span>Atualizado em ${esc(LIDO)}`;')
rep('$("#status").title="Os dados vêm ao vivo da planilha “Painel de Vagas Olímpicas”. Clique em Atualizar para ler de novo.";',
    '$("#status").title="Informações dos editais oficiais, conferidas duas vezes por semana pela equipe do CTO.";')
rep('Dados lidos da planilha em ${esc(LIDO)}.', 'Página atualizada em ${esc(LIDO)}.')
rep('title="Ler a planilha de novo">Atualizar</button>', 'title="Carregar de novo">Atualizar</button>')
# rodapé com aviso
rep('<nav class="bnav" aria-label="Seções" id="bnav"></nav>',
    '<footer class="noprint" style="max-width:1120px;margin:0 auto;padding:0 20px 90px;font-size:12px;color:var(--muted);line-height:1.6">Página do Centro de Treinamento Olímpico do Colégio Presbiteriano Mackenzie Brasília. As informações vêm dos editais e páginas oficiais das instituições e são conferidas duas vezes por semana. <b>Antes de se inscrever, confira sempre o edital oficial</b>: datas e regras podem mudar. Notícias de fontes não oficiais aparecem marcadas como tal.</footer>\n<nav class="bnav" aria-label="Seções" id="bnav"></nav>')
for proibido in ['Pendencias"', 'data-res=', 'data-rad=', 'Marcar resolvida', 'gateSenha', 'senha de gravação', 'Registro do painel']:
    if proibido in h:
        sys.exit("sobrou conteúdo interno: " + proibido)
(raiz / "alunos").mkdir(exist_ok=True)
(raiz / "alunos" / "index.html").write_text(h, encoding="utf-8")
print("alunos/index.html gerado:", len(h), "caracteres")
