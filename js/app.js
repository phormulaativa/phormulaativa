/**
 * Retorna o cupom válido para um produto seguindo a prioridade:
 * Site > Categoria > Produto
 */
function obterCupomValido(produto) {
  if (!produto) return null;

  const hoje = new Date().toISOString().slice(0, 10);

  // 1. Cupom do Site
  if (window.cupomSite && window.cupomSite.ativo && window.cupomSite.codigo) {
    if (!window.cupomSite.validade || window.cupomSite.validade >= hoje) {
      return {
        tipo: 'site',
        porcentagem: Number(window.cupomSite.porcentagem) || 0,
        codigo: window.cupomSite.codigo,
        mensagem: window.cupomSite.mensagemTag || (window.cupomSite.porcentagem + '% de desconto no fechamento do pedido'),
        ocultarTag: !!window.cupomSite.ocultarTagCupom
      };
    }
  }

  // 2. Cupom da Categoria
  const categoria = (window.categorias || []).find(c => c.id === produto.categoria);
  if (categoria && categoria.cupomAtivo && categoria.cupomCodigo) {
    if (!categoria.cupomValidade || categoria.cupomValidade >= hoje) {
      return {
        tipo: 'categoria',
        porcentagem: Number(categoria.cupomPorcentagem) || 0,
        codigo: categoria.cupomCodigo,
        mensagem: categoria.cupomMensagemTag || (categoria.cupomPorcentagem + '% de desconto no fechamento do pedido'),
        ocultarTag: !!categoria.cupomOcultarTag
      };
    }
  }

  // 3. Cupom do Produto
  if (produto.cupomAtivo && produto.cupomCodigo) {
    if (!produto.cupomValidade || produto.cupomValidade >= hoje) {
      return {
        tipo: 'produto',
        porcentagem: Number(produto.cupomPorcentagem) || 0,
        codigo: produto.cupomCodigo,
        mensagem: produto.cupomMensagemTag || (produto.cupomPorcentagem + '% de desconto no fechamento do pedido'),
        ocultarTag: !!produto.cupomOcultarTag
      };
    }
  }

  return null;
}





/* ============================================================
   APP.JS – LÓGICA PRINCIPAL DO SITE
   ============================================================ */

// Nomalizar texto

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}


// Elementos principais
const menuCategorias = document.getElementById("menu-categorias");
const produtosContainer = document.getElementById("produtos-container");
const bannerContainer = document.getElementById("banner-container");
const searchInput = document.getElementById("searchInput");
const whatsappFooter = document.getElementById("whatsappFooter");






/* ============================================================
   BANNERS INTERMEDIÁRIOS (entre categorias)
   ============================================================
   Como usar:
   - afterCategory = id da categoria DEPOIS da qual o banner deve aparecer
   - imagens = array de objetos { src, alt }
   
   - 1 imagem  → aparece como card único
   - 2+ imagens → vira slider (setas + dots + rolagem)
   ============================================================ */
