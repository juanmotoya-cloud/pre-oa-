const $ = s => document.querySelector(s);
const salvo = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// Abra index.html?demo para ver valores fictícios (apenas para testar o layout).
const demo = new URLSearchParams(location.search).has('demo');
let precos = demo ? PRODUTOS.flatMap((p, i) => MERCADOS.map(m => ({ produto: p.id, mercado: m.id, valor: 5 + i * 2 + (m.id * 7 % 13) / 10, data: '2026-12-31', origem: 'EXEMPLO' }))) : PRECOS;

let lista = salvo('lista', {}), favoritos = salvo('favoritos', []);
let zona = salvo('zona', ''), ordem = 'preco';

const dinheiro = v => v == null ? 'R$ —' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const limpar = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const seguro = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const mercados = () => MERCADOS.filter(m => !zona || m.bairro === zona);
const preco = (produto, mercado) => precos.find(p => p.produto === produto && p.mercado === mercado);
const menor = produto => { const v = mercados().map(m => preco(produto, m.id)?.valor).filter(x => x != null); return v.length ? Math.min(...v) : null; };

const nomeMarca = p => [p.marca || 'Marca não identificada', p.tamanho].filter(Boolean).join(' · ');
// oferta mais barata do produto no bairro escolhido
const melhorOferta = id => precos.filter(p => p.produto === id && mercados().some(m => m.id === p.mercado)).sort((a, b) => a.valor - b.valor)[0];

const CATEGORIAS = [
  { id: 'cesta', nome: 'Cesta básica', icone: 'shopping-basket', tem: p => p.cesta || /^(arroz|feijao carioca|farinha|leite|acucar|oleo|cafe)\b/.test(limpar(p.nome)) },
  { id: 'rapida', nome: 'Comida rápida', icone: 'utensils-crossed', tem: p => /instant|miojo|hamburg|pizza|lasanha|salsicha|nugget|empanado|salgadinho|biscoito|sanduiche/.test(limpar(p.nome)) },
  { id: 'frutas', nome: 'Frutas', icone: 'apple', tem: p => p.cat === 'frutas' || /^(abacaxi|banana|maca|laranja|mamao|melancia|melao|manga|uva|limao)\b/.test(limpar(p.nome)) },
  { id: 'verduras', nome: 'Verduras', icone: 'soup', tem: p => ['legumes-verduras', 'raizes-tuberculos'].includes(p.cat) || /^(alface|couve|cheiro|cebola|tomate|cenoura|batata|macaxeira|pimentao|repolho)\b/.test(limpar(p.nome)) }
];
const titulo = (p, o) => [p.nome, o?.marca?.replace(/\bDiversos\b/g, '').trim()].filter(Boolean).join(' ');
const porUnidade = p => p.unidade && p.unidade !== 'un' ? `<small>/${p.unidade}</small>` : '';

function carrossel(c) {
  const itens = PRODUTOS.filter(c.tem).sort((a, b) => (menor(a.id) == null) - (menor(b.id) == null));
  return `<div class="titulo"><h2>${c.nome}</h2><span class="linha">
    <button class="redondo seta" data-rolar="-1" aria-label="Voltar em ${c.nome}">‹</button><button class="redondo seta" data-rolar="1" aria-label="Avançar em ${c.nome}">›</button><a href="#busca/${c.id}">Ver tudo</a></span></div>
    ${itens.length ? `<div class="carrossel">${itens.map(card).join('')}</div>` : '<p>Ainda não há produtos nesta categoria.</p>'}`;
}

const card = p => `<article class="card">
  <div class="linha"><span><a class="ver" href="#produto/${p.id}">${titulo(p, melhorOferta(p.id))}</a><small class="marca-produto">${melhorOferta(p.id)?.tamanho || ''}</small></span><button class="redondo" data-fav="${p.id}" aria-label="Favoritar ${p.nome}" aria-pressed="${favoritos.includes(p.id)}">${favoritos.includes(p.id) ? '♥' : '♡'}</button></div>
  <div class="linha"><span class="preco">${dinheiro(menor(p.id))}${porUnidade(p)}</span><button class="redondo mais" data-add="${p.id}" aria-label="Adicionar ${p.nome} à lista">+</button></div>
</article>`;

