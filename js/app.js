const $ = s => document.querySelector(s);
const salvo = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// Abra index.html?demo para ver valores fictícios (apenas para testar o layout).
const demo = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('demo');
let precos = demo ? PRODUTOS.flatMap((p, i) => MERCADOS.map(m => ({ produto: p.id, mercado: m.id, valor: 5 + i * 2 + (m.id * 7 % 13) / 10, data: '2026-12-31', origem: 'EXEMPLO' }))) : PRECOS;

let lista = salvo('lista', {}), favoritos = salvo('favoritos', []);
let zona = salvo('zona', ''), ordem = 'paga';

const dinheiro = v => v == null ? 'R$ —' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const limpar = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const seguro = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// Escolher um bairro compara a zona inteira, com o bairro primeiro.
const daRegiao = lista => { const z = ZONAS[zona] || (zona.startsWith('Zona ') ? zona : '');
  return lista.filter(m => !zona || (z ? m.zona === z : m.bairro === zona)).sort((a, b) => (b.bairro === zona) - (a.bairro === zona)); };
const mercados = () => daRegiao(MERCADOS);
// Índice produto -> mercado -> preço, refeito só quando chegam dados novos (evita travar a tela).
let indexado, porProduto, menores;
const indicePrecos = () => { if (indexado !== precos) { porProduto = new Map(); menores = new Map(); indexado = precos;
  for (const p of precos) { let m = porProduto.get(p.produto); if (!m) porProduto.set(p.produto, m = new Map()); if (!m.has(p.mercado)) m.set(p.mercado, p); } }
  return porProduto; };
const precosDe = id => [...(indicePrecos().get(id)?.values() || [])];
const preco = (produto, mercado) => indicePrecos().get(produto)?.get(mercado);
const pago = o => o.pacote || o.valor;
const medida = { kg: 'quilo', l: 'litro' };
const tamanhoDe = (o, p) => p.unidade === 'un' ? '1 unidade' : o.tamanho ? `embalagem de ${o.tamanho}` : 'tamanho não informado';
const rendimento = (o, p) => medida[p.unidade || 'kg'] ? `1 ${medida[p.unidade || 'kg']} sai por ${dinheiro(o.valor)}` : '';
const menor = produto => { indicePrecos(); const chave = zona + '|' + produto;
  if (!menores.has(chave)) { const v = mercados().map(m => preco(produto, m.id)).filter(Boolean).map(pago).filter(x => x != null); menores.set(chave, v.length ? Math.min(...v) : null); }
  return menores.get(chave); };

const nomeMarca = p => [p.marca || 'Marca não identificada', p.tamanho].filter(Boolean).join(' · ');
// oferta mais barata do produto no bairro escolhido
const melhorOferta = id => precosDe(id).filter(p => mercados().some(m => m.id === p.mercado)).sort((a, b) => pago(a) - pago(b))[0];

// "Sem preço" vale para o bairro ou zona escolhida. Na cesta básica esses produtos não aparecem.
const visivel = (p, c) => c?.id !== 'cesta' || menor(p.id) != null;
const comPrecoPrimeiro = (a, b) => (menor(a.id) == null) - (menor(b.id) == null);

const CATEGORIAS = [
  { id: 'cesta', nome: 'Cesta básica', icone: 'shopping-basket', tem: p => p.cesta || /^(arroz|feijao carioca|farinha|leite|acucar|oleo|cafe)\b/.test(limpar(p.nome)) },
  { id: 'rapida', nome: 'Comida rápida', icone: 'utensils-crossed', tem: p => /instant|miojo|hamburg|pizza|lasanha|salsicha|nugget|empanado|salgadinho|biscoito|sanduiche/.test(limpar(p.nome)) },
  { id: 'frutas', nome: 'Frutas', icone: 'apple', tem: p => p.cat === 'frutas' || /^(abacaxi|banana|maca|laranja|mamao|melancia|melao|manga|uva|limao)\b/.test(limpar(p.nome)) },
  { id: 'verduras', nome: 'Verduras', icone: 'soup', tem: p => ['legumes-verduras', 'raizes-tuberculos'].includes(p.cat) || /^(alface|couve|cheiro|cebola|tomate|cenoura|batata|macaxeira|pimentao|repolho)\b/.test(limpar(p.nome)) }
];
const titulo = p => p.nome;
const porUnidade = p => p.unidade && p.unidade !== 'un' ? `<small>/${p.unidade}</small>` : '';
const nomeLoja = id => MERCADOS.find(m => m.id === id)?.nome || '';