const bannersIntermediarios = [
  // Exemplo com várias imagens (slider):
  {
     afterCategory: "beleza",
     random: true,                    // ← true = embaralha | false = mantém a ordem
     imagens: [
       { src: "assets/adsmeio/beterraba.png", alt: "Beterraba" },
       { src: "assets/adsmeio/blackginger.png", alt: "Black Ginger" },
       { src: "assets/adsmeio/akkermat.png", alt: "Akkermat" },
       { src: "assets/adsmeio/canetamicose.png", alt: "Caneta Micose" },
       { src: "assets/adsmeio/3mmagnesio1.png", alt: "3M Magnésio" },
       { src: "assets/adsmeio/magnesiotreonato.png", alt: "Magnésio Treonato" }
       
     ]
   },

  {
     afterCategory: "quedacapilar",
     random: false,                    // ← true = embaralha | false = mantém a ordem
     imagens: [
       { src: "assets/adsmeio/bloome1.png", alt: "bloome 1" },
       { src: "assets/adsmeio/bloome2.png", alt: "bloome 2" },
       { src: "assets/adsmeio/bloome3.png", alt: "bloome 3" },
       { src: "assets/adsmeio/bloome6.png", alt: "bloome 6" },
       { src: "assets/adsmeio/biliflow-acido-ursodesoxicolico-150-mg-30-capsulas-mxvqefunMEIO.png", alt: "BiliFlow" },
       { src: "assets/adsmeio/metabolic-care-22-suporte-nutricional-e-metabolico-30-capsulas-mxvprpb2MEIO.png", alt: "Metabolic Care 22" }

       
     ]
   },


  {
     afterCategory: "emagrecimento",
     random: true,                    // ← true = embaralha | false = mantém a ordem
     imagens: [
       { src: "assets/adsmeio/pantogar.png", alt: "Pantogar Turbinado" },
       { src: "assets/adsmeio/cyanotis.png", alt: "Cyanotis" },
       { src: "assets/adsmeio/oliveleaf.png", alt: "Olive" },
       { src: "assets/adsmeio/redrice.png", alt: "Red Rice" },
       { src: "assets/adsmeio/peg4000350gr.png", alt: "PEG 4000" },
       { src: "assets/adsmeio/berberinapic.png", alt: "Berberina Pic" },
       { src: "assets/adsmeio/magnesiodimalato.png", alt: "Magnésio Dimalato" }
       
     ]
   },




  {
     afterCategory: "desempenhofisico",
     random: true,                    // ← true = embaralha | false = mantém a ordem
     imagens: [
       { src: "assets/adsmeio/biosil.png", alt: "Biosil" },
       { src: "assets/adsmeio/formulaemagrecedora.png", alt: "Fórmula Emagrecedora" },
       { src: "assets/adsmeio/rhodiola.png", alt: "Rhodiola" },
       { src: "assets/adsmeio/circulacao.png", alt: "Circulação Retenção Líquido" },
       { src: "assets/adsmeio/fomecontrol.png", alt: "Fome Control" },
       { src: "assets/adsmeio/powderlimp.png", alt: "Powder Limp" },
       { src: "assets/adsmeio/pinuspinaster.png", alt: "Pinus Pinaster" }
       
     ]
   },


  {
     afterCategory: "podologia",
     random: true,                    // ← true = embaralha | false = mantém a ordem
     imagens: [
       { src: "assets/adsmeio/ganhodemassa.png", alt: "Ganho de Massa" },
       { src: "assets/adsmeio/d3k2.png", alt: "Vitamina D3 + K2" },
       { src: "assets/adsmeio/rhodiola2.png", alt: "Rhodiola" },
       { src: "assets/adsmeio/propolis2.png", alt: "Própolis" },
       { src: "assets/adsmeio/Peptistrongmeio.png", alt: "Peptistrong Capuccino" },
       { src: "assets/adsmeio/mitburn.png", alt: "Mitburn" },
       { src: "assets/adsmeio/Peptistrongfv.png", alt: "Peptistrong FV" }
       
              
     ]
   },


  {
     afterCategory: "saude",
     random: true,                    // ← true = embaralha | false = mantém a ordem
     imagens: [
       { src: "assets/adsmeio/abelhinhatermogenico.png", alt: "Abelhinha Termogênico" },
       { src: "assets/adsmeio/5mmagnesio.png", alt: "5M Magnésio" },
       { src: "assets/adsmeio/50mais.png", alt: "50 + Suplemento" },
       { src: "assets/adsmeio/retinol.png", alt: "8:1 Retinol" },
       { src: "assets/adsmeio/phormulavet.png", alt: "Biscoito Veterinário" },
       { src: "assets/adsmeio/ProGofrutasvermelhas.png", alt: "ProGo" }
             
                     
     ]
   },


  

  {
     afterCategory: "cts",
     random: true,                    // ← true = embaralha | false = mantém a ordem
     imagens: [
       { src: "assets/adsmeio/ioimbinacafeinacitrusmeio.png", alt: "ioimbina cafeina citrus" },
       { src: "assets/adsmeio/Drenolipo_SaúdeEquilíbrioeVitalidadeMEIO.png", alt: "DrenoLipo" },
       { src: "assets/adsmeio/Lipobalance_saúdeemequilíbrioMEIO.png", alt: "LipoBalance" },
       { src: "assets/adsmeio/magnesioglicinato.png", alt: "Magnésio Glicinato" },
       { src: "assets/adsmeio/magnesioinositol.png", alt: "Magnésio Inositol Relax" },
       { src: "assets/adsmeio/pillfoodturbinado.png", alt: "Pill Food Turbinado" },
       { src: "assets/adsmeio/pureway-c-500mg-60-dosesmeio.png", alt: "Pureway-c-500mg" },
       { src: "assets/adsmeio/orlistat.png", alt: "Orlistat" }
     ]
   },

  

  // Exemplo com 1 imagem só:
  // {
  //   afterCategory: "podologia",
  // random: true,                    // ← true = embaralha | false = mantém a ordem
  //   imagens: [
  //     { src: "assets/ads/banner-podologia.jpg", alt: "Linha Podologia" }
  //   ]
  // }
];






