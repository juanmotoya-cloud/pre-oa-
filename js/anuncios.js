// Espaços de anúncio entre as categorias. Para publicar, preencha a lista:
// { imagem: 'img/anuncios/banner.png', link: 'https://...', alt: 'Nome do anunciante' }
const ANUNCIOS = [];
function anuncio(n) {
  const a = ANUNCIOS.length && ANUNCIOS[n % ANUNCIOS.length];
  return `<aside class="anuncio" aria-label="Publicidade">${a ? `<a href="${a.link}" target="_blank" rel="noopener sponsored"><img src="${a.imagem}" alt="${a.alt}"></a>` : 'Publicidade'}</aside>`;
}
