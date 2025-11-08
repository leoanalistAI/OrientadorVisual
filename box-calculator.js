/**
 * @description Calcula a combinação ideal de caixas para uma determinada quantidade de itens.
 * Utiliza um algoritmo recursivo para encontrar todas as combinações possíveis e, em seguida,
 * pontua cada uma delas para encontrar a melhor com base em um conjunto de regras de negócio.
 * @param {number} qty - A quantidade de itens a serem alocados em caixas.
 * @returns {Object} - Um objeto contendo a melhor combinação de caixas, o desperdício,
 * o número total de caixas, e outras informações relevantes.
 */
function getBoxCombination(qty) {
  const caixas = CAIXAS_CONFIG; // Usa a configuração global de caixas.

  // Aumentado o limite de caixas e tipos para permitir combinações para volumes maiores
  const MAX_TIPOS_DE_CAIXA = 3; // Aumentado para 3 tipos diferentes
  const MAX_CAIXAS = 10;      // Aumentado para 10 caixas no total

  let melhoresCombinacoes = []; // Armazena as combinações válidas encontradas.

  // Função recursiva para encontrar todas as combinações possíveis.
  function combinar(target, i, atual, totalCap, tipos, ociosidade) {
    // Condição de parada: se a capacidade total já atinge o alvo, ou se excedeu os limites de tipos/caixas.
    if (totalCap >= target && tipos.size <= MAX_TIPOS_DE_CAIXA && atual.length <= MAX_CAIXAS) {
      melhoresCombinacoes.push({
        caixas: [...atual],     // As caixas que formam a combinação.
        totalCap,               // Capacidade total da combinação.
        ociosidade: totalCap - target, // Ociosidade (capacidade não utilizada).
        tipos: new Set([...tipos]),     // Tipos únicos de caixas na combinação.
        originalTarget: target // Adiciona a quantidade original para uso na pontuação
      });
    }
    // Condição de parada para evitar recursão infinita ou desnecessária.
    if (totalCap >= target || i >= caixas.length) return;

    // Tenta incluir a caixa atual na combinação.
    combinar(
      target,
      i,
      [...atual, caixas[i]],
      totalCap + caixas[i].cap,
      new Set([...tipos, caixas[i].cap]),
      ociosidade
    );

    // Tenta não incluir a caixa atual e passa para a próxima.
    combinar(target, i + 1, atual, totalCap, tipos, ociosidade);
  }

  // Inicia o processo de combinação.
  combinar(qty, 0, [], 0, new Set(), 0);

  // --- Constantes de Pontuação ---
  const PENALTY_PER_BOX_TYPE = 10;
  const PENALTY_PER_BOX = 10;
  const PENALTY_PER_WASTED_ITEM = 1.5;
  const BONUS_SINGLE_BOX_TYPE = -10;
  const BONUS_FEW_TYPES_SMALL_DIFFERENCE = -6;
  const BONUS_SMALL_ORDER_GOOD_COMBINATION = -4;
  const PENALTY_MIXING_C7_TYPES = 1000;
  const PENALTY_C7_WITH_C1_OR_C6 = 50;
  const BONUS_C7_31_PERFECT_FIT = -20;
  const BONUS_C7_WITH_C3_OR_C2 = -5;

  /**
   * @description Atribui uma pontuação a uma combinação de caixas. O objetivo é ranquear
   * as combinações encontradas, onde um score menor representa uma combinação melhor.
   * A pontuação é calculada com base em um sistema de penalidades e bônus que reflete
   * as preferências de negócio (ex: minimizar desperdício, usar menos tipos de caixas, etc.).
   * @param {Object} comb - O objeto da combinação a ser pontuado.
   * @returns {number} - O score calculado para a combinação.
   */
  function pontuar(comb) {
    const target = comb.originalTarget; // Obtém a quantidade original para este cálculo
    const isPedidoPequeno = target < 60; // Define se é um pedido pequeno

    const tipos = Array.from(comb.tipos).sort((a, b) => b - a);
    const maior = tipos[0];
    const menor = tipos[tipos.length - 1];
    const diferenca = maior - menor;

    let score = 0;

    // --- Penalidades Base ---
    // 1. Penaliza por usar muitos tipos diferentes de caixas.
    //    Objetivo: Manter a simplicidade na coleta e montagem.
    score += comb.tipos.size * PENALTY_PER_BOX_TYPE;
    // 2. Penaliza pelo número total de caixas.
    //    Objetivo: Preferir combinações com menos caixas no total.
    score += comb.caixas.length * PENALTY_PER_BOX;
    // 3. Penaliza pela ociosidade (espaço não utilizado).
    //    Objetivo: Encontrar a combinação que melhor se ajusta à quantidade.
    score += comb.ociosidade * PENALTY_PER_WASTED_ITEM;

    // --- Bônus por Eficiência ---
    // 1. Concede um bônus se apenas um tipo de caixa for usado (muito eficiente).
    if (comb.tipos.size === 1) score += BONUS_SINGLE_BOX_TYPE;
    // 2. Concede um bônus se poucos tipos de caixas são usados e suas capacidades são próximas.
    else if (comb.tipos.size <= 2 && diferenca <= 6) score += BONUS_FEW_TYPES_SMALL_DIFFERENCE;

    // 3. Bônus adicional para pedidos pequenos que têm uma boa combinação.
    if (comb.totalCap >= target && isPedidoPequeno && diferenca <= 6) {
      score += BONUS_SMALL_ORDER_GOOD_COMBINATION;
    }

    // --- Regras de Negócio Específicas (Preferências do Usuário) ---
    let hasC7_30 = false;
    let hasC7_31 = false;
    let hasC1 = false;
    let hasC6 = false;
    let hasC3 = false;
    let hasC2 = false;

    comb.caixas.forEach(box => {
        if (box.type === 'C7_30') hasC7_30 = true;
        if (box.type === 'C7_31') hasC7_31 = true;
        if (box.type === 'C1') hasC1 = true;
        if (box.type === 'C6') hasC6 = true;
        if (box.type === 'C3') hasC3 = true;
        if (box.type === 'C2') hasC2 = true;
    });

    // 1. Penalidade muito alta para misturar os dois tipos de Caixa 7 (C7_30 e C7_31).
    //    Isso efetivamente proíbe essa combinação.
    if (hasC7_30 && hasC7_31) {
        score += PENALTY_MIXING_C7_TYPES;
    }

    // 2. Penaliza combinações que misturam Caixa 7 com as caixas menores C1 ou C6.
    if ((hasC7_30 || hasC7_31) && (hasC1 || hasC6)) {
        score += PENALTY_C7_WITH_C1_OR_C6;
    }

    // 3. Bônus significativo se a Caixa 7 de 31 itens resulta em um encaixe perfeito (sem ociosidade).
    if (hasC7_31 && comb.ociosidade === 0) {
        score += BONUS_C7_31_PERFECT_FIT;
    }

    // 4. Pequeno bônus para combinações que usam a Caixa 7 com as caixas médias C3 ou C2.
    if ((hasC7_30 || hasC7_31) && (hasC3 || hasC2) && !(hasC1 || hasC6)) {
        score += BONUS_C7_WITH_C3_OR_C2;
    }

    return score;
  }

  // Se nenhuma combinação for encontrada, retorna um objeto de fallback.
  if (melhoresCombinacoes.length === 0) {
      console.warn(`[getBoxCombination] Nenhuma combinação de caixas encontrada para quantidade: ${qty}.`);
      return {
        combination: {},
        wasted: qty,
        totalBoxes: 0,
        uniqueBoxTypesCount: 0,
        totalCapacity: 0
      };
  }

  // Ordena as combinações pela pontuação (menor score é melhor).
  melhoresCombinacoes.sort((a, b) => pontuar(a) - pontuar(b));
  const melhor = melhoresCombinacoes[0]; // A melhor combinação é a primeira após a ordenação.

  if (!melhor) {
    console.error("[getBoxCombination] 'melhor' combinação é indefinida após o sort. Quantidade:", qty);
    return { combination: {}, wasted: qty, totalBoxes: 0, uniqueBoxTypesCount: 0, totalCapacity: 0 };
  }

  // Conta a ocorrência de cada tipo de caixa na melhor combinação.
  const counts = {};
  melhor.caixas.forEach(box => {
    // Usar o id da caixa, não o type, para a contagem final
    counts[box.id] = (counts[box.id] || 0) + 1;
  });

  // Retorna os detalhes da melhor combinação.
  return {
    combination: counts,
    wasted: melhor.ociosidade,
    totalBoxes: melhor.caixas.length,
    uniqueBoxTypesCount: melhor.tipos.size,
    totalCapacity: melhor.totalCap
  };
}
