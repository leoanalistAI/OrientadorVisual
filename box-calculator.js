// --- Lógica de Combinação de Caixas ---
// Calcula a melhor combinação de caixas para uma dada quantidade de itens.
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

  // Função para pontuar cada combinação, priorizando as melhores.
  // Um score menor indica uma combinação melhor.
  function pontuar(comb) {
    const target = comb.originalTarget; // Obtém a quantidade original para este cálculo
    const isPedidoPequeno = target < 60; // Define se é um pedido pequeno

    const tipos = Array.from(comb.tipos).sort((a, b) => b - a);
    const maior = tipos[0];
    const menor = tipos[tipos.length - 1];
    const diferenca = maior - menor;

    let score = 0;

    // Penalidades baseadas na complexidade e ociosidade.
    score += comb.tipos.size * PENALTY_PER_BOX_TYPE;
    score += comb.caixas.length * PENALTY_PER_BOX;
    score += comb.ociosidade * PENALTY_PER_WASTED_ITEM;

    // Bônus para combinações ideais.
    if (comb.tipos.size === 1) score += BONUS_SINGLE_BOX_TYPE;
    else if (comb.tipos.size <= 2 && diferenca <= 6) score += BONUS_FEW_TYPES_SMALL_DIFFERENCE;

    if (comb.totalCap >= target && isPedidoPequeno && diferenca <= 6) {
      score += BONUS_SMALL_ORDER_GOOD_COMBINATION;
    }

    // --- Novas regras de pontuação baseadas nas preferências do usuário ---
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

    // Penalizar misturar C7_30 e C7_31 na mesma combinação (muito indesejável)
    if (hasC7_30 && hasC7_31) {
        score += PENALTY_MIXING_C7_TYPES;
    }

    // Penalizar C7 (qualquer tipo) com C1 ou C6
    if ((hasC7_30 || hasC7_31) && (hasC1 || hasC6)) {
        score += PENALTY_C7_WITH_C1_OR_C6;
    }

    // Bônus forte para C7_31 se resultar em ajuste perfeito (ociosidade zero)
    if (hasC7_31 && comb.ociosidade === 0) {
        score += BONUS_C7_31_PERFECT_FIT;
    }

    // Pequeno bônus para C7 (qualquer tipo) com C3 ou C2, se não houver C1/C6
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