const loja = (m, extra = '', melhor = false) => `<a class="loja ${melhor ? 'melhor' : ''}" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${m.nome}, ${m.end}, Manaus`)}">
  ${m.logo ? `<img src="${m.logo}" alt="">` : `<span class="sigla">${m.nome.replace('Supermercado ', '')[0]}</span>`}
  <div><b>${m.nome}</b><small>${m.bairro} · ${m.end}</small></div>${extra}</a>`;

function comparacao(id) {
  const linhas = mercados().map(m => ({ m, p: preco(id, m.id) }));
  linhas.sort((a, b) => ordem === 'bairro' ? a.m.bairro.localeCompare(b.m.bairro)
    : ordem === 'data' ? (b.p?.data || '').localeCompare(a.p?.data || '')
    : (a.p?.valor ?? Infinity) - (b.p?.valor ?? Infinity));
  const min = menor(id);
  const visiveis = linhas.filter(l => l.p).slice(0, 30);
  const filtros = [['preco', 'Menor preço'], ['bairro', 'Por bairro'], ['data', 'Mais recente']]
    .map(([v, t]) => `<button class="botao ${ordem === v ? 'ativo' : ''}" data-ordem="${v}">${t}</button>`).join('');
  return `<div class="filtros">${filtros}</div><div class="lojas">${visiveis.map(({ m, p }) => loja(m,
    `<span><span class="preco">${dinheiro(p?.valor)}</span><small>${p ? nomeMarca(p) : ''}</small><small>${p?.pacote ? `Embalagem: ${dinheiro(p.pacote)}` : ''}</small><small>${p ? `${p.origem}, ${p.data.split('-').reverse().join('/')}` : 'Sem preço ainda'}</small></span>`,
    p && p.valor === min)).join('') || '<p>Sem preços recentes para este produto neste bairro.</p>'}</div>`;
}

// Esqueletos no formato de cada página, exibidos enquanto os dados chegam.
let carregando = !demo;
const osso = (classe, n = 1) => `<div class="osso ${classe}"></div>`.repeat(n);
const cardsOsso = (classe = 'grade', n = 6) => `<div class="${classe}">${`<div class="card">${osso('texto')}${osso('texto curto')}${osso('botao-osso')}</div>`.repeat(n)}</div>`;
const lojasOsso = n => `<div class="lojas">${`<div class="loja">${osso('logo-osso')}<div>${osso('texto')}${osso('texto curto')}</div></div>`.repeat(n)}</div>`;
const ESQUELETOS = {
  inicio: () => osso('titulo-osso') + osso('bloco') + `<div class="categorias">${osso('bola', 4)}</div>` + (osso('titulo-osso') + cardsOsso('carrossel')).repeat(2),
  busca: () => osso('titulo-osso') + cardsOsso(),
  produto: () => osso('titulo-osso') + osso('botao-osso') + lojasOsso(4) + osso('bloco'),
  mercados: () => osso('titulo-osso') + lojasOsso(8),
  lista: () => osso('titulo-osso') + osso('linha-osso', 3) + lojasOsso(3),
  perfil: () => osso('titulo-osso') + cardsOsso('grade', 4),
  codigo: () => osso('titulo-osso') + cardsOsso('grade', 1)
};

const telas = {
  inicio() {
    return `<h1>Início</h1><section class="banner"><b>Compare antes de ir ao mercado</b>Preços da SEFAZ/AM perto de você</section>
      <div class="categorias">${CATEGORIAS.map(c => `<a href="#busca/${c.id}"><span><i class="ic-${c.icone}"></i></span>${c.nome}</a>`).join('')}</div>
      ${CATEGORIAS.map((c, n) => carrossel(c) + (n < CATEGORIAS.length - 1 ? anuncio(n) : '')).join('')}
      <div class="titulo"><h2>Mercados perto de você</h2><a href="#mercados">Ver tudo</a></div><div class="lojas">${mercados().slice(0, 6).map(m => loja(m)).join('')}</div>`;
  },
  busca(cat) {
    const termo = limpar($('#busca').value.trim());
    const achados = PRODUTOS.filter(p => (!cat || CATEGORIAS.find(c => c.id === cat)?.tem(p)) && (limpar(p.nome).includes(termo) || precos.some(x => x.produto === p.id && limpar(x.marca || '').includes(termo))));
    return `<h1>${termo ? `Resultados para “${seguro($('#busca').value)}”` : 'Produtos'}</h1>` +
      (achados.length ? `<div class="grade">${achados.map(card).join('')}</div>` : "<p>Nenhum produto da lista base encontrado.</p>") + (termo ? '<div class="titulo"><h2>No Open Food Facts</h2></div><div id="off">' + cardsOsso('grade', 4) + '</div>' : '');
  },
  produto(id) {
    const p = PRODUTOS.find(x => x.id === id);
    if (!p) return telas.busca();
    return `<a class="botao" href="#busca">← Voltar</a><h1>${titulo(p, melhorOferta(id))}</h1>
      <p><button class="botao ativo" data-add="${id}">Adicionar à lista</button></p>${comparacao(id)}
      <div class="titulo"><h2>Histórico de preço</h2></div><div class="foto grande">Ainda não há histórico para este produto.</div>`;
  },
  codigo: () => `<a class="botao" href="#busca">← Voltar</a><div id="off">${ESQUELETOS.codigo()}</div>`,
  mercados: () => `<h1>Mercados</h1><div class="lojas">${mercados().map(m => loja(m)).join('')}</div>`,
  lista() {
    const itens = PRODUTOS.filter(p => lista[p.id]);
    if (!itens.length) return '<h1>Minha lista</h1><p>Sua lista está vazia. <a href="#busca">Buscar produtos</a></p>';
    const totais = mercados().map(m => ({ m, v: itens.map(p => preco(p.id, m.id)?.valor) }))
      .filter(t => t.v.every(v => v != null))
      .map(t => ({ m: t.m, total: t.v.reduce((s, v, i) => s + v * lista[itens[i].id], 0) }))
      .sort((a, b) => a.total - b.total);
    return `<h1>Minha lista</h1>${itens.map(p => `<div class="linha card" style="flex-direction:row;margin-bottom:8px"><a href="#produto/${p.id}"><b>${p.nome}</b></a><span class="linha">
        <button class="redondo" data-menos="${p.id}" aria-label="Diminuir ${p.nome}">−</button>${lista[p.id]}<button class="redondo" data-add="${p.id}" aria-label="Aumentar ${p.nome}">+</button></span></div>`).join('')}
      <div class="titulo"><h2>Onde a lista sai mais barata</h2></div>
      ${totais.length ? `<div class="lojas">${totais.slice(0, 5).map((t, i) => loja(t.m, `<span class="preco">${dinheiro(t.total)}</span>`, !i)).join('')}</div>` : '<p>Ainda não há preços de todos os itens em um mesmo mercado.</p>'}`;
  },
  perfil() {
    const favs = PRODUTOS.filter(p => favoritos.includes(p.id));
    return `<h1>Favoritos</h1>${favs.length ? `<div class="grade">${favs.map(card).join('')}</div>` : '<p>Toque no coração de um produto para salvá-lo aqui.</p>'}`;
  }
};

function desenhar() {
  const [rota, param] = location.hash.slice(1).split('/');
  const nome = telas[rota] ? rota : 'inicio';
  $('#tela').innerHTML = (demo ? '<p class="etiqueta">Modo demonstração: valores fictícios</p>' : '') + (carregando && nome !== 'codigo' ? ESQUELETOS[nome]() : telas[nome](param));
  $('#tela').setAttribute('aria-busy', carregando);
  document.querySelectorAll('.menu a').forEach(a => a.classList.toggle('ativo', a.hash === '#' + nome));
  carregarOFF(nome, param);
  $('#qtd').textContent = Object.values(lista).reduce((s, n) => s + n, 0) || '';
}

function avisar(texto) {
  $('#aviso').textContent = texto;
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => $('#aviso').textContent = '', 2500);
}

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.rolar) {
    const faixa = b.closest('.titulo').nextElementSibling;
    return faixa.scrollBy({ left: b.dataset.rolar * faixa.clientWidth * 0.8, behavior: 'smooth' });
  }
  const { add, menos, fav, ordem: o, aviso } = b.dataset;
  if (aviso) return avisar(aviso);
  if (add) { lista[add] = (lista[add] || 0) + 1; avisar('Adicionado à lista'); }
  if (menos && --lista[menos] <= 0) delete lista[menos];
  if (fav) favoritos = favoritos.includes(fav) ? favoritos.filter(x => x !== fav) : [...favoritos, fav];
  if (o) ordem = o;
  guardar('lista', lista); guardar('favoritos', favoritos); desenhar();
});

$('#zona').onchange = e => { zona = e.target.value; guardar('zona', zona); desenhar(); };
$('#form-busca').onsubmit = e => { e.preventDefault(); const t = $('#busca').value.trim();
  if (/^\d{8,14}$/.test(t)) return location.hash = 'codigo/' + t;
  location.hash === '#busca' ? desenhar() : location.hash = 'busca'; };
$('#foto-codigo').onchange = async e => {
  const arquivo = e.target.files[0]; e.target.value = '';
  if (!arquivo) return;
  try {
    const [c] = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] }).detect(await createImageBitmap(arquivo));
    if (c) return location.hash = 'codigo/' + c.rawValue;
    avisar('Código não identificado. Digite os números na busca.');
  } catch { avisar('Este navegador não lê o código. Digite os números na busca.'); }
};
addEventListener('hashchange', () => { desenhar(); scrollTo(0, 0); });

function listarBairros() {
  const bairros = [...new Set(MERCADOS.map(m => m.bairro))].sort((x, y) => x.localeCompare(y));
  if (!bairros.includes(zona)) zona = '';
  $('#zona').innerHTML = '<option value="">Toda Manaus</option>' + bairros.map(b => `<option>${b}</option>`).join('');
  $('#zona').value = zona;
}
listarBairros();
desenhar();

if (!demo) carregarDados().then(d => {
  carregando = false;
  if (!d.produtos.length) { desenhar(); return avisar('Nenhum preço publicado ainda.'); }
  PRODUTOS.splice(0, PRODUTOS.length, ...d.produtos);
  MERCADOS.splice(0, MERCADOS.length, ...d.mercados);
  precos = d.precos;
  zona = salvo('zona', '');
  for (const id in lista) if (!PRODUTOS.some(p => p.id === id)) delete lista[id];
  listarBairros();
  desenhar();
}).catch(erro => { carregando = false; desenhar(); console.error(erro); avisar('Não foi possível carregar os preços.'); });
