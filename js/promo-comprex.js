
/**
 * Promoção "Compre X, leve +1 por preço Y"
 * Prioridade: Produto > Categoria
 *
 * REGRA:
 * O cliente escolhe a quantidade total.
 * A cada grupo de (N + 1) unidades,
 * uma unidade recebe o preço promocional.
 */

/**
 * Resolve a promoção efetiva do produto (produto > categoria)
 * Considera validade: vazia = perpétua; com data = só se >= hoje
 */
function obterPromoCompreXEfetiva(produto) {
  if (!produto) return null;

  const hoje = new Date().toISOString().slice(0, 10);

  function validadeOk(validade) {
    if (!validade || String(validade).trim() === '') return true;

    const v = String(validade).trim();
    const normalizada = v.includes('/')
      ? v.split('/').reverse().join('-')
      : v;

    return normalizada >= hoje;
  }

  // 1. Produto
  if (produto.promoCompreXAtivo) {
    const n = Number(produto.promoCompreXQtd) || 0;

    if (n >= 1 && validadeOk(produto.promoCompreXValidade)) {
      return {
        origem: 'produto',
        qtd: n,
        preco: Number(produto.promoCompreXPreco),
        mensagemTag: produto.promoCompreXMensagemTag || '',
        ocultarTag: !!produto.promoCompreXOcultarTag,
        validade: produto.promoCompreXValidade || ''
      };
    }
  }

  // 2. Categoria
  const categoria = (window.categorias || [])
    .find(c => c.id === produto.categoria);

  if (categoria && categoria.promoCompreXAtivo) {
    const n = Number(categoria.promoCompreXQtd) || 0;

    if (n >= 1 && validadeOk(categoria.promoCompreXValidade)) {
      return {
        origem: 'categoria',
        qtd: n,
        preco: Number(categoria.promoCompreXPreco),
        mensagemTag: categoria.promoCompreXMensagemTag || '',
        ocultarTag: !!categoria.promoCompreXOcultarTag,
        validade: categoria.promoCompreXValidade || ''
      };
    }
  }

  return null;
}

function produtoTemPromoCompreX(produto) {
  return !!obterPromoCompreXEfetiva(produto);
}

/**
 * Calcula quantas unidades terão preço promocional.
 *
 * Exemplo:
 * Configuração 1 + 1:
 * 1 unidade = 0 promocionais
 * 2 unidades = 1 promocional
 * 3 unidades = 1 promocional
 * 4 unidades = 2 promocionais
 *
 * Configuração 2 + 1:
 * 2 unidades = 0 promocionais
 * 3 unidades = 1 promocional
 * 6 unidades = 2 promocionais
 */
function calcUnidadesPromoCompreX(produto, quantidadeTotal) {
  const promo = obterPromoCompreXEfetiva(produto);

  if (!promo) return 0;

  const qtd = Math.max(0, Number(quantidadeTotal) || 0);

  return Math.floor(qtd / (promo.qtd + 1));
}

/**
 * Calcula o preço da linha.
 * O cupom NÃO se aplica quando há Compre X.
 *
 * Todas as unidades já estão dentro da quantidade
 * escolhida pelo cliente. Nenhuma unidade é acrescentada.
 */
function calcularLinhaComPromoCompreX(produto, quantidadeTotal) {
  const qtd = Math.max(0, Number(quantidadeTotal) || 0);

  const precoUnit = Number(produto.preco) || 0;

  const promo = obterPromoCompreXEfetiva(produto);

  const promoUnits = promo
    ? Math.floor(qtd / (promo.qtd + 1))
    : 0;

  const quantidadePaga = qtd - promoUnits;

  const precoUnitPromo = promo
    ? (isNaN(promo.preco) ? 0.01 : promo.preco)
    : 0;

  // Unidades integrais
  const valorPago = quantidadePaga * precoUnit;

  // Unidades com preço promocional
  const valorPromo = promoUnits * precoUnitPromo;

  // Total efetivamente cobrado
  const final = valorPago + valorPromo;

  // O total original considera somente a quantidade escolhida
  const original = qtd * precoUnit;

  // Economia gerada pela promoção
  const economiaPromo = original - final;

  return {
    quantidadePaga: quantidadePaga,
    unidadesPromo: promoUnits,
    totalUnidades: qtd,
    precoUnit: precoUnit,
    precoUnitPromo: precoUnitPromo,
    original: original,
    final: final,
    economiaPromo: economiaPromo > 0 ? economiaPromo : 0,
    temPromo: promoUnits > 0,
    origem: promo ? promo.origem : null
  };
}

function obterMensagemTagPromoCompreX(produto) {
  const promo = obterPromoCompreXEfetiva(produto);

  if (!promo || promo.ocultarTag) return '';

  if (promo.mensagemTag && String(promo.mensagemTag).trim()) {
    return String(promo.mensagemTag).trim();
  }

  const precoFmt = (isNaN(promo.preco) ? 0.01 : promo.preco)
    .toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

  return `Compre ${promo.qtd}, unidade adicional por ${precoFmt}`;
}

function htmlBadgePromoCompreX(produto) {
  const msg = obterMensagemTagPromoCompreX(produto);

  if (!msg) return '';

  return `<span class="badge-promo-comprex">${msg}</span>`;
}

// Disponibiliza as funções para o restante do site
window.obterPromoCompreXEfetiva = obterPromoCompreXEfetiva;
window.produtoTemPromoCompreX = produtoTemPromoCompreX;
window.calcUnidadesPromoCompreX = calcUnidadesPromoCompreX;
window.calcularLinhaComPromoCompreX = calcularLinhaComPromoCompreX;
window.obterMensagemTagPromoCompreX = obterMensagemTagPromoCompreX;
window.htmlBadgePromoCompreX = htmlBadgePromoCompreX;