const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONES = {
  coracao: svg('<path d="M19 14c1.5-1.5 3-3.2 3-5.5a5.5 5.5 0 0 0-10-3.2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>'),
  mais: svg('<path d="M12 5v14M5 12h14"/>'),
  menos: svg('<path d="M5 12h14"/>'),
  lixo: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  voltar: svg('<path d="m15 18-6-6 6-6"/>'),
  avancar: svg('<path d="m9 18 6-6-6-6"/>'),
  local: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>')
};

// Usa a foto do produto quando ela existe; senão, o ícone da categoria.
function foto(p, o = melhorOferta(p.id)) {
  const icone = `<i class="ic-${CATEGORIAS.find(c => c.tem(p))?.icone || 'shopping-basket'}"></i>`;
  const url = String(imagemDe(p, o) || p.imagem || '');
  return `<div class="foto" aria-hidden="true">${/^(https:\/\/|img\/)/.test(url) ? `<img src="${seguro(url)}" alt="" loading="lazy">` : icone}</div>`;
}

const favorito = p => { const sim = favoritos.includes(p.id);
  return `<button class="fav" data-fav="${p.id}" aria-label="Favoritar ${p.nome}" aria-pressed="${sim}">${ICONES.coracao}</button>`; };

// Botão "Adicionar" que vira contador depois que o item entra na lista.
const controle = (p, classe = 'adicionar') => lista[p.id]
  ? `<div class="passo"><button data-menos="${p.id}" aria-label="${lista[p.id] === 1 ? 'Remover' : 'Diminuir'} ${p.nome}">${lista[p.id] === 1 ? ICONES.lixo : ICONES.menos}</button><output aria-label="Quantidade">${lista[p.id]}</output><button data-add="${p.id}" aria-label="Aumentar ${p.nome}">${ICONES.mais}</button></div>`
  : `<button class="${classe}" data-add="${p.id}" aria-label="Adicionar ${p.nome} à lista">${ICONES.mais}${classe === 'adicionar' ? 'Adicionar' : 'Adicionar à lista'}</button>`;

const card = p => {
  const o = melhorOferta(p.id);
  return `<article class="card">${foto(p)}${favorito(p)}
  <div><a class="ver" href="#produto/${p.id}">${titulo(p, o)}</a><small class="detalhe">${o ? tamanhoDe(o, p) : ''}</small></div>
  <div class="oferta">${o ? `<span class="preco">${dinheiro(pago(o))}</span><small>no ${nomeLoja(o.mercado)}</small><small>${rendimento(o, p)}</small><small>Visto em ${o.data.split('-').reverse().join('/')}</small>` : '<span class="preco vazio">Sem preço recente</span>'}</div>
  ${controle(p)}
</article>`;
};

function carrossel(c) {
  const itens = PRODUTOS.filter(p => c.tem(p) && visivel(p, c)).sort(comPrecoPrimeiro);
  if (!itens.length) return '';
  return `<div class="titulo"><h2>${c.nome}</h2><span>
    <a href="#busca/${c.id}">Ver tudo</a><button class="seta" data-rolar="-1" aria-label="Voltar em ${c.nome}">${ICONES.voltar}</button><button class="seta" data-rolar="1" aria-label="Avançar em ${c.nome}">${ICONES.avancar}</button></span></div>
    <div class="carrossel" data-cat="${c.id}">${itens.map(card).join('')}</div>`;
}

