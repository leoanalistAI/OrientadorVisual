// Configuração das capacidades das caixas disponíveis, ordenadas da maior para a menor.
// Adicionado 'type' para diferenciar as variações da Caixa 7 e facilitar a pontuação.
const CAIXAS_CONFIG = [
  { id: 7, cap: 30, type: 'C7_30' }, // Caixa 7 padrão
  { id: 3, cap: 24, type: 'C3' },
  { id: 2, cap: 12, type: 'C2' },
  { id: 1, cap: 5, type: 'C1' },
  { id: 6, cap: 2, type: 'C6' },
  { id: 7, cap: 31, type: 'C7_31' } // Caixa 7 com capacidade de 31 (para otimização específica)
].sort((a, b) => b.cap - a.cap);

const STORAGE_KEY = "orientadoresData"; // Chave para armazenar dados no localStorage
