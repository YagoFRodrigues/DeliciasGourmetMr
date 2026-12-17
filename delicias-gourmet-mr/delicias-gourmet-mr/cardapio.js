/* ==========================================================================
   CARDÁPIO E CONFIGURAÇÕES — Delícias Gourmet MR
   --------------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar no dia a dia.
   Tudo o que aparece no site (doces, preços, quantidades mínimas, prazos,
   regras e contato) sai daqui. O layout se ajusta sozinho.

   Dicas rápidas:
   - Textos ficam entre aspas: "assim".
   - Números ficam sem aspas: 25, 1.80 (use PONTO para centavos, não vírgula).
   - Cada item termina com vírgula, exceto o último da lista (pode ter também).
   - Depois de salvar, recarregue a página no navegador para ver a mudança.
   ========================================================================== */

const CONFIG = {
  // --- Identidade -------------------------------------------------------
  nomeLoja: "Delícias Gourmet MR",
  slogan: "Feito com amor",
  cidade: "Tupaciguara - MG",

  // --- WhatsApp -----------------------------------------------------------
  // Formato: 55 (Brasil) + DDD + número, só dígitos, sem espaço ou traço.
  // Número atual: (34) 99997-5379  →  "5534999975379"
  whatsapp: "5534999975379",
  whatsappExibicao: "(34) 99997-5379",

  // Instagram (opcional). Deixe "" para esconder o link.
  // Exemplo: "deliciasgourmetmr"  (sem o @)
  instagram: "SEU_INSTAGRAM",

  // --- Regras de encomenda -----------------------------------------------
  // Prazo mínimo geral (em dias) entre o pedido e a data do evento.
  // Cada doce também pode ter o seu próprio prazo (campo antecedenciaDias);
  // o site sempre usa o MAIOR prazo entre os itens escolhidos.
  antecedenciaMinimaDias: 3,

  // Percentual do sinal para reservar a data e iniciar a produção.
  percentualSinal: 50,

  // Retirada: onde/como o cliente busca a encomenda.
  retirada: "Retirada combinada pelo WhatsApp, em Tupaciguara - MG.",

  // Entrega: valor fixo da taxa (ex.: 10) ou null para "a consultar".
  taxaEntrega: null,
  textoEntrega: "Entrega em Tupaciguara com taxa conforme o bairro, informada na confirmação do pedido.",

  // Enquanto você não revisar os preços, deixe true: o site mostra um aviso
  // de que os valores são de exemplo. Depois de colocar seus preços reais,
  // troque para false.
  precosDeExemplo: true,
};

/* --------------------------------------------------------------------------
   CATEGORIAS
   - id: identificador curto, sem espaço ou acento (usado pelos doces abaixo)
   - nome: como aparece no filtro do site
   - descricao: frase curta exibida quando a categoria está selecionada
   -------------------------------------------------------------------------- */
const CATEGORIAS = [
  { id: "tradicionais", nome: "Doces tradicionais", descricao: "Os clássicos de festa, enrolados um a um." },
  { id: "gourmet",      nome: "Doces gourmet",      descricao: "Recheios e coberturas especiais, com acabamento caprichado." },
  { id: "sobremesas",   nome: "Sobremesas",         descricao: "Copinhos e travessas para servir na mesa." },
];

/* --------------------------------------------------------------------------
   ITENS DO CARDÁPIO

   Campos de cada doce:
   - id               identificador único, sem espaço ou acento
   - nome             nome exibido
   - categoria        um dos ids de CATEGORIAS acima
   - descricao        frase curta sobre o doce
   - foto             caminho da imagem em assets/images/doces/
   - unidade          "un", "copinho", "travessa"... (aparece no preço e na sacola)
   - quantidadeMinima menor quantidade aceita por pedido
   - passo            de quanto em quanto a quantidade aumenta (ex.: 25 em 25)
   - antecedenciaDias prazo mínimo deste item, em dias
   - preco            preço por unidade, em reais (ex.: 1.80)
   - ativo            false esconde o item do site sem apagar

   ⚠ PREÇOS: todos os valores abaixo são MODELO (exemplo) e precisam ser
   trocados pelos seus preços reais antes de divulgar o site.
   -------------------------------------------------------------------------- */