/* ============================================================
   CRIA BANNER INTERMEDIÁRIO
   - 1 imagem  → card simples
   - 2+ imagens → slider completo (reutiliza o sistema de slider do site)
   ============================================================ */
function criarBannerIntermediario(banner) {
  // ===== NOVO: embaralha as imagens se random === true =====
  let imagens = banner.imagens ? [...banner.imagens] : [];
  if (banner.random === true && imagens.length > 1) {
    imagens = imagens.sort(() => Math.random() - 0.5);
  }
  // ========================================================

  const section = document.createElement("section");
  section.classList.add("categoria-section", "banner-intermediario");

  const container = document.createElement("div");
  container.classList.add("container");

  // === CASO 1: apenas 1 imagem → card simples ===
  if (!imagens || imagens.length <= 1) {
    const imgData = imagens?.[0] || { src: banner.imagem, alt: banner.alt || "" };
    const card = document.createElement("div");
    card.classList.add("card", "card-banner-only");
    card.innerHTML = `
      <img src="${imgData.src}" alt="${imgData.alt || ''}" loading="lazy">
    `;
    container.appendChild(card);
    section.appendChild(container);
    return section;
  }

  // === CASO 2: várias imagens → slider ===
  const slider = document.createElement("div");
  slider.classList.add("slider");

  const arrowLeft = document.createElement("button");
  arrowLeft.className = "arrow left";
  arrowLeft.innerHTML = "‹";

  const arrowRight = document.createElement("button");
  arrowRight.className = "arrow right";
  arrowRight.innerHTML = "›";

  const track = document.createElement("div");
  track.classList.add("slider-track");

  imagens.forEach(img => {                    // ← agora usa a variável "imagens" (já embaralhada se necessário)
    const card = document.createElement("div");
    card.classList.add("card", "card-banner-only");
    card.innerHTML = `
      <img src="${img.src}" alt="${img.alt || ''}" loading="lazy">
    `;
    track.appendChild(card);
  });

  const dots = document.createElement("div");
  dots.classList.add("slider-dots");

  slider.appendChild(arrowLeft);
  slider.appendChild(track);
  slider.appendChild(arrowRight);

  container.appendChild(slider);
  container.appendChild(dots);
  section.appendChild(container);

  return section;
}







// ============================================================
// UTILIDADES
// ============================================================

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function slugParaNomeCategoria(slug) {
  const cat = categorias.find(c => c.id === slug);
  return cat ? cat.nome : "";
}