const loja = (m, extra = '', melhor = false) => `<a class="loja ${melhor ? 'melhor' : ''}" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${m.nome}, ${m.end}, Manaus`)}">
  ${m.logo ? `<img src="${m.logo}" alt="">` : `<span class="sigla" aria-hidden="true">${m.nome.replace('Supermercado ', '')[0]}</span>`}
  <span class="info"><b>${m.nome}</b><small>${m.bairro} · ${m.end}</small><small class="mapa">${ICONES.local}Como chegar</small></span>${extra}</a>`;

const vazio = (titulo, texto, acao = '<a class="botao principal" href="#busca">Buscar produtos</a>') =>
  `<div class="vazio-tela"><b>${titulo}</b><p>${texto}</p>${acao}</div>`;
const voltar = () => `<a class="voltar" href="#busca" data-voltar>${ICONES.voltar}Voltar</a>`;

function comparacao(id) {
  const prod = PRODUTOS.find(x => x.id === id), rende = false;
  const linhas = mercados().map(m => { const p = preco(id, m.id); return { m, p: rende && p?.rende ? p.rende : p }; }).filter(l => l.p);
  if (!linhas.length) return vazio('Sem preços recentes', 'Não há preço deste produto nesta região. Escolha “Toda Manaus” no alto da tela.', '');
  const chave = rende ? p => p.valor : pago;
  linhas.sort((a, b) => chave(a.p) - chave(b.p));
  const min = chave(linhas[0].p);
  return `<div class="titulo"><h2>Onde comprar</h2></div>
    <p class="ajuda">Somente ${prod.nome}. Do menor para o maior preço.</p><div class="lojas">${linhas.slice(0, 30).map(({ m, p }) => loja(m,
    `<span class="valor">${chave(p) === min ? `<span class="selo">${rende ? 'Rende mais' : 'Mais barato'}</span><br>` : ''}<small>Você paga</small><span class="preco">${dinheiro(pago(p))}</span>
      <small><b>${tamanhoDe(p, prod)}</b></small><small>${rendimento(p, prod)}</small><small>Visto em ${p.data.split('-').reverse().join('/')} · ${p.origem === 'PreçoAí' ? 'informado pelo PreçoAí' : 'SEFAZ/AM'}</small></span>`,
    chave(p) === min)).join('')}</div>`;
}

// Esqueletos no formato de cada página, exibidos enquanto os dados chegam.
let carregando = !demo, trocando = false;
const osso = (classe, n = 1) => `<div class="osso ${classe}"></div>`.repeat(n);
const cardsOsso = (classe = 'grade', n = 6) => `<div class="${classe}">${`<div class="card">${osso('foto')}${osso('texto')}${osso('texto curto')}${osso('botao-osso')}</div>`.repeat(n)}</div>`;
const lojasOsso = n => `<div class="lojas">${`<div class="loja">${osso('logo-osso')}<div>${osso('texto')}${osso('texto curto')}</div></div>`.repeat(n)}</div>`;
const ESQUELETOS = {
  inicio: () => osso('bloco') + `<div class="categorias">${osso('bola', 4)}</div>` + (osso('titulo-osso') + cardsOsso('carrossel')).repeat(2),
  busca: () => osso('titulo-osso') + cardsOsso(),
  produto: () => osso('bloco') + osso('titulo-osso') + lojasOsso(4),
  mercados: () => osso('titulo-osso') + lojasOsso(8),
  lista: () => osso('titulo-osso') + osso('linha-osso', 3) + lojasOsso(3),
  perfil: () => osso('titulo-osso') + cardsOsso('grade', 4),
  codigo: () => osso('titulo-osso') + cardsOsso('grade', 1)
};

const telas = {
  inicio() {
    return apoioInicio() + `<section class="banner"><h1>Compare antes de ir ao mercado</h1><p>Preços da SEFAZ/AM e do PreçoAí ${zona ? `na ${seguro(ZONAS[zona] || zona)}` : 'em toda Manaus'}</p></section>
      <nav class="categorias" aria-label="Categorias">${CATEGORIAS.map(c => `<a href="#busca/${c.id}"><span><i class="ic-${c.icone}"></i></span>${c.nome}</a>`).join('')}</nav>
      ${CATEGORIAS.map(carrossel).filter(Boolean).map((html, n, todos) => html + (n < todos.length - 1 ? anuncio(n) : '')).join('')}
      <div class="titulo"><h2>Mercados perto de você</h2><a href="#mercados">Ver todos</a></div><div class="lojas">${mercados().slice(0, 6).map(m => loja(m)).join('')}</div>`;
  },
  busca(cat) {
    const termo = limpar($('#campo-busca').value.trim());
    const categoria = CATEGORIAS.find(c => c.id === cat);
    const achados = PRODUTOS.filter(p => (!categoria || categoria.tem(p) && visivel(p, categoria)) && (() => { const texto = limpar([p.nome, ...precosDe(p.id).map(x => x.marca || '')].join(' '));
      return termo.split(/\s+/).every(t => texto.includes(t.length > 3 ? t.replace(/s$/, '') : t)); })()).sort(comPrecoPrimeiro);
    const chips = [{ id: '', nome: 'Todos' }, ...CATEGORIAS].map(c => { const sim = (categoria?.id || '') === c.id;
      return `<a class="botao ${sim ? 'principal' : ''}" ${sim ? 'aria-current="page"' : ''} href="#busca${c.id ? '/' + c.id : ''}">${c.nome}</a>`; }).join('');
    return `<h1>${termo ? `Resultados para “${seguro($('#campo-busca').value)}”` : categoria?.nome || 'Produtos'}</h1>
      <nav class="carrossel chips" data-cat="chips" aria-label="Filtrar por categoria">${chips}</nav>
      <p class="sub" role="status">${achados.length} ${achados.length === 1 ? 'produto' : 'produtos'}</p>` +
      (achados.length ? `<div class="grade">${achados.map(card).join('')}</div>` : vazio('Nenhum produto encontrado', 'Tente outro nome ou veja todos os produtos.', '<a class="botao principal" href="#busca" data-limpar>Ver todos</a>'));
  },
  produto(id) {
    const p = PRODUTOS.find(x => x.id === id);
    if (!p) return telas.busca();
    const o = melhorOferta(id);
    return `${voltar()}<section class="resumo">${foto(p)}<div><h1>${titulo(p, o)}</h1>
        ${o ? `<span class="detalhe">Você paga a partir de</span><span class="preco">${dinheiro(pago(o))}</span><span class="detalhe">${tamanhoDe(o, p)}</span><span class="detalhe">no ${nomeLoja(o.mercado)}</span>` : ''}</div>
      <div class="acoes">${o ? botaoOuvir(`${p.nome}. O menor preço é ${dinheiro(pago(o))}, no ${nomeLoja(o.mercado)}, ${tamanhoDe(o, p)}.`) : ''}${controle(p, 'botao principal')}${favorito(p)}</div></section>${comparacao(id)}`;
  },
  codigo: c => { const p = PRODUTOS.find(x => x.ean && x.ean === c); return p ? telas.produto(p.id) : `<div class="vazio-tela"><p>Ainda não temos o preço deste código. Procure pelo nome.</p></div>${voltar()}<div id="off">${ESQUELETOS.codigo()}</div>`; },
  mercados: () => { const todos = daRegiao(CATALOGO);
    const bairros = [...new Set(todos.map(m => m.bairro))].sort((x, y) => (y === zona) - (x === zona) || x.localeCompare(y));
    return `<h1>Mercados</h1><p class="sub">${todos.length} ${zona ? `na ${seguro(ZONAS[zona] || zona)}` : 'em Manaus'}, separados por bairro</p>` +
      bairros.map(b => { const lojas = todos.filter(m => m.bairro === b);
        return `<div class="titulo"><h2>${b}${b === zona ? ' <span class="selo">Seu bairro</span>' : ''}</h2><span>${lojas.length} ${lojas.length === 1 ? 'mercado' : 'mercados'}</span></div><div class="lojas">${lojas.map(m => loja(m)).join('')}</div>`; }).join(''); },
  ...PAGINAS,
  lista() {
    const itens = PRODUTOS.filter(p => lista[p.id]);
    if (!itens.length) return '<h1>Minha lista</h1>' + vazio('Sua lista está vazia', 'Adicione produtos para descobrir em qual mercado a compra sai mais barata.');
    const porMercado = mercados().map(m => {
      let total = 0, tem = 0;
      for (const p of itens) { const o = preco(p.id, m.id); if (o) { total += pago(o) * lista[p.id]; tem++; } }
      return { m, total, tem };
    });
    const completos = porMercado.filter(t => t.tem === itens.length).sort((a, b) => a.total - b.total);
    const parciais = porMercado.filter(t => t.tem).sort((a, b) => b.tem - a.tem || a.total - b.total);
    const somados = m => `<details class="somados"><summary>Ver o que foi somado</summary>${itens.map(p => { const o = preco(p.id, m.id); return `<p>${lista[p.id]}x ${p.nome}: ${o ? `${dinheiro(pago(o))} cada, ${tamanhoDe(o, p)}` : 'sem preço'}</p>`; }).join('')}</details>`;
    let resultado;
    if (completos.length) {
      const economia = completos.at(-1).total - completos[0].total;
      resultado = `${botaoOuvir(`Sua compra mais barata é ${dinheiro(completos[0].total)}, no ${completos[0].m.nome}.`)}<p class="sub">As embalagens podem ter tamanhos diferentes. Confira abaixo.</p><div class="destaque">Sua compra mais barata<strong>${dinheiro(completos[0].total)}</strong>${economia > 0.005 ? `no ${completos[0].m.nome}. Você pode economizar até ${dinheiro(economia)}` : `no ${completos[0].m.nome}`}</div>
        <div class="lojas">${completos.slice(0, 5).map((t, i) => loja(t.m, `<span class="valor">${i ? '' : '<span class="selo">Mais barato</span><br>'}<span class="preco">${dinheiro(t.total)}</span></span>`, !i) + somados(t.m)).join('')}</div>`;
    } else if (parciais.length) {
      resultado = `<p class="sub">Nenhum mercado tem preço de todos os itens. Estes são os que têm mais (totais parciais).</p>
        <div class="lojas">${parciais.slice(0, 5).map(t => loja(t.m, `<span class="valor"><span class="preco">${dinheiro(t.total)}</span><small>${t.tem} de ${itens.length} itens</small></span>`) + somados(t.m)).join('')}</div>`;
    } else resultado = '<p class="sub">Ainda não há preços para os itens da lista neste bairro.</p>';
    return `<h1>Minha lista</h1><div class="colunas"><section><ul class="itens">${itens.map(p => `<li><a href="#produto/${p.id}">${p.nome}</a>${controle(p)}</li>`).join('')}</ul>
        <button class="link" data-enviar>Compartilhar lista</button> <button class="link" data-limpar-lista>Limpar lista</button></section>
      <section><div class="titulo"><h2>Onde sai mais barato</h2></div>${resultado}</section></div>`;
  },
  perfil() {
    const favs = PRODUTOS.filter(p => favoritos.includes(p.id));
    return `<h1>Favoritos</h1>${favs.length ? `<div class="grade">${favs.map(card).join('')}</div>` : vazio('Nenhum favorito ainda', 'Toque no coração de um produto para salvá-lo aqui.')}`;
  }
};

let rotaAtual = '', navegou = false;
function desenhar() {
  const [rota, param] = location.hash.slice(1).split('/');
  const nome = telas[rota] ? rota : 'inicio';
  const fixa = nome in PAGINAS || nome === 'mercados';
  // Ao redesenhar a mesma página, mantém a posição dos carrosséis e o foco do teclado.
  const mesma = rotaAtual === location.hash;
  const rolagem = mesma ? [...document.querySelectorAll('.carrossel')].map(c => [c.dataset.cat, c.scrollLeft]) : [];
  const ativo = mesma && $('#tela').contains(document.activeElement) ? document.activeElement : null;
  const attr = ativo && ['add', 'menos', 'fav', 'ordem'].find(k => k in ativo.dataset);
  const seletor = attr && `[data-${attr}="${CSS.escape(ativo.dataset[attr])}"]`;
  const indice = attr ? [...document.querySelectorAll('#tela ' + seletor)].indexOf(ativo) : -1;
  rotaAtual = location.hash;

  $('#tela').innerHTML = (demo ? '<p class="etiqueta">Modo demonstração: valores fictícios</p>' : '') + (trocando || carregando && !fixa ? ESQUELETOS[nome]() : telas[nome](param));
  $('#tela').setAttribute('aria-busy', carregando || trocando);
  for (const [cat, x] of rolagem) { const c = $(`.carrossel[data-cat="${cat}"]`); if (c) c.scrollLeft = x; }
  if (attr) {
    const achados = document.querySelectorAll('#tela ' + seletor);
    // se o botão sumiu (Adicionar virou contador ou o contrário), foca o controle que ficou no lugar
    const outro = { add: 'menos', menos: 'add' }[attr];
    (achados[indice] || achados[0] || (outro && $(`#tela [data-${outro}="${CSS.escape(ativo.dataset[attr])}"]`)))?.focus({ preventScroll: true });
  }
  document.querySelectorAll('.menu a').forEach(a => {
    const sim = a.hash === '#' + nome;
    a.classList.toggle('ativo', sim);
    sim ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  carregarOFF(nome, param);
  $('#qtd').textContent = Object.values(lista).reduce((s, n) => s + n, 0) || '';
}

function avisar(texto, link = false) {
  $('#aviso').innerHTML = `<span>${seguro(texto)}</span>${link ? '<a href="#lista">Ver lista</a>' : ''}`;
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => $('#aviso').textContent = '', 5000);
}

