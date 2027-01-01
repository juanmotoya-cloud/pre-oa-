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

const CACHE = 'precoai:front:v4';
const seguroTexto = t => String(t ?? '').replace(/[<>"']/g, c => `&#${c.charCodeAt(0)};`);

function converter(docs) {
  const produtos = [], mercados = new Map(), precos = new Map(), limite = Date.now() - 7 * 86400000;
  for (const { id, d } of docs) {
    const unidade = d.unidadeComparacao || 'kg';
    const chave = encodeURIComponent(id);
    produtos.push({ id: chave, nome: seguroTexto(d.nome || id), unidade: seguroTexto(unidade), cat: seguroTexto(d.categoriaId), cesta: d.cesta === true, ean: String(d.ean || d.codigoBarras || d.gtin || ''), marca: seguroTexto(d.marca || ''), imagem: d.imagem || d.imageUrl || d.image_url || '' });
    for (const o of d.ofertas || []) {
      const valor = Number(unidade === 'un' ? o.preco : o.precoReferencia);
      const quando = o.dataConsulta?.toDate ? o.dataConsulta.toDate() : new Date(o.dataConsulta);
      if (!(valor > 0) || !o.estabelecimentoId || !(quando.getTime() >= limite)) continue;
      const m = seguroTexto(o.estabelecimentoId);
      if (!mercados.has(m)) mercados.set(m, { id: m, nome: seguroTexto(o.mercado || 'Mercado'), bairro: seguroTexto(o.bairro || 'Sem bairro'), end: seguroTexto(o.endereco), logo: logoDe(o.mercado) });
      const k = chave + '|' + m;
      const det = analisarDescricao(o.nomeEncontrado, d.nome, unidade, o.quantidade);
      if (!precos.has(k) || valor < precos.get(k).valor) precos.set(k, { marca: seguroTexto(det.marca), tamanho: det.tamanho, pacote: Number(o.preco), produto: chave, mercado: m, valor, data: quando.toISOString().slice(0, 10), origem: 'SEFAZ/AM' });
    }
  }
  return { produtos, mercados: [...mercados.values()], precos: [...precos.values()] };
}

function logoDe(nome = '') {
  const marcas = { vitoria: 'Vitoria.png', 'nova era': 'NovaEra.png', atacadao: 'Atacadao.svg', baratao: 'BarataodaCarne.png', juma: 'Juma.png', coema: 'Coema.png', vidal: 'SuperVidal.png', assai: 'Assai.png', emporio: 'EmporioDB.png', 'db ': 'DB.png' };
  const n = nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase() + ' ';
  const marca = Object.keys(marcas).find(k => new RegExp('\\b' + k).test(n));
  return marca ? 'img/logos/' + marcas[marca] : null;
}

async function carregarDados() {
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem(CACHE)); } catch {}
  if (salvo && Date.now() - salvo.quando < 20 * 60000) return salvo.dados;
  try {
    const base = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
    const { initializeApp } = await import(base + 'app.js');
    const app = initializeApp(firebaseConfig);
    if (CHAVE_APP_CHECK) {
      const ac = await import(base + 'app-check.js');
      ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(CHAVE_APP_CHECK), isTokenAutoRefreshEnabled: true });
    }
    if (location.protocol.startsWith('http')) import(base + 'analytics.js').then(async a => { if (await a.isSupported()) a.getAnalytics(app); }).catch(() => {});
    const fs = await import(base + 'firestore.js');
    const snap = await fs.getDocs(fs.collection(fs.getFirestore(app), COLECAO));
    const dados = converter(snap.docs.map(x => ({ id: x.id, d: x.data() })));
    if (dados.produtos.length) try { localStorage.setItem(CACHE, JSON.stringify({ quando: Date.now(), dados })); } catch {}
    return dados;
  } catch (erro) {
    if (salvo) return salvo.dados; // sem internet: usa o último resumo
    throw erro;
  }
}