// ============================================================
// BANNER DE DESTAQUES
// ============================================================
// SEM RENDER>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
//function renderBanner() {
//  const destaques = produtos.filter(p => p.destaque);

//  destaques.forEach(produto => {
//    const card = criarCardProduto(produto, true);
//    bannerContainer.appendChild(card);
//  });
//}
// FIM SEM RENDER>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>


function renderBanner() {
  let destaques = produtos.filter(p => p.destaque);

  // Embaralha a ordem dos destaques (random)
  destaques = destaques.sort(() => Math.random() - 0.5);

  destaques.forEach(produto => {
    const card = criarCardProduto(produto, true);
    bannerContainer.appendChild(card);
  });
}



// ============================================================
// RENDERIZAÇÃO DE PRODUTOS POR CATEGORIA
// ============================================================

function renderProdutos(listaProdutos) {
  produtosContainer.innerHTML = "";

  categorias.forEach(cat => {
    
     // renderiza em ordem original
     //const produtosDaCategoria = listaProdutos.filter(p => p.categoria === cat.id);
     //if (produtosDaCategoria.length === 0) return;
     // fim
     
      // Embaralha a ordem dos produtos da categoria (random)
      let produtosDaCategoria = listaProdutos.filter(p => p.categoria === cat.id);
      if (produtosDaCategoria.length === 0) return;
      // Embaralha a ordem dos produtos da categoria (random)
      produtosDaCategoria = produtosDaCategoria.sort(() => Math.random() - 0.5);
      // fim
     

     const section = document.createElement("section");
     section.classList.add("categoria-section");
     section.id = cat.id;

     const container = document.createElement("div");
     container.classList.add("container");

     const titulo = document.createElement("h2");
     titulo.textContent = cat.nome;

     const slider = document.createElement("div");
slider.classList.add("slider");

const arrowLeft = document.createElement("button");
arrowLeft.className = "arrow left";
arrowLeft.innerHTML = "‹";

const arrowRight = document.createElement("button");
arrowRight.className = "arrow right";
arrowRight.innerHTML = "›";

const track = document.createElement("div");
track.classList.add("slider-track");

produtosDaCategoria.forEach(produto => {
  const card = criarCardProduto(produto);
  track.appendChild(card);
});

const dots = document.createElement("div");
dots.classList.add("slider-dots");

slider.appendChild(arrowLeft);
slider.appendChild(track);
slider.appendChild(arrowRight);

container.appendChild(titulo);
container.appendChild(slider);
container.appendChild(dots);
section.appendChild(container);
produtosContainer.appendChild(section);


// ===== BANNER INTERMEDIÁRIO (após esta categoria) =====
const bannersDestaCategoria = bannersIntermediarios.filter(
  b => b.afterCategory === cat.id
);

bannersDestaCategoria.forEach(banner => {
  const bannerSection = criarBannerIntermediario(banner);
  produtosContainer.appendChild(bannerSection);
});  

    
     
  });
}







// ============================================================
// CARD DE PRODUTO
// ============================================================

