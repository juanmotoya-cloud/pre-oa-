// Apoio para quem tem pouca leitura: ouvir, falar, letra grande e ajuda.
const podeOuvir = 'speechSynthesis' in window;
function falar(t) { speechSynthesis.cancel(); const f = new SpeechSynthesisUtterance(t); f.lang = 'pt-BR'; f.rate = .9; speechSynthesis.speak(f); }
const botaoOuvir = t => podeOuvir ? `<button class="botao ouvir" data-ouvir="${t.replace(/"/g, '')}">🔊 Ouvir</button>` : '';
const lembrar = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };

const apoioInicio = () => lembrar('zona') || lembrar('perguntou') ? '' : `<section class="onde"><h2>Onde você mora?</h2>${botaoOuvir('Onde você mora? Toque na sua zona: Norte, Leste, Oeste ou Centro Sul.')}
  <div>${['Zona Norte', 'Zona Leste', 'Zona Oeste', 'Zona Centro-Sul'].map(z => `<button class="botao principal" data-zona="${z}">${z}</button>`).join('')}<button class="botao" data-zona="">Não sei</button></div></section>`;

const PASSOS = [['📍 Escolha sua zona', 'Toque no alto da tela e escolha onde você mora.'], ['🔎 Procure o produto', 'Escreva ou toque no microfone e fale. Exemplo: arroz.'],
  ['💰 Veja onde é mais barato', 'O primeiro mercado da lista cobra menos. Toque em Como chegar.'], ['📝 Faça sua lista', 'Toque em Adicionar. Depois toque em Lista para ver o total em cada mercado.']];
PAGINAS.ajuda = () => `<h1>Como usar</h1>${botaoOuvir(PASSOS.map(p => p.join('. ').replace(/^\S+ /, '')).join(' '))}
  <ol class="passos">${PASSOS.map(([t, x]) => `<li><b>${t}</b><p>${x}</p></li>`).join('')}</ol>
  <p><button class="botao" data-letra>Aa Letra maior ou normal</button></p>`;

const letra = () => document.documentElement.classList.toggle('grande', lembrar('letra') === '1');
letra();
const Voz = window.SpeechRecognition || window.webkitSpeechRecognition;
const mic = document.getElementById('falar');
mic.hidden = !Voz;
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('ouvir' in b.dataset) falar(b.dataset.ouvir);
  if ('letra' in b.dataset) { lembrar('letra', lembrar('letra') === '1' ? '0' : '1'); letra(); }
  if ('zona' in b.dataset) { lembrar('perguntou', '1'); const s = document.getElementById('zona'); s.value = b.dataset.zona; s.dispatchEvent(new Event('change')); }
  if (b === mic) {
    const r = new Voz(); r.lang = 'pt-BR';
    r.onresult = ev => { document.getElementById('campo-busca').value = ev.results[0][0].transcript.replace(/\.$/, ''); document.getElementById('form-busca').requestSubmit(); };
    r.onerror = () => avisar('Não ouvi. Toque no microfone e fale de novo.');
    r.start(); avisar('Pode falar…');
  }
});
