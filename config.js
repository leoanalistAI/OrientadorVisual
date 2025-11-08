// --- Configuração das Caixas ---
/**
 * @description Define as caixas disponíveis para o cálculo de combinações.
 * Cada objeto de caixa contém:
 * - `id`: O identificador numérico da caixa (ex: 7 para "Caixa 7").
 * - `cap`: A capacidade de itens que a caixa pode armazenar.
 * - `type`: Um identificador de string único para diferenciar caixas com o mesmo `id`
 *   mas capacidades diferentes (ex: 'C7_30' vs. 'C7_31'), usado na lógica de pontuação.
 * O array é ordenado em ordem decrescente de capacidade para otimizar o algoritmo de combinação.
 */
const CAIXAS_CONFIG = [
  { id: 7, cap: 30, type: 'C7_30' }, // Caixa 7 padrão
  { id: 3, cap: 24, type: 'C3' },
  { id: 2, cap: 12, type: 'C2' },
  { id: 1, cap: 5, type: 'C1' },
  { id: 6, cap: 2, type: 'C6' },
  { id: 7, cap: 31, type: 'C7_31' } // Caixa 7 com capacidade de 31 (para otimização específica)
].sort((a, b) => b.cap - a.cap);

// --- Chave de Armazenamento ---
/**
 * @description Define a chave usada para salvar e carregar os dados dos orientadores
 * no `localStorage` do navegador. Isso garante que os dados da aplicação sejam
 * persistidos entre as sessões.
 */
const STORAGE_KEY = "orientadoresData"; // Chave para armazenar dados no localStorage
