// Fotos por marca. [tipo de produto, marca ou variedade, link]. Para trocar uma foto, troque só o link
// (de preferência por um arquivo seu em img/produtos/).
const IMAGENS = [
  ['acucar', 'itamarati', 'https://bemol.vtexassets.com/arquivos/ids/170739-600-600?v=639034267741900000&width=600&height=600&aspect=true'],
  ['acucar', 'premiere', 'https://www.farmadon.com.ve/wp-content/uploads/2021/11/Premiere-Azucar-1Kg.jpg'],
  ['acucar', 'santa isabel', 'https://www.confianca.com.br/ccstore/v1/images/?source=/file/v7385257231076396146/products/682578.1.jpg&height=940&width=940'],
  ['acucar', 'uniao', 'https://naturalterra.vtexassets.com/arquivos/ids/174471/Acucar-Refinado-Uniao-1kg.jpg.jpg?v=639148099232700000'],
  ['acucar', 'caravelas', 'https://m.media-amazon.com/images/I/51xRmIhSo3L._AC_UF894,1000_QL80_.jpg'],
  ['acucar', 'da barra', 'https://bistek.vtexassets.com/arquivos/ids/224487-600-600?v=639271631603300000&width=600&height=600&aspect=true'],
  ['acucar', 'guarani', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjQN8LfgS2I-xZL7AjzgPXpSayUVxashyDUFNgFDmLuvle3Va-uCCJLIw&s=10'],
  ['acucar', 'sonora', 'https://patiogourmet.vtexassets.com/arquivos/ids/186833/Acucar-Cristal-SONORA-Especial-Pacote-1kg.jpg?v=637668984983100000'],
  ['acucar', 'doce dia', 'https://sorpanalimentos.agilecdn.com.br/45234_1.jpg'],
  ['feijao', 'kicaldo.*carioca|carioca.*kicaldo', 'https://m.media-amazon.com/images/I/61pj7wycb9L.jpg'],
  ['feijao', 'kicaldo.*rajado|rajado.*kicaldo', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1ZJRP_wuv6mJz-Um0zbvHGconOKhzr7SjCQ8m6Sf5xw&s=10'],
  ['feijao', 'kicaldo.*preto|preto.*kicaldo', 'https://kicaldo.com.br/wp-content/uploads/2020/07/Kicaldo-feijaopreto-1.png'],
  ['feijao', 'dona de', 'https://images.openai.com/static-rsc-4/PwfLLdhfrmLyNOlcgBK8IuZlaXdvm_5CMgkhZUVDN4RnQvA0-fljLx9-xg6Qpev78hx-XtjIXrQ8zJRFgwK6abQPlqDIsgixjdez1OXDRUOHCVdaSmWcjwDsfJMBrmUPVxg0tQ3YFE3-y03DhPkKrOWraiebLUp2doyDbOfv-KI?purpose=inline'],
  ['feijao', '(n|no|numero) ?1\\b', 'https://images.openai.com/static-rsc-4/bAl_VVtjjxlcTbXVDmOj45j-KRnmoz1xrt33rUXAYs8h9vWym3dDW8-o7mv1eqhZvZKlodZgI5Kqe4v4jBozeEkcN81zBXyq7ZhjeJ8CIYowGYrU32WwtChLENtHeeUanpGhjebvCWuQrizyRrSuBSK7R1qDpBhBzqU3AvJukdXaIkEzVCt88WjZhFZgKM5s?purpose=fullsize']
];
function imagemDe(p, o) {
  const limpo = t => String(t || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  const nome = limpo(p.nome), texto = limpo([p.nome, o?.marca, o?.desc].join(' '));
  return IMAGENS.find(([tipo, marca]) => nome.startsWith(tipo) && new RegExp(`\\b(?:${marca})`).test(texto))?.[2];
}
