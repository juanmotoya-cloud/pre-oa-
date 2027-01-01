// Espaços de anúncio entre as categorias. Para publicar, preencha a lista:
// { imagem: 'img/anuncios/banner.png', link: 'https://...', alt: 'Nome do anunciante' }
const ANUNCIOS = [];
function anuncio(n) {
  if (!ANUNCIOS.length) return ''; // sem anunciante, nenhum espaço vazio na tela
  const a = ANUNCIOS[n % ANUNCIOS.length];
  return `<aside class="anuncio" aria-label="Publicidade"><a href="${a.link}" target="_blank" rel="noopener sponsored"><img src="${a.imagem}" alt="${a.alt}"></a></aside>`;
}
