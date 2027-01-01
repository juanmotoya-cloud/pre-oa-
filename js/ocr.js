// Lê a foto de uma etiqueta ou embalagem no próprio aparelho (Tesseract.js) e preenche o formulário.
const PRODUTOS_OCR = ['Arroz','Feijão carioca','Feijão preto','Açúcar cristal','Açúcar refinado','Óleo de soja','Leite em pó','Leite UHT','Café','Farinha de mandioca','Farinha de trigo','Macarrão espaguete','Margarina','Sal refinado','Biscoito','Goma de tapioca','Sardinha','Salsicha','Banana','Alface','Tomate','Cebola'];
function lerEtiqueta(texto) {
  const limpo = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const t = limpo(texto).replace(/\s+/g, ' ');
  const precos = [...t.replace(/\d+(?:[.,]\d+)?\s*(kg|g|ml|lt|l)\b/g, ' ').matchAll(/(r\$|rs)?\s*(\d{1,4})\s?[.,]\s?(\d{2})(?!\d)/g)];
  const p = precos.find(m => m[1]) || precos[0];
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|lt|l)\b/);
  const nome = PRODUTOS_OCR.find(n => limpo(n).split(' ').every(w => w === 'de' || new RegExp(`\\b${w}`).test(t))) || '';
  return { nome, marca: (typeof MARCAS === 'undefined' ? [] : MARCAS).find(x => new RegExp(`\\b${limpo(x)}\\b`).test(t)) || '',
    preco: p ? `${p[2]},${p[3]}` : '',
    unidade: m ? (['kg','g'].includes(m[2]) ? 'kg' : 'l') : '',
    quantidade: m ? String(Number(m[1].replace(',', '.')) / (['g','ml'].includes(m[2]) ? 1000 : 1)).replace('.', ',') : '' };
}
function carregarTesseract() {
  return window.Tesseract ? Promise.resolve() : new Promise((ok, erro) => {
    const s = Object.assign(document.createElement('script'), { src: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js', onload: ok, onerror: erro });
    document.head.append(s);
  });
}
if (typeof document !== 'undefined') document.getElementById('foto').onchange = async e => {
  const arquivo = e.target.files[0], saida = document.getElementById('lido'), f = document.getElementById('novo').elements;
  if (!arquivo) return;
  saida.textContent = 'Lendo a foto… (a primeira vez demora mais)';
  try {
    await carregarTesseract();
    const leitor = await Tesseract.createWorker('por');
    const { data } = await leitor.recognize(arquivo);
    await leitor.terminate();
    const r = lerEtiqueta(data.text);
    for (const campo of ['nome','marca','preco','quantidade']) f[campo].value = r[campo]; // vazio se não leu, para não sobrar o anterior
    if (r.unidade) f.unidade.value = r.unidade;
    saida.textContent = `Confira todos os campos antes de salvar. Texto lido: ${data.text.trim() || 'nada'}`;
  } catch { saida.textContent = 'Não consegui ler. Confira a internet ou preencha à mão.'; }
  e.target.value = '';
};
// Mostra por que o site pode estar sem produtos. Só lê o banco.
function diagnosticar(docs) {
  let total = 0, recentes = 0, semLoja = 0, ultima = 0;
  for (const d of docs) for (const o of d.ofertas || []) {
    total++; const q = (o.dataConsulta?.toDate ? o.dataConsulta.toDate() : new Date(o.dataConsulta)).getTime();
    if (!o.estabelecimentoId) semLoja++;
    if (q >= Date.now() - 7 * 86400000) recentes++;
    if (q > ultima) ultima = q;
  }
  const causa = !docs.length ? 'A coleção resumo está vazia.' : !total ? 'Os documentos não têm o campo "ofertas".'
    : !recentes ? 'Todos os preços têm mais de 7 dias, e o site os esconde. Rode o coletor.'
    : semLoja === total ? 'As ofertas não têm "estabelecimentoId".' : 'Há preços válidos no banco. Confira o bairro escolhido e se o site publicado é a versão nova.';
  return `${docs.length} documentos, ${total} ofertas, ${recentes} dos últimos 7 dias. Preço mais novo: ${ultima ? new Date(ultima).toLocaleDateString('pt-BR') : 'nenhum'}. ${causa}`;
}
