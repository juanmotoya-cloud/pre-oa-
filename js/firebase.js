// A configuração web do Firebase é pública por natureza. A proteção dos dados
// está em firestore.rules, no App Check e na restrição da chave (veja SEGURANCA.md).
const firebaseConfig = {
  apiKey: 'AIzaSyA7rNyyggeuJTuC42Z5JrWwdjdf8HBI3TQ',
  authDomain: 'precoai-sistema.firebaseapp.com',
  projectId: 'precoai-sistema',
  storageBucket: 'precoai-sistema.firebasestorage.app',
  messagingSenderId: '1098823322463',
  appId: '1:1098823322463:web:efb8b91a68aa89d7bd44ea',
  measurementId: 'G-BHVGNDSMK9'
};
const CHAVE_APP_CHECK = ''; // cole aqui a chave de site do reCAPTCHA Enterprise
const COLECAO = 'resumo'; // um documento por produto, gravado pelo sincronizar-firestore.js

const CACHE = 'precoai:front:v12';
const seguroTexto = t => String(t ?? '').replace(/[<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Junta os preços digitados em admin.html com os da SEFAZ.
function juntar(docs, manuais) {
  const igual = (a, b) => semAcento(a).trim() === semAcento(b).trim();
  for (const x of manuais) {
    let doc = docs.find(d => d.id === x.produtoId);
    if (!doc) docs.push(doc = { id: x.produtoId, d: { nome: x.nome, unidadeComparacao: x.unidade, ofertas: [] } });
    // usa o mesmo código do mercado da SEFAZ, para ele não aparecer duas vezes
    const achado = docs.flatMap(d => d.d.ofertas || []).find(o => !o.manual && igual(fantasia(o.mercado), x.mercado) && igual(o.bairro, x.bairro));
    const est = achado?.estabelecimentoId || `manual-${x.mercado}-${x.endereco}`;
    const data = x.dataConsulta?.toDate ? x.dataConsulta.toDate() : new Date(x.dataConsulta);
    const quando = o => o.dataConsulta?.toDate ? o.dataConsulta.toDate() : new Date(o.dataConsulta);
    // o preço mais novo substitui o antigo da mesma embalagem
    const ofertas = doc.d.ofertas || [];
    if (ofertas.some(o => o.estabelecimentoId === est && Number(o.quantidade) === x.quantidade && quando(o) > data)) continue;
    doc.d = { ...doc.d, ofertas: [...ofertas.filter(o => !(o.estabelecimentoId === est && Number(o.quantidade) === x.quantidade)),
      { manual: true, estabelecimentoId: est, mercado: x.mercado, bairro: x.bairro, endereco: x.endereco, preco: x.preco, precoReferencia: x.preco / x.quantidade, quantidade: x.quantidade, marca: x.marca, dataConsulta: data }] };
  }
  return docs;
}

// Frutas e verduras: sem marca; só a variedade separa os produtos.
const FRESCO = /^(abacaxi|banana|maca|laranja|mamao|melancia|melao|manga|uva|limao|alface|couve|cheiro|cebola|tomate|cenoura|batata|macaxeira|pimentao|repolho)\b/;
// Descrições que não são o alimento in natura (doces, molhos, adicionais de lanche etc.).
const NAO_FRESCO = /\b(fini|goma|balas?|(?<!batata )doce|chips|palha|frita|passa|polpa|suco|refresco|geleia|molho|extrato|pelado|seco|desidratad\w*|flocos|po|sabor|add|adic\w*|acrescimo|porcao|semente|muda|plastic\w*)\b/;
const LANCHONETE = /mc ?donald|burger|subway|lanchonete|restaurante|pizzaria/;
const VARIEDADES = ['Prata', 'Pacovan', 'Nanica', 'Maçã', 'Comprida', 'Crespa', 'Americana', 'Lisa', 'Roxa', 'Italiano', 'Cereja'];
const variedadeDe = (descricao, nome) => VARIEDADES.find(v => {
  const r = new RegExp(`\\b${semAcento(v).replace('pacovan', 'pacovan?')}\\b`);
  return r.test(semAcento(descricao)) && !r.test(semAcento(nome)) && !semAcento(nome).startsWith(semAcento(v)); }) || '';

function converter(docs) {
  const produtos = [], mercados = new Map(), precos = new Map(), limite = Date.now() - 7 * 86400000;
  for (const { id, d } of docs) {
    const unidade = d.unidadeComparacao || 'kg';
    const chave = encodeURIComponent(id);
    const grupos = new Map(); // um produto para cada marca e tamanho
    const fresco = FRESCO.test(semAcento(d.nome || id)) || ['frutas', 'legumes-verduras', 'raizes-tuberculos'].includes(d.categoriaId);
    for (const o of d.ofertas || []) {
      const valor = Number(unidade === 'un' ? o.preco : o.precoReferencia);
      const quando = o.dataConsulta?.toDate ? o.dataConsulta.toDate() : new Date(o.dataConsulta);
      if (!(valor > 0) || !o.estabelecimentoId || !(quando.getTime() >= limite)) continue;
      const m = seguroTexto(o.estabelecimentoId);
      // "CIDADE NOVA" e "Cidade Nova" viram o mesmo bairro, senão o filtro por zona esconde o mercado
      const bairro = Object.keys(ZONAS).find(b => semAcento(b) === semAcento(o.bairro).trim()) || o.bairro;
      if (!mercados.has(m)) mercados.set(m, { id: m, nome: seguroTexto(fantasia(o.mercado) || 'Mercado'), zona: ZONAS[bairro] || '', bairro: seguroTexto(bairro || 'Sem bairro'), end: seguroTexto(o.endereco), logo: logoDe(fantasia(o.mercado)) });
      if (fresco && (NAO_FRESCO.test(semAcento(o.nomeEncontrado)) || LANCHONETE.test(semAcento(o.mercado)))) continue;
      const det = analisarDescricao(o.nomeEncontrado, d.nome, unidade, o.quantidade);
      const marca = fresco ? variedadeDe(o.nomeEncontrado, d.nome || id) : marcaDe(o, det), tipo = tipoDe(o.nomeEncontrado, d.nome);
      const id2 = [chave, semAcento(`${marca}-${tipo}-${det.tamanho}`).replace(/[^a-z0-9]+/g, '-')].join('~');
      if (!grupos.has(id2)) grupos.set(id2, { marca, tipo, tamanho: det.tamanho });
      const k = id2 + '|' + m;
      const pago = Number(o.preco) > 0 ? Number(o.preco) : valor;
      const nova = { desc: seguroTexto(o.nomeEncontrado), marca: seguroTexto(marca), tamanho: det.tamanho, pacote: pago, produto: id2, mercado: m, valor, data: quando.toLocaleDateString('en-CA', { timeZone: 'America/Manaus' }), origem: o.manual ? 'PreçoAí' : 'SEFAZ/AM' };
      // guarda a embalagem mais barata e, à parte, a que rende mais
      const a = precos.get(k), rende = !a || valor < a.rende.valor ? nova : a.rende;
      precos.set(k, { ...(!a || pago < a.pacote ? nova : a), rende });
    }
    const nomeBase = String(d.nome || id).replace(/\s*\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l)\b/i, '').trim();
    for (const [id2, g] of grupos) produtos.push({ id: id2, unidade: seguroTexto(unidade), cat: seguroTexto(d.categoriaId), cesta: d.cesta === true,
      nome: seguroTexto([nomeBase, g.marca || (fresco ? '' : '(marca não informada)'), g.tipo, g.tamanho].filter(Boolean).join(' ')),
      ean: grupos.size === 1 ? String(d.ean || d.codigoBarras || d.gtin || '') : '', marca: seguroTexto(g.marca), imagem: grupos.size === 1 ? d.imagem || d.imageUrl || d.image_url || '' : '' });
  }
  return { produtos, mercados: [...mercados.values()], precos: [...precos.values()] };
}

// Grafia única de cada marca, para "ITAMBE" e "Itambé" serem a mesma.
const MARCAS = ['Itambé', 'Elegê', 'Piracanjuba', 'Ninho', 'Italac', 'Camponesa', 'CCGL', 'Itamarati', 'Premiére', 'Santa Isabel', 'União', 'Caravelas', 'Da Barra', 'Guarani', 'Sonora', 'Doce Dia', 'Kicaldo', 'Dona Dê'];
const REGRAS_MARCA = MARCAS.map(x => new RegExp(`\\b${x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()}\\b`));
const marcaDe = (o, det) => { const texto = semAcento(`${o.manual ? o.marca : o.nomeEncontrado}`);
  return MARCAS[REGRAS_MARCA.findIndex(r => r.test(texto))]
    || String(o.manual ? o.marca || '' : det.marca).replace(/\b(po|inst\w*|lata|sache|diversos|oferta|promo\w*|bandeja|madur[ao])\b/gi, '').replace(/\s+/g, ' ').trim(); };
// Variedades que não podem ser comparadas entre si.
const TIPOS = [['semidesnatado', /\bsemi/], ['desnatado', /\bdesn/], ['zero lactose', /lactose|\bz ?lac/]];
const tipoDe = (descricao, nome) => TIPOS.filter(([t, r]) => r.test(semAcento(descricao)) && !semAcento(nome).includes(t)).map(([t]) => t)[0] || '';
const semAcento = t => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
// Razão social -> nome fantasia. Acrescente outras conforme aparecerem na SEFAZ.
const fantasia = n => /j\.? ?a\.? gomes/.test(semAcento(n)) ? 'Vitória Supermercados' : n;
const LOGOS = {"vitoria": "img/logos/Vitoria.webp", "nova era": "img/logos/NovaEra.webp", "baratao": "img/logos/BarataodaCarne.webp", "juma": "img/logos/Juma.webp", "coema": "img/logos/Coema.webp", "vidal": "img/logos/SuperVidal.webp", "assai": "img/logos/Assai.webp", "emporio": "img/logos/EmporioDB.webp", "db": "img/logos/DB.webp", "carrefour": "img/logos/Carrefour.webp", "patio": "img/logos/PatioGourmet.webp", "queiroz": "img/logos/Queiroz.webp", "cezar": "img/logos/Cesar.webp", "atacadao": "img/logos/Atacadao.svg"};
const logoDe = n => LOGOS[Object.keys(LOGOS).find(k => new RegExp('\\b' + k + '\\b').test(semAcento(n)))] || null;

function dadosSalvos() {
  try { return JSON.parse(localStorage.getItem(CACHE))?.dados || null; } catch { return null; }
}

async function carregarDados() {
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem(CACHE)); } catch {}
  if (salvo && Date.now() - salvo.quando < 20 * 60000) return salvo.dados;
  try {
    const base = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
    const [{ initializeApp }, fs] = await Promise.all([import(base + 'app.js'), import(base + 'firestore.js')]);
    const app = initializeApp(firebaseConfig);
    if (CHAVE_APP_CHECK) {
      const ac = await import(base + 'app-check.js');
      ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(CHAVE_APP_CHECK), isTokenAutoRefreshEnabled: true });
    }
    if (localStorage.getItem('cookies') === '"todos"') import(base + 'analytics.js').then(async a => { if (await a.isSupported()) a.getAnalytics(app); }).catch(() => {});
    const db = fs.getFirestore(app);
    const [snap, manuais] = await Promise.all([fs.getDocs(fs.collection(db, COLECAO)),
      fs.getDocs(fs.collection(db, 'precos_manuais')).then(s => s.docs.map(x => x.data())).catch(() => [])]);
    await new Promise(r => setTimeout(r)); // deixa a tela desenhar antes do processamento
    const dados = converter(juntar(snap.docs.map(x => ({ id: x.id, d: x.data() })), manuais));
    if (dados.produtos.length) try { localStorage.setItem(CACHE, JSON.stringify({ quando: Date.now(), dados })); } catch {}
    return dados;
  } catch (erro) {
    if (salvo) return salvo.dados; // sem internet: usa o último resumo
    throw erro;
  }
}
