// Preencha o e-mail antes de publicar.
const RESPONSAVEL = 'Motoya Studio';
const CONTATO = '';

const contato = () => CONTATO ? `<a href="mailto:${CONTATO}">${CONTATO}</a>` : '(contato em breve)';
const pagina = (titulo, partes) => `<article class="texto-legal"><h1>${titulo}</h1>${partes.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}<p><small>Atualizado em 1º de janeiro de 2027.</small></p></article>`;
const PAGINAS = {
  sobre: () => pagina('Sobre o PreçoAí', [
    ['O que fazemos', `O PreçoAí compara preços de alimentos em supermercados de Manaus. É um projeto de ${RESPONSAVEL}, sem vínculo com a SEFAZ/AM ou com os mercados.`],
    ['Achou um preço errado?', `Escreva para ${contato()} com o produto, o mercado e a data.`]]),
  privacidade: () => pagina('Privacidade e cookies', [
    ['Responsável', `${RESPONSAVEL}. Contato: ${contato()}.`],
    ['No seu aparelho', 'Lista, favoritos, região escolhida, sua opção sobre cookies e cópias recentes dos preços e do site ficam no navegador. Você apaga tudo limpando os dados do site. Não pedimos cadastro.'],
    ['Medição de uso', 'O Google Analytics só é ligado se você aceitar. Ele usa cookies para contar visitas e páginas vistas.'],
    ['Serviços de terceiros', 'Os preços são lidos no Google Firebase, as fontes vêm do Google Fonts e a busca de produtos e códigos de barras consulta o Open Food Facts. Esses serviços recebem dados técnicos, como o endereço IP. O link do mapa abre o Google Maps.'],
    ['Seus direitos', `Pela LGPD, você pode pedir acesso, correção ou exclusão dos seus dados em ${contato()}.`],
    ['Mudar sua escolha', '<button class="botao" data-cookies="">Rever aviso de cookies</button>']]),
  termos: () => pagina('Termos de uso', [
    ['Preços', 'Os valores vêm de registros da SEFAZ/AM ou são informados pela equipe do PreçoAí, e mostram a data. Podem ter mudado, e vale o preço cobrado no mercado.'],
    ['Disponibilidade', 'O serviço é gratuito e pode mudar ou ficar fora do ar sem aviso.'],
    ['Marcas', 'Nomes e logotipos pertencem aos seus donos e servem para identificar os estabelecimentos.']])
};

const avisoCookies = document.getElementById('cookies');
const escolha = () => { try { return localStorage.getItem('cookies'); } catch { return null; } };
avisoCookies.hidden = !!escolha();
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cookies]');
  if (!b) return;
  const v = b.dataset.cookies;
  try { v ? localStorage.setItem('cookies', JSON.stringify(v)) : localStorage.removeItem('cookies'); } catch {}
  avisoCookies.hidden = !!v;
  // recarrega para ligar ou desligar a medição
  if (v === 'todos') { try { localStorage.removeItem('precoai:front:v8'); } catch {} location.reload(); }
});