/*  MODELO para copiar e colar um doce novo:
  {
    id: "nome-do-doce",
    nome: "Nome do doce",
    categoria: "gourmet",
    descricao: "Descrição curta do doce.",
    foto: "assets/images/doces/nome-do-doce.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 0.00, // MODELO
    ativo: true,
  },
*/

const CARDAPIO = [
  // ===================== DOCES TRADICIONAIS =====================
  {
    id: "brigadeiro",
    nome: "Brigadeiro",
    categoria: "tradicionais",
    descricao: "O clássico de chocolate, coberto com granulado.",
    foto: "assets/images/doces/brigadeiro.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.60, // MODELO — troque pelo seu preço
    ativo: true,
  },
  {
    id: "beijinho",
    nome: "Beijinho",
    categoria: "tradicionais",
    descricao: "Docinho de coco cremoso, envolto em flocos de coco ralado.",
    foto: "assets/images/doces/beijinho.jpeg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.60, // MODELO
    ativo: true,
  },
  {
    id: "olho-de-sogra",
    nome: "Olho de sogra",
    categoria: "tradicionais",
    descricao: "Ameixa recheada com doce de coco.",
    foto: "assets/images/doces/olho-de-sogra.jpeg", // PLACEHOLDER — troque pela foto real
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.60, // MODELO
    ativo: true,
  },
  {
    id: "leite-ninho",
    nome: "Leite Ninho",
    categoria: "tradicionais",
    descricao: "Brigadeiro branco de leite ninho.",
    foto: "assets/images/doces/leite-ninho.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.60, // MODELO
    ativo: true,
  },

  // ======================== DOCES GOURMET ========================
  {
    id: "ninho-com-nutella",
    nome: "Ninho com Nutella",
    categoria: "gourmet",
    descricao: "Brigadeiro de leite Ninho finalizado com uma rosa de Nutella.",
    foto: "assets/images/doces/ninho-com-nutella.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 5,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "churros",
    nome: "Churros",
    categoria: "gourmet",
    descricao: "Brigadeiro de churros com canela e cobertura de doce de leite.",
    foto: "assets/images/doces/churros.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "casadinho",
    nome: "Casadinho",
    categoria: "gourmet",
    descricao: "Metade brigadeiro, metade ninho: os dois sabores em um só doce.",
    foto: "assets/images/doces/casadinho.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "brigadeiro-com-nutella",
    nome: "Brigadeiro com Nutella",
    categoria: "gourmet",
    descricao: "Brigadeiro de chocolate com Nutella.",
    foto: "assets/images/doces/brigadeiro-com-nutella.jpeg", // PLACEHOLDER
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "brigadeiro-ferrero-rocher",
    nome: "Brigadeiro de Ferrero Rocher",
    categoria: "gourmet",
    descricao: "Envolto em castanhas crocantes e finalizado com rosa de Nutella.",
    foto: "assets/images/doces/brigadeiro-ferrero-rocher.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "pacoca",
    nome: "Paçoca",
    categoria: "gourmet",
    descricao: "Brigadeiro de paçoca com amendoim.",
    foto: "assets/images/doces/pacoca.jpeg", // PLACEHOLDER
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "Bala Baiana",
    nome: "Bala Baiana",
    categoria: "gourmet",
    descricao: "Doce de coco com casquinha brilhante de calda caramelizada.",
    foto: "assets/images/doces/coco-queimado.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 2.50, // MODELO
    ativo: true,
  },
  {
    id: "ovomaltine",
    nome: "Ovomaltine",
    categoria: "gourmet",
    descricao: "Brigadeiro com Ovomaltine crocante.",
    foto: "assets/images/doces/ovomaltine.jpeg", // PLACEHOLDER
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "maracuja",
    nome: "Maracujá",
    categoria: "gourmet",
    descricao: "Brigadeiro branco com redução de maracujá e sementes da fruta.",
    foto: "assets/images/doces/maracuja.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "surpresa-de-uva",
    nome: "Surpresa de uva",
    categoria: "gourmet",
    descricao: "Uva verde inteira envolvida em brigadeiro branco.",
    foto: "assets/images/doces/surpresa-de-uva.jpg",
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "cafe",
    nome: "Café",
    categoria: "gourmet",
    descricao: "Brigadeiro com sabor de café.",
    foto: "assets/images/doces/café.jpeg", // PLACEHOLDER
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  {
    id: "oreo",
    nome: "Oreo com Nutella",
    categoria: "gourmet",
    descricao: "Brigadeiro branco com pedaços de biscoito Oreo e Nutella.",
    foto: "assets/images/doces/Oreo com Nutella.jpeg", // PLACEHOLDER
    unidade: "un",
    quantidadeMinima: 25,
    passo: 25,
    antecedenciaDias: 3,
    preco: 1.80, // MODELO
    ativo: true,
  },
  

  // ========================== SOBREMESAS ==========================
  // Nomes e descrições das sobremesas são sugestões a partir das fotos:
  // ajuste para os nomes que você usa.
  {
    id: "copinho-morango",
    nome: "Copinho de morango",
    categoria: "sobremesas",
    descricao: "Creme branco, camada de chocolate e morangos frescos picados.",
    foto: "assets/images/doces/copinho-de-morango.jpg",
    unidade: "copinho",
    quantidadeMinima: 10,
    passo: 10,
    antecedenciaDias: 3,
    preco: 2.50, // MODELO
    ativo: true,
  },
  {
    id: "copinho-uva",
    nome: "Copinho de uva",
    categoria: "sobremesas",
    descricao: "Creme branco, camada de chocolate e uvas verdes fatiadas.",
    foto: "assets/images/doces/copinho-de-uva.jpeg",
    unidade: "copinho",
    quantidadeMinima: 10,
    passo: 10,
    antecedenciaDias: 3,
    preco: 2.50, // MODELO
    ativo: true,
  },
  {
    id: "travessa-uva",
    nome: "Travessa de uva com chocolate",
    categoria: "sobremesas",
    descricao: "Camadas de uva, creme branco e creme de chocolate, decorada com uvas e granulado.",
    foto: "assets/images/doces/sobremesa-travessa-de-uva.jpg",
    unidade: "travessa",
    quantidadeMinima: 1,
    passo: 1,
    antecedenciaDias: 3,
    preco: 110.00, // MODELO
    ativo: true,
  },
  {
    id: "Travessa de Morango",
    nome: "Travessa de Morango",
    categoria: "sobremesas",
    descricao: "Camadas de morango, creme branco e creme de chocolate, decorada com morango e granulado..",
    foto: "assets/images/doces/Travessa de Morango.jpeg",
    unidade: "un",
    quantidadeMinima: 1,
    passo: 1,
    antecedenciaDias: 3,
    preco: 110.00, // MODELO
    ativo: true,
  },
  {
    id: "Travessa de Oreo",
    nome: "Travessa de Oreo",
    categoria: "sobremesas",
    descricao: "Camadas de biscoito oreo, creme branco e creme de chocolate, decorada com oreo e granulado..",
    foto: "assets/images/doces/Travessa de Oreo.jpeg",
    unidade: "un",
    quantidadeMinima: 1,
    passo: 1,
    antecedenciaDias: 3,
    preco: 110.00, // MODELO
    ativo: true,
  },
  
];

/* --------------------------------------------------------------------------
   GALERIA — fotos de encomendas já feitas (seção "Encomendas entregues").
   Adicione, remova ou reordene à vontade.
   -------------------------------------------------------------------------- */
const GALERIA = [
  { foto: "assets/images/galeria/personalizados-15-anos.jpg"},
  { foto: "assets/images/galeria/ferrero-rocher-e-churros.jpg",},
  { foto: "assets/images/galeria/ninho-com-nutella-em-caixinhas.jpg",},
  { foto: "assets/images/galeria/copinhos-morango-e-uva.jpg",},
  { foto: "assets/images/galeria/brigadeiro-e-beijinho.jpg",},
  { foto: "assets/images/galeria/coco-queimado-embalado.jpg",},
  { foto: "assets/images/galeria/casadinho-forminhas-lilas.jpg",},
  { foto: "assets/images/galeria/travessa-de-uva.jpg",},
];