// se o link da foto falhar, a área fica com o ícone da cesta em vez de imagem quebrada
document.addEventListener('error', e => { if (e.target.matches?.('.foto img')) e.target.outerHTML = '<i class="ic-shopping-basket"></i>'; }, true);

document.addEventListener('click', e => {
  if (e.target.closest('[data-voltar]') && navegou) { e.preventDefault(); return history.back(); }
  if (e.target.closest('[data-limpar]')) { $('#campo-busca').value = ''; if (location.hash === '#busca') desenhar(); return; }
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.rolar) {
    const faixa = b.closest('.titulo').nextElementSibling;
    return faixa.scrollBy({ left: b.dataset.rolar * faixa.clientWidth * 0.8, behavior: 'smooth' });
  }
  if ('enviar' in b.dataset) {
    const texto = 'Minha lista no PreçoAí:\n' + PRODUTOS.filter(p => lista[p.id]).map(p => `${lista[p.id]}x ${p.nome}`).join('\n');
    return navigator.share ? navigator.share({ text: texto }).catch(() => {}) : open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  }
  const { add, menos, fav, ordem: o } = b.dataset;
  if ('limparLista' in b.dataset) { if (!confirm('Remover todos os itens da lista?')) return; lista = {}; }
  if (add) { if (!lista[add]) avisar('Adicionado à lista', !location.hash.startsWith('#lista')); lista[add] = (lista[add] || 0) + 1; }
  if (menos && --lista[menos] <= 0) { delete lista[menos]; avisar('Removido da lista'); }
  if (fav) favoritos = favoritos.includes(fav) ? favoritos.filter(x => x !== fav) : [...favoritos, fav];
  if (o) ordem = o;
  guardar('lista', lista); guardar('favoritos', favoritos); desenhar();
});

