const base = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const $ = s => document.querySelector(s);
const msg = t => $('#msg').textContent = t;
const numero = t => Number(String(t).trim().replace(',', '.'));
try {
  const [{ initializeApp }, A, F] = await Promise.all(['app.js', 'auth.js', 'firestore.js'].map(x => import(base + x)));
  const app = initializeApp(firebaseConfig);
  if (CHAVE_APP_CHECK) { const c = await import(base + 'app-check.js'); c.initializeAppCheck(app, { provider: new c.ReCaptchaEnterpriseProvider(CHAVE_APP_CHECK), isTokenAutoRefreshEnabled: true }); }
  const auth = A.getAuth(app), db = F.getFirestore(app), manuais = F.collection(db, 'precos_manuais');
  const produtos = new Map();
  MERCADOS.forEach((m, i) => $('[name=mercado]').add(new Option(`${m.nome} - ${m.bairro} (${m.end})`, i)));

  async function ultimos() {
    const s = await F.getDocs(F.query(manuais, F.orderBy('dataConsulta', 'desc'), F.limit(20)));
    $('#ultimos').replaceChildren(...s.docs.map(d => {
      const x = d.data(), li = document.createElement('li'), b = document.createElement('button');
      li.textContent = `${x.nome} ${x.marca} — R$ ${x.preco.toFixed(2).replace('.', ',')} — ${x.mercado}, ${x.bairro} `;
      b.textContent = 'Apagar'; b.className = 'botao';
      b.onclick = async () => { try { await F.deleteDoc(d.ref); await ultimos(); } catch { msg('Não foi possível apagar.'); } };
      li.append(b); return li;
    }));
  }
  A.onAuthStateChanged(auth, async u => {
    $('#entrar').hidden = !!u; $('#painel').hidden = !u; msg(u ? 'Conectado' : 'Entre com sua conta');
    if (!u) return;
    $('#uid').textContent = u.uid;
    try {
      (await F.getDocs(F.collection(db, COLECAO))).forEach(d => produtos.set((d.data().nome || d.id).toLowerCase(), { id: d.id, nome: d.data().nome || d.id, unidade: d.data().unidadeComparacao || 'kg' }));
      $('#produtos').replaceChildren(...[...produtos.values()].map(p => new Option(p.nome)));
      await ultimos();
    } catch { msg('Sem permissão de leitura. Publique o arquivo firestore.rules.'); }
  });
  $('#entrar').onsubmit = async e => { e.preventDefault(); const f = e.target.elements;
    try { await A.signInWithEmailAndPassword(auth, f.email.value, f.senha.value); } catch { msg('E-mail ou senha incorretos.'); } };
  $('#sair').onclick = () => A.signOut(auth);
  $('[name=nome]').onchange = e => { const p = produtos.get(e.target.value.trim().toLowerCase()); if (p) $('[name=unidade]').value = p.unidade; };
  $('#novo').onsubmit = async e => {
    e.preventDefault();
    const f = e.target.elements, m = MERCADOS[f.mercado.value], nome = f.nome.value.trim(), p = produtos.get(nome.toLowerCase());
    const preco = numero(f.preco.value), quantidade = numero(f.quantidade.value);
    if (!nome || !(preco > 0 && preco < 10000) || !(quantidade > 0 && quantidade <= 100)) return msg('Confira o preço e o tamanho.');
    if (p && p.unidade !== f.unidade.value) return msg(`Este produto usa a medida "${p.unidade}".`);
    if (!confirm(`Salvar ${nome} por R$ ${preco.toFixed(2)} no ${m.nome}?`)) return;
    const botao = e.submitter; botao.disabled = true;
    try {
      const produtoId = p?.id || nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await F.addDoc(manuais, { produtoId, nome: p?.nome || nome, marca: f.marca.value.trim(), unidade: f.unidade.value, quantidade, preco, mercado: m.nome, bairro: m.bairro, endereco: m.end, dataConsulta: F.serverTimestamp() });
      msg('Salvo! Aparece no site em até 20 minutos.'); f.marca.value = f.preco.value = ''; await ultimos();
    } catch { msg('Não salvou. Confira se seu UID está nas regras do banco.'); }
    botao.disabled = false;
  };
} catch { msg('Sem conexão. Recarregue a página.'); }
