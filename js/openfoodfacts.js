// Limites da API: poucas consultas por minuto, por isso há cache e busca só ao enviar.
const cacheOFF = {};
const CAMPOS = 'code,product_name,brands,quantity,nutriscore_grade';

async function consultarOFF(url) {
  if (cacheOFF[url]) return cacheOFF[url];
  const r = await fetch(url);
  if (!r.ok && r.status !== 404) throw new Error(r.status);
  return cacheOFF[url] = await r.json();
}

const cardOFF = p => `<a class="card" style="text-decoration:none;color:inherit" href="#codigo/${encodeURIComponent(p.code)}">
  <b>${seguroTexto(p.product_name || 'Produto sem nome')}</b>
  <small>${seguroTexto([p.brands, p.quantity].filter(Boolean).join(' · '))}</small>
  ${/^[a-e]$/.test(p.nutriscore_grade) ? `<small>Nutri-Score ${p.nutriscore_grade.toUpperCase()}</small>` : ''}</a>`;

async function carregarOFF(rota, codigo) {
  const alvo = document.getElementById('off');
  if (!alvo) return;
  try {
    if (rota === 'codigo') {
      const d = await consultarOFF(`https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(codigo)}.json?fields=${CAMPOS}`);
      alvo.innerHTML = d.product ? `<h1>Produto ${seguroTexto(codigo)}</h1><div class="grade">${cardOFF({ code: codigo, ...d.product })}</div>` : '<p>Produto não encontrado no Open Food Facts.</p>';
    } else {
      const q = encodeURIComponent(document.getElementById('busca').value.trim());
      const d = await consultarOFF(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${q}&search_simple=1&action=process&json=1&page_size=12&fields=${CAMPOS}`);
      alvo.innerHTML = d.products?.length ? `<div class="grade">${d.products.map(cardOFF).join('')}</div>` : '<p>Nada encontrado.</p>';
    }
  } catch {
    alvo.innerHTML = '<p>O Open Food Facts não respondeu. Espere um minuto e tente de novo.</p>';
  }
}