$('#zona').onchange = e => { zona = e.target.value; guardar('zona', zona); trocando = true; desenhar();
  clearTimeout(window.troca); window.troca = setTimeout(() => { trocando = false; desenhar(); }, 450); };
$('#form-busca').onsubmit = e => { e.preventDefault(); const t = $('#campo-busca').value.trim();
  if (/^\d{8,14}$/.test(t)) return location.hash = 'codigo/' + t;
  $('#campo-busca').blur(); location.hash === '#busca' ? desenhar() : location.hash = 'busca'; };
$('#foto-codigo').onchange = async e => {
  const arquivo = e.target.files[0]; e.target.value = '';
  if (!arquivo) return;
  try {
    const [c] = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] }).detect(await createImageBitmap(arquivo));
    if (c) return location.hash = 'codigo/' + c.rawValue;
    avisar('Código não identificado. Digite os números na busca.');
  } catch { avisar('Este navegador não lê o código. Digite os números na busca.'); }
};
addEventListener('hashchange', () => { navegou = true; desenhar(); scrollTo(0, 0); });

function listarBairros() {
  const zonas = [...new Set(CATALOGO.map(m => m.zona))];
  const opcao = (v, t = v) => `<option value="${v}">${t}</option>`;
  $('#zona').innerHTML = opcao('', 'Toda Manaus') + zonas.map(z => `<optgroup label="${z}">${opcao(z, z + ' inteira')}${[...new Set(CATALOGO.filter(m => m.zona === z).map(m => m.bairro))].sort((a, b) => a.localeCompare(b)).map(b => opcao(b)).join('')}</optgroup>`).join('');
  $('#zona').value = zona;
  if ($('#zona').value !== zona) { zona = ''; $('#zona').value = ''; }
}
listarBairros();
desenhar();

function aplicar(d) {
  carregando = false;
  PRODUTOS.splice(0, PRODUTOS.length, ...d.produtos);
  MERCADOS.splice(0, MERCADOS.length, ...d.mercados);
  precos = d.precos;
  zona = salvo('zona', '');
  listarBairros();
  desenhar();
}
if (!demo) {
  const guardados = dadosSalvos(); // mostra a última consulta na hora e atualiza por trás
  if (guardados) aplicar(guardados);
  carregarDados().then(d => {
    if (!d.produtos.length) { carregando = false; desenhar(); return avisar('Nenhum preço publicado ainda.'); }
    for (const id in lista) if (!d.produtos.some(p => p.id === id)) delete lista[id];
    aplicar(d);
  }).catch(erro => { carregando = false; desenhar(); console.error(erro); avisar('Sem conexão com os preços. Recarregue a página para tentar de novo.'); });
}

if (!('BarcodeDetector' in window)) $('.leitor').hidden = true;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
