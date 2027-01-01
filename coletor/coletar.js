// Lê o CSV de dados abertos da SEFAZ/AM e grava a coleção "resumo". Sem a chave do Firebase, só gera resumo.json.
const fs = require('fs'), readline = require('readline'), zlib = require('zlib');
const cfg = require('./config.json');
const norm = t => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const celulas = (l, sep) => l.split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`)).map(c => c.replace(/^"|"$/g, '').replace(/""/g, '"').trim());
const numero = t => Number(String(t).includes(',') ? String(t).replace(/\./g, '').replace(',', '.') : t);
const data = t => { const br = String(t).match(/^(\d\d)\/(\d\d)\/(\d{4})/); return new Date(br ? `${br[3]}-${br[2]}-${br[1]}T12:00:00-04:00` : t); };
function tamanho(d, un) {
  const m = norm(d).match(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|ml|lt|l)\b/);
  if (!m || (['kg','g','gr'].includes(m[2]) ? 'kg' : 'l') !== un) return null;
  return Number(m[1].replace(',', '.')) / (['g','gr','ml'].includes(m[2]) ? 1000 : 1);
}
(async () => {
  const arquivo = process.argv[2];
  let entrada = fs.createReadStream(arquivo);
  if (arquivo.endsWith('.gz')) entrada = entrada.pipe(zlib.createGunzip());
  entrada.setEncoding(process.env.CODIFICACAO || 'utf8');
  let col, sep; const achados = new Map(), limite = Date.now() - 7 * 86400000;
  for await (const linha of readline.createInterface({ input: entrada, crlfDelay: Infinity })) {
    if (!col) {
      sep = linha.includes(';') ? ';' : ',';
      const cab = celulas(linha.replace(/^\uFEFF/, ''), sep).map(norm);
      col = Object.fromEntries(Object.entries(cfg.colunas).map(([k, v]) => [k, cab.findIndex(c => v.includes(c))]));
      const falta = ['descricao','preco','data','mercado','bairro'].filter(k => col[k] < 0);
      if (falta.length) throw new Error(`Colunas não encontradas: ${falta}. Cabeçalho do arquivo: ${cab.join(' | ')}. Ajuste coletor/config.json.`);
      continue;
    }
    const c = celulas(linha, sep), v = k => c[col[k]] || '';
    if (col.municipio >= 0 && norm(v('municipio')) !== 'manaus') continue;
    const desc = norm(v('descricao')), p = cfg.produtos.find(x => new RegExp(x[3]).test(desc));
    if (!p) continue;
    const [id, nome, un] = p, q = tamanho(desc, un), preco = numero(v('preco')), quando = data(v('data'));
    if (!q || !(preco > 0 && preco < 1000) || !(quando.getTime() >= limite)) continue;
    const est = v('cnpj') || norm(v('mercado') + v('bairro')).replace(/\W+/g, '-');
    if (!achados.has(id)) achados.set(id, { nome, unidadeComparacao: un, cesta: true, ofertas: new Map() });
    const ofertas = achados.get(id).ofertas, k = `${est}|${q}`;
    if (ofertas.has(k) && ofertas.get(k).dataConsulta >= quando) continue;
    ofertas.set(k, { estabelecimentoId: est, mercado: v('mercado'), bairro: v('bairro'), endereco: v('endereco'), preco, precoReferencia: preco / q, quantidade: q, nomeEncontrado: v('descricao'), dataConsulta: quando });
  }
  // limite de 1 MB por documento no Firestore
  const docs = [...achados].map(([id, d]) => [id, { ...d, ofertas: [...d.ofertas.values()].sort((a, b) => b.dataConsulta - a.dataConsulta).slice(0, 1500) }]);
  if (!docs.length) throw new Error('Nenhum preço dos últimos 7 dias. Nada foi gravado.');
  fs.writeFileSync('resumo.json', JSON.stringify(Object.fromEntries(docs)));
  console.log(docs.map(([id, d]) => `${id}: ${d.ofertas.length}`).join('\n'));
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) return console.log('Sem chave: nada enviado ao Firebase.');
  const admin = require('firebase-admin');
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  await Promise.all(docs.map(([id, d]) => admin.firestore().collection('resumo').doc(id).set(d)));
  console.log('Gravado no Firestore.');
})().catch(e => { console.error(e.message); process.exit(1); });