function criarCardProduto(produto, isBanner = false) {
  let quantidade = 1;

  const card = document.createElement("div");
  card.classList.add("card");
  card.id = `produto-${produto.id}`;

    const cupom = obterCupomValido(produto);
  // Cupom não se mostra se o produto está na promo Compre X (não cumulativo)
  const tagDesconto = (cupom && !cupom.ocultarTag && !(typeof produtoTemPromoCompreX === 'function' && produtoTemPromoCompreX(produto)))
    ? `<span class="badge-desconto">${cupom.mensagem}</span>`
    : '';
  const tagPromo = (typeof htmlBadgePromoCompreX === 'function')
    ? htmlBadgePromoCompreX(produto)
    : '';

card.innerHTML = `
  ${produto.mostrarlancamento ? `<span class="badge-lancamento">Lançamento</span>` : ``}
  ${tagDesconto}
  ${tagPromo}
  <img src="${produto.imagem}" alt="${produto.nome}">
  
  <h3 class="card-titulo">${produto.nome}</h3>
  
  <span class="preco">${formatarPreco(produto.preco)}</span>
  ${produto.textoParcelamento ? `<span class="texto-parcelamento">${produto.textoParcelamento}</span>` : ``}

  <div class="card-acoes">
    
  <div class="quantidade">
    <button class="btn-menos">-</button>
    <span class="qtd">1</span>
    <button class="btn-mais">+</button>
  </div>

  <button class="btn-comprar">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
    <path d="M12 2a10 10 0 00-8.66 15l-1.32 4.83 4.95-1.3A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.12l-.3-.18-2.94.77.78-2.86-.2-.3A8 8 0 1112 20zm4.3-5.2c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1-.37-1.9-1.18-.7-.62-1.18-1.38-1.32-1.62-.14-.24-.02-.38.1-.5.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.48-.4-.42-.54-.42h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.64.58.24 1.04.38 1.4.48.58.18 1.1.16 1.52.1.46-.06 1.43-.58 1.64-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28z"/>
  </svg>
  Comprar
</button>
</div>

<button class="btn-carrinho">
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0020 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
  </svg>
  Adicionar ao Carrinho
</button>

  `;

  // Elementos internos
  const btnDetalhes = card.querySelector(".btn-detalhes");
  const descricao = card.querySelector(".descricao");
  const btnMenos = card.querySelector(".btn-menos");
  const btnMais = card.querySelector(".btn-mais");
  const qtdSpan = card.querySelector(".qtd");
  const btnComprar = card.querySelector(".btn-comprar");
   

    // Quantidade
  btnMais.addEventListener("click", () => {
    quantidade++;
    qtdSpan.textContent = quantidade;
  });

  btnMenos.addEventListener("click", () => {
    if (quantidade > 1) {
      quantidade--;
      qtdSpan.textContent = quantidade;
    }
  });



   // ===== CARD CLICÁVEL (abre o produto) =====
card.style.cursor = "pointer";

card.addEventListener("click", (e) => {
  // Se clicou em algum botão de ação, não abre o produto
  if (
    e.target.closest(".btn-menos") ||
    e.target.closest(".btn-mais") ||
    e.target.closest(".btn-comprar") ||
    e.target.closest(".btn-carrinho") ||
    e.target.closest(".quantidade")
  ) {
    return;
  }

  window.location.href = `produto.html?id=${produto.id}`;
});

  

  // Comprar via WhatsApp
btnComprar.addEventListener("click", () => {
  // Compre X: não abre modal de cupom (não cumulativo)
  if (typeof produtoTemPromoCompreX === "function" && produtoTemPromoCompreX(produto)) {
    if (typeof abrirModalDadosCliente === "function") {
      abrirModalDadosCliente(function (dadosCliente) {
        enviarPedidoWhatsApp(produto, quantidade, null, dadosCliente);
      });
    } else {
      enviarPedidoWhatsApp(produto, quantidade, null, null);
    }
    return;
  }

  const cupom = obterCupomValido(produto);
  if (cupom) {
    abrirModalCupom(produto, quantidade);
  } else {
    if (typeof abrirModalDadosCliente === "function") {
      abrirModalDadosCliente(function (dadosCliente) {
        enviarPedidoWhatsApp(produto, quantidade, null, dadosCliente);
      });
    } else {
      enviarPedidoWhatsApp(produto, quantidade, null, null);
    }
  }
});


// Botão Adicionar ao Carrinho
const btnCarrinho = card.querySelector(".btn-carrinho");
if (btnCarrinho) {
  btnCarrinho.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Se já virou "Ver carrinho", só abre o carrinho
    if (btnCarrinho.classList.contains("btn-ver-carrinho")) {
      if (typeof openCart === "function") openCart();
      return;
    }

    // Primeiro clique: adiciona ao carrinho
    addToCart(produto, quantidade);

    btnCarrinho.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0020 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
      </svg>
      Ver carrinho
    `;
    btnCarrinho.classList.add("btn-ver-carrinho");
  });
}

// Ajustes visuais se for banner
if (isBanner) {
  card.style.minWidth = "220px";
}
return card;
}










let produtoComprarAtual = null;
let quantidadeComprarAtual = 1;

function abrirModalCupom(produto, quantidade) {
  produtoComprarAtual = produto;
  quantidadeComprarAtual = quantidade || 1;

  const modal = document.getElementById('modalCupomComprar');
  const input = document.getElementById('inputCupomComprar');
  const msg = document.getElementById('msgCupomComprar');

  if (input) input.value = '';
  if (msg) msg.textContent = '';
  if (modal) modal.style.display = 'flex';
}

function fecharModalCupom() {
  const modal = document.getElementById('modalCupomComprar');
  if (modal) modal.style.display = 'none';
  produtoComprarAtual = null;
}

function comprarSemCupom() {
  if (!produtoComprarAtual) return;
  const prod = produtoComprarAtual;
  const qtd = quantidadeComprarAtual;
  fecharModalCupom();
  if (typeof abrirModalDadosCliente === "function") {
    abrirModalDadosCliente(function (dadosCliente) {
      enviarPedidoWhatsApp(prod, qtd, null, dadosCliente);
    });
  } else {
    enviarPedidoWhatsApp(prod, qtd, null, null);
  }
}

function validarCupomComprar() {
  const input = document.getElementById('inputCupomComprar');
  const msg = document.getElementById('msgCupomComprar');
  const codigo = (input.value || '').trim().toUpperCase();

  if (!codigo) {
    msg.textContent = 'Digite o cupom.';
    msg.style.color = '#c1121f';
    return;
  }

  const cupom = obterCupomValido(produtoComprarAtual);
  if (!cupom || cupom.codigo !== codigo) {
    msg.textContent = 'Cupom inválido ou expirado para este produto.';
    msg.style.color = '#c1121f';
    return;
  }

  // Cupom válido — pede dados do cliente e depois envia
  const prod = produtoComprarAtual;
  const qtd = quantidadeComprarAtual;
  fecharModalCupom();
  if (typeof abrirModalDadosCliente === "function") {
    abrirModalDadosCliente(function (dadosCliente) {
      enviarPedidoWhatsApp(prod, qtd, cupom, dadosCliente);
    });
  } else {
    enviarPedidoWhatsApp(prod, qtd, cupom, null);
  }
}

function enviarPedidoWhatsApp(produto, quantidade, cupom, dadosCliente) {
  const basePath = window.location.pathname.split("/").slice(0, -1).join("/");
  const linkProduto = `${window.location.origin}${basePath}/produto.html?id=${produto.id}`;

  const cat = (window.categorias || []).find(c => c.id === produto.categoria);
  const nomeCategoria = cat ? cat.nome : produto.categoria;

  let mensagem = `Olá! Gostaria de fazer um pedido:%0A%0A`;

  if (dadosCliente && typeof formatarDadosClienteWhatsApp === "function") {
    mensagem += formatarDadosClienteWhatsApp(dadosCliente);
    mensagem += `%0A────────────────%0A%0A`;
  }

  mensagem += `Produto: ${produto.nome}%0A`;
  mensagem += `Categoria: ${nomeCategoria}%0A`;

  // ===== PROMOÇÃO COMPRE X (tem prioridade; cupom não cumulativo) =====
  if (typeof produtoTemPromoCompreX === "function" && produtoTemPromoCompreX(produto)
      && typeof calcularLinhaComPromoCompreX === "function") {

    const linha = calcularLinhaComPromoCompreX(produto, quantidade);

    if (linha.unidadesPromo > 0) {
      mensagem += `Quantidade: ${linha.totalUnidades} unidade(s) (${linha.quantidadePaga} + ${linha.unidadesPromo} promocional)%0A`;
      mensagem += `Valor unidades pagas: ${formatarPreco(linha.quantidadePaga * linha.precoUnit)}%0A`;
      mensagem += `Valor promocional: ${formatarPreco(linha.unidadesPromo * linha.precoUnitPromo)}%0A`;
      mensagem += `Valor total: ${formatarPreco(linha.final)}%0A`;
      if (linha.economiaPromo > 0) {
        mensagem += `Você economizou ${formatarPreco(linha.economiaPromo)} nesta compra!%0A`;
      }
      mensagem += `%0A`;
    } else {
      // Tem promo configurada, mas ainda não atingiu N unidades
      mensagem += `Quantidade: ${quantidade} unidade(s)%0A`;
      mensagem += `Valor total: ${formatarPreco(produto.preco * quantidade)}%0A%0A`;
    }

  } else if (cupom) {
    // ===== CUPOM (só se NÃO houver Compre X) =====
    const valorTotalOriginal = produto.preco * quantidade;
    const economia = valorTotalOriginal * (cupom.porcentagem / 100);
    const valorFinal = valorTotalOriginal - economia;

    mensagem += `Quantidade: ${quantidade} unidade(s)%0A`;
    mensagem += `Valor original: ${formatarPreco(valorTotalOriginal)}%0A`;
    mensagem += `Valor com desconto: ${formatarPreco(valorFinal)}%0A`;
    mensagem += `Cupom usado: *${cupom.codigo}*%0A`;
    mensagem += `Você economizou ${formatarPreco(economia)} nesta compra!%0A%0A`;

  } else {
    // ===== SEM PROMO E SEM CUPOM =====
    mensagem += `Quantidade: ${quantidade} unidade(s)%0A`;
    mensagem += `Valor total: ${formatarPreco(produto.preco * quantidade)}%0A%0A`;
  }

  mensagem += `Link do produto:%0A${linkProduto}`;

  const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${mensagem}`;
  window.open(url, "_blank");
}






// ============================================================
// FOOTER WHATSAPP
// ============================================================

whatsappFooter.href = `https://wa.me/${WHATSAPP_NUMERO}`;

// ============================================================
// INICIALIZAÇÃO
// ============================================================

renderBanner();
renderProdutos(produtos);

/* ============================================================
   MENU HAMBÚRGUER FLUTUANTE (MOBILE)
   ============================================================ */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.querySelector(".nav");
const menuOverlay = document.getElementById("menuOverlay");

menuToggle.addEventListener("click", () => {
  navMenu.classList.add("active");
});

menuOverlay.addEventListener("click", () => {
  navMenu.classList.remove("active");
  
});

/* ============================================================
   FECHAR MENU AO CLICAR EM UMA CATEGORIA (MOBILE)
   ============================================================ */

document.addEventListener("click", function (e) {
  if (e.target.closest(".nav a")) {
    navMenu.classList.remove("active");
    
  }
});

/* ============================================================
   FECHAR MENU AO CLICAR FORA (MENU HAMBÚRGUER)
   ============================================================ */

document.addEventListener("click", function (event) {
  const menu = document.querySelector(".nav");
  const botao = document.getElementById("menuToggle");

  const clicouNoMenu = menu.contains(event.target);
  const clicouNoBotao = botao.contains(event.target);

  if (!clicouNoMenu && !clicouNoBotao) {
    menu.classList.remove("active");
  }
});

// ============================================================
// SLIDER PROFISSIONAL (DESKTOP + MOBILE)
// ============================================================

document.querySelectorAll(".slider").forEach(slider => {
  const track = slider.querySelector(".slider-track");
  const left = slider.querySelector(".arrow.left");
  const right = slider.querySelector(".arrow.right");
  const dots = slider.parentElement.querySelector(".slider-dots");

  if (!track) return;

  const cards = [...track.children];
  const cardWidth = cards[0].offsetWidth + 16;

  const visible =
    window.innerWidth >= 1024 ? Math.min(4, cards.length) : 1;

  const pages = Math.ceil(cards.length / visible);
  let page = 0;


  /* dots */
  if (dots) {
    dots.innerHTML = "";
    for (let i = 0; i < pages; i++) {
      const dot = document.createElement("span");
      if (i === 0) dot.classList.add("active");
      dots.appendChild(dot);

      dot.onclick = () => {
        page = i;
        update();
      };
    }
  }

  function update() {
    track.scrollTo({
      left: page * cardWidth * visible,
      behavior: "smooth"
    });

    if (dots) {
      [...dots.children].forEach((d, i) =>
        d.classList.toggle("active", i === page)
      );
    }
  }

  left?.addEventListener("click", () => {
    page = Math.max(0, page - 1);
    update();
  });

  right?.addEventListener("click", () => {
    page = Math.min(pages - 1, page + 1);
    update();
  });

     /* ============================================================
     SINCRONIZA DOTS COM SCROLL NO MOBILE
     ============================================================ */

  if (window.innerWidth < 1024 && dots) {
    track.addEventListener("scroll", () => {
      const scrollLeft = track.scrollLeft;
      const newPage = Math.round(
        scrollLeft / (cardWidth * visible)
      );

      if (newPage !== page) {
        page = Math.min(Math.max(newPage, 0), pages - 1);

        [...dots.children].forEach((d, i) =>
          d.classList.toggle("active", i === page)
        );
      }
    });
  }

   
  update();
});

// ============================================================
// SLIDER DE PROPAGANDA AUTOMÁTICO + DOTS (COM RANDOM REAL)
// ============================================================

function inicializarAds() {
  const adsTrack = document.querySelector(".ads-track");
  const adsImages = document.querySelectorAll(".ads-track img");
  const adsDotsContainer = document.querySelector(".ads-dots");
  const progressBar = document.querySelector(".ads-progress-bar");

  if (!adsTrack || adsImages.length === 0) return;

  let adsIndex = Math.floor(Math.random() * adsImages.length);
  const adsInterval = 25000; // ← 8000 = 8 segundos tempo do banner duração banner transição banner

  // cria dots
  adsDotsContainer.innerHTML = "";
  adsImages.forEach((_, i) => {
    const dot = document.createElement("span");
    adsDotsContainer.appendChild(dot);

    dot.addEventListener("click", () => {
      adsIndex = i;
      atualizarAds();
    });
  });

  const adsDots = adsDotsContainer.querySelectorAll("span");

   function iniciarProgresso() {
  if (!progressBar) return;

  progressBar.style.transition = "none";
  progressBar.style.width = "0%";

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      progressBar.style.transition = `width ${adsInterval}ms linear`;
      progressBar.style.width = "100%";
    });
  });
}
  function atualizarAds() {
    adsTrack.style.transform = `translateX(-${adsIndex * 100}%)`;

    adsDots.forEach((dot, i) =>
      dot.classList.toggle("active", i === adsIndex)
    );

     iniciarProgresso(); // 🔥 AQUI a barra começa a crescer
  }

  function trocarSlideAds() {
    adsIndex = (adsIndex + 1) % adsImages.length;
    atualizarAds();
  }

  // 🔑 ESPERA AS IMAGENS CARREGAREM
  let carregadas = 0;

  adsImages.forEach(img => {
    if (img.complete) {
      carregadas++;
    } else {
      img.onload = () => {
        carregadas++;
        if (carregadas === adsImages.length) {
          atualizarAds(); // aplica random corretamente
        }
      };
    }
  });

  if (carregadas === adsImages.length) {
    atualizarAds();
  }

  setInterval(trocarSlideAds, adsInterval);
}

// inicia quando DOM estiver pronto
document.addEventListener("DOMContentLoaded", inicializarAds);





