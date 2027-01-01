const MERCADOS = [
{"id": 1, "nome": "Hiper DB", "bairro": "Cidade Nova", "end": "Av. Noel Nutels, 1762", "zona": "Zona Norte", "logo": "img/logos/DB.webp"},
{"id": 2, "nome": "Atacadão", "bairro": "Cidade Nova", "end": "Av. Max Teixeira, 3851", "zona": "Zona Norte", "logo": "img/logos/Atacadao.svg"},
{"id": 3, "nome": "Nova Era", "bairro": "Cidade Nova", "end": "Av. Max Teixeira, 4000", "zona": "Zona Norte", "logo": "img/logos/NovaEra.webp"},
{"id": 4, "nome": "Hiper DB", "bairro": "Mundo Novo", "end": "Av. Max Teixeira, 3676", "zona": "Zona Norte", "logo": "img/logos/DB.webp"},
{"id": 5, "nome": "Supermercado Coema", "bairro": "Cidade de Deus", "end": "Av. Camapuã, 2221", "zona": "Zona Leste", "logo": "img/logos/Coema.webp"},
{"id": 6, "nome": "Super Vidal", "bairro": "Nova Cidade", "end": "Av. Francisco Queiroz, 39", "zona": "Zona Norte", "logo": "img/logos/SuperVidal.webp"},
{"id": 7, "nome": "DB Manoa", "bairro": "Colônia Santo Antônio", "end": "Av. Francisco Queiroz, 1025", "zona": "Zona Norte", "logo": "img/logos/DB.webp"},
{"id": 8, "nome": "Lojas Queiroz", "bairro": "Cidade Nova", "end": "Av. Max Teixeira, 3511", "zona": "Zona Norte", "logo": "img/logos/Queiroz.webp"},
{"id": 9, "nome": "Hiper DB Mutirão", "bairro": "São José Operário", "end": "Av. Autaz Mirim, 8431", "zona": "Zona Leste", "logo": "img/logos/DB.webp"},
{"id": 10, "nome": "Vitória Supermercados", "bairro": "São José Operário", "end": "Av. Autaz Mirim, 6100", "zona": "Zona Leste", "logo": "img/logos/Vitoria.webp"},
{"id": 11, "nome": "Vitória Supermercados", "bairro": "Coroado", "end": "Av. Cosme Ferreira, 1620", "zona": "Zona Leste", "logo": "img/logos/Vitoria.webp"},
{"id": 12, "nome": "Nova Era", "bairro": "Jorge Teixeira", "end": "Av. Autaz Mirim, 8900", "zona": "Zona Leste", "logo": "img/logos/NovaEra.webp"},
{"id": 13, "nome": "Baratão da Carne", "bairro": "Jorge Teixeira", "end": "Av. Autaz Mirim, 9360", "zona": "Zona Leste", "logo": "img/logos/BarataodaCarne.webp"},
{"id": 14, "nome": "Atacadão", "bairro": "Zumbi dos Palmares", "end": "Av. Autaz Mirim, 3330", "zona": "Zona Leste", "logo": "img/logos/Atacadao.svg"},
{"id": 15, "nome": "Supermercado Anjo e Cordeiro", "bairro": "Coroado", "end": "Av. Uirapuru, 26", "zona": "Zona Leste", "logo": null},
{"id": 16, "nome": "Supermercado Ideal", "bairro": "Jorge Teixeira", "end": "Rua Urtigão, 2", "zona": "Zona Leste", "logo": null},
{"id": 17, "nome": "Supermercado Cezar", "bairro": "São José Operário", "end": "Rua Rio Jararete, 01", "zona": "Zona Leste", "logo": "img/logos/Cesar.webp"},
{"id": 18, "nome": "Lojas Queiroz Camapuã", "bairro": "Cidade de Deus", "end": "Av. Camapuã, 3066", "zona": "Zona Leste", "logo": "img/logos/Queiroz.webp"},
{"id": 19, "nome": "Supermercado Juma Express", "bairro": "Novo Aleixo", "end": "Rua Cariré, 323", "zona": "Zona Leste", "logo": "img/logos/Juma.webp"},
{"id": 20, "nome": "Nova Era", "bairro": "Novo Aleixo", "end": "Av. Gov. José Lindoso, 230", "zona": "Zona Leste", "logo": "img/logos/NovaEra.webp"},
{"id": 21, "nome": "Assai Supermercados Autaz Mirim", "bairro": "Novo Aleixo", "end": "Av. Autaz Mirim, 8755", "zona": "Zona Leste", "logo": "img/logos/Assai.webp"},
{"id": 22, "nome": "Supermercado Rio Negro", "bairro": "Tancredo Neves", "end": "Av. Autaz Mirim, 7329", "zona": "Zona Leste", "logo": null},
{"id": 23, "nome": "Vitória Supermercados", "bairro": "Tancredo Neves", "end": "Av. Autaz Mirim, 7451", "zona": "Zona Leste", "logo": "img/logos/Vitoria.webp"},
{"id": 24, "nome": "Nova Era", "bairro": "Santo Antônio", "end": "Av. Brasil, 15", "zona": "Zona Oeste", "logo": "img/logos/NovaEra.webp"},
{"id": 25, "nome": "Supermercado Purim", "bairro": "Compensa", "end": "Rua Izaurina Braga, 616", "zona": "Zona Oeste", "logo": null},
{"id": 26, "nome": "Supermercado Robson", "bairro": "Vila da Prata", "end": "Rua Paraguaçu, 512", "zona": "Zona Oeste", "logo": null},
{"id": 27, "nome": "Supermercado Rafaela", "bairro": "Nova Esperança", "end": "Rua Nossa Senhora de Fátima, 33", "zona": "Zona Oeste", "logo": null},
{"id": 28, "nome": "Supermercado Nordeste", "bairro": "Tarumã", "end": "Av. Torquato Tapajós, 10949", "zona": "Zona Oeste", "logo": null},
{"id": 29, "nome": "Supermercado Yroyak", "bairro": "Ponta Negra", "end": "Av. Coronel Teixeira, 5006", "zona": "Zona Oeste", "logo": null},
{"id": 30, "nome": "Carrefour", "bairro": "Adrianópolis", "end": "Av. Umberto Calderaro, 203", "zona": "Zona Centro-Sul", "logo": "img/logos/Carrefour.webp"},
{"id": 31, "nome": "Hiper DB", "bairro": "Adrianópolis", "end": "Av. Umberto Calderaro, 1128", "zona": "Zona Centro-Sul", "logo": "img/logos/DB.webp"},
{"id": 32, "nome": "Pátio Gourmet", "bairro": "Adrianópolis", "end": "Rua Terezina, 351", "zona": "Zona Centro-Sul", "logo": "img/logos/PatioGourmet.webp"},
{"id": 33, "nome": "Empório DB", "bairro": "Adrianópolis", "end": "Av. Efigênio Salles, 200", "zona": "Zona Centro-Sul", "logo": "img/logos/EmporioDB.webp"},
{"id": 34, "nome": "Nova Era Parque Dez", "bairro": "Parque 10", "end": "Av. Gov. José Lindoso, 3007", "zona": "Zona Centro-Sul", "logo": "img/logos/NovaEra.webp"},
{"id": 35, "nome": "Supermercado Veneza", "bairro": "Parque 10", "end": "Av. Tancredo Neves, 915", "zona": "Zona Centro-Sul", "logo": null},
{"id": 36, "nome": "Carrefour", "bairro": "Flores", "end": "Av. Djalma Batista, 276", "zona": "Zona Centro-Sul", "logo": "img/logos/Carrefour.webp"},
{"id": 37, "nome": "Vitória Supermercados", "bairro": "Flores", "end": "Av. Torquato Tapajós, 5200", "zona": "Zona Centro-Sul", "logo": "img/logos/Vitoria.webp"},
{"id": 38, "nome": "Pátio Gourmet", "bairro": "Chapada", "end": "Av. Djalma Batista, 1375", "zona": "Zona Centro-Sul", "logo": "img/logos/PatioGourmet.webp"},
{"id": 39, "nome": "Assaí Atacadista", "bairro": "Aleixo", "end": "Av. Ephigênio Salles, 2045", "zona": "Zona Centro-Sul", "logo": "img/logos/Assai.webp"},
{"id": 40, "nome": "DB Supermercados", "bairro": "Japiim", "end": "Av. Rodrigo Otávio, 1816", "zona": "Zona Centro-Sul", "logo": "img/logos/DB.webp"},
{"id": 41, "nome": "Baratão da Carne Supermercados", "bairro": "Betânia", "end": "R. Adalberto Vale, 953", "zona": "Zona Centro-Sul", "logo": "img/logos/BarataodaCarne.webp"},
{"id": 42, "nome": "Atacadão", "bairro": "Educandos", "end": "Av. Leopoldo Peres, 646", "zona": "Zona Centro-Sul", "logo": "img/logos/Atacadao.svg"},
{"id": 43, "nome": "DB Atacado e Varejo", "bairro": "Coroado", "end": "Av. Cosme Ferreira, 2540", "zona": "Zona Leste", "logo": "img/logos/DB.webp"},
{"id": 44, "nome": "Tupi Supermercados", "bairro": "São José Operário", "end": "R. Terra Nova, 202", "zona": "Zona Leste", "logo": null},
{"id": 45, "nome": "Nova Era Coroado", "bairro": "Coroado", "end": "Av. Cosme Ferreira, 3700", "zona": "Zona Leste", "logo": "img/logos/NovaEra.webp"}
];
const CATALOGO = [...MERCADOS];
const ZONAS = Object.fromEntries(MERCADOS.map(m => [m.bairro, m.zona]));

const PRODUTOS = [
  ['arroz','Arroz 1 kg','basicos'], ['feijao','Feijão 1 kg','basicos'], ['leite','Leite 1 L','bebidas'],
  ['cafe','Café 500 g','basicos'], ['acucar','Açúcar 1 kg','basicos'], ['oleo','Óleo 900 ml','basicos']
].map(([id, nome, cat]) => ({ id, nome, cat }));

// Preços reais (SEFAZ/AM). Todo preço precisa de origem e data.
// Formato: { produto: 'arroz', mercado: 1, valor: 0.00, data: '2026-12-31', origem: 'SEFAZ/AM' }
const PRECOS = [];
