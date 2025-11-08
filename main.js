// Constantes e Variáveis Globais
const orientadoresLabelsPreview = document.getElementById("orientadoresLabelsPreview"); // Onde as pré-visualizações das etiquetas serão exibidas
const printContainer = document.getElementById("printContainer"); // Container oculto para etiquetas de impressão
const alerta = document.getElementById("alerta");     // Elemento para exibir mensagens de alerta
const contador = document.getElementById("contador"); // Elemento para exibir o total de etiquetas geradas

// Formulário e Inputs
const cadastroForm = document.getElementById("cadastroForm");       // Formulário de cadastro de orientadores
const nomeInput = document.getElementById("nomeInput");           // Input para o nome do orientador
const areaInput = document.getElementById("areaInput");           // Input para a área do orientador
const quantidadeInput = document.getElementById("quantidadeInput"); // Input para a quantidade de itens
const uploadFileInput = document.getElementById("uploadFile");    // Input para upload de arquivo

// Botões
const limparDadosButton = document.getElementById("limparDadosButton");     // Botão para limpar todos os dados
const imprimirButton = document.getElementById("imprimirButton");         // Botão para imprimir todas as etiquetas

let orientadores = []; // Array que armazenará os objetos dos orientadores
let usedCombinationIndices = new Set(); // Conjunto para rastrear os índices das combinações de etiquetas já usadas

// --- Funções de Persistência de Dados (localStorage) ---
/**
 * @description Salva o array de orientadores no localStorage para persistir os dados entre sessões.
 */
function salvarOrientadores() {
  console.log("[salvarOrientadores] Salvando orientadores:", orientadores);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orientadores));
}

/**
 * @description Carrega os orientadores salvos no localStorage. Se houver dados corrompidos,
 * limpa o armazenamento para evitar erros.
 */
function carregarOrientadores() {
  console.log("[carregarOrientadores] Tentando carregar orientadores do localStorage.");
  const dadosSalvos = localStorage.getItem(STORAGE_KEY);
  if (dadosSalvos) {
    try {
      orientadores = JSON.parse(dadosSalvos);
      // Reconstroi o usedCombinationIndices a partir dos orientadores carregados
      usedCombinationIndices = new Set(orientadores.map(o => o.assignedCombinationIndex).filter(index => index !== undefined));
      console.log("[carregarOrientadores] Orientadores carregados:", orientadores);
      console.log("[carregarOrientadores] Índices de combinação usados:", usedCombinationIndices);
    } catch (e) {
      console.error("[carregarOrientadores] Erro ao carregar dados do localStorage:", e);
      mostrarAlerta("Erro ao carregar dados salvos. Pode ser necessário limpar os dados do site.", "erro");
      orientadores = []; // Limpa os dados se houver erro de parsing.
      usedCombinationIndices = new Set(); // Limpa também os índices usados.
      localStorage.removeItem(STORAGE_KEY); // Remove dados corrompidos.
    }
    updateLista(); // Atualiza a tabela com os dados carregados.
    displayOrientadoresLabelsPreview(); // Exibe as pré-visualizações.
  } else {
    orientadores = [];
    usedCombinationIndices = new Set();
    console.log("[carregarOrientadores] Nenhum dado salvo encontrado.");
  }
}

// --- Event Listeners ---
// Adiciona listeners para validar a entrada dos inputs.
nomeInput.addEventListener("input", () => {
  nomeInput.value = nomeInput.value.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ ]/g, ""); // Apenas letras e espaços
});
areaInput.addEventListener("input", () => {
  areaInput.value = areaInput.value.replace(/\D/g, ""); // Apenas dígitos
});
quantidadeInput.addEventListener("input", () => {
  quantidadeInput.value = quantidadeInput.value.replace(/\D/g, ""); // Apenas dígitos
});

// Adiciona listeners aos botões e formulário.
if (cadastroForm) {
    cadastroForm.addEventListener("submit", adicionarOrientador);
}
if (limparDadosButton) {
    limparDadosButton.addEventListener("click", limparDados);
}
if (imprimirButton) {
    imprimirButton.addEventListener("click", () => {
        generateAllLabelsForPrint(); // Gera todas as etiquetas para impressão
        window.print(); // Abre a caixa de diálogo de impressão.
    });
}
if (uploadFileInput) {
    uploadFileInput.addEventListener("change", handleFileUpload);
}

// Carrega os orientadores quando o DOM estiver completamente carregado.
document.addEventListener("DOMContentLoaded", () => {
  console.log("[DOMContentLoaded] DOM completamente carregado e parseado.");
  carregarOrientadores();
  displayOrientadoresLabelsPreview(); // Garante que as pré-visualizações sejam exibidas ao carregar.
});

// --- Funções Principais da Aplicação ---
/**
 * @description Adiciona um novo orientador à lista. Valida os dados, atribui uma combinação
 * de etiqueta única e calcula as caixas necessárias.
 * @param {Event} event - O evento do formulário (pode ser nulo se os dados vierem do upload).
 * @param {Object} dataFromUpload - Os dados do orientador vindos da planilha.
 */
function adicionarOrientador(event, dataFromUpload = null) {
  if (event) event.preventDefault(); // Previne o comportamento padrão do formulário (recarregar a página).
  console.log("[adicionarOrientador] Evento de submit capturado ou dados de upload.");

  let nome, area, quantidadeStr;

  if (dataFromUpload) {
    nome = dataFromUpload.nome;
    area = dataFromUpload.area;
    quantidadeStr = String(dataFromUpload.quantidade); // Garante que seja string para validação
  } else {
    nome = nomeInput.value.trim();
    area = areaInput.value.trim();
    quantidadeStr = quantidadeInput.value.trim();
  }

  const nomeRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ ]+$/;
  const numRegex = /^\d+$/;

  alerta.textContent = ""; // Limpa qualquer alerta anterior.
  alerta.className = "alerta";

  // Validação dos campos.
  if (!nome || !area || !quantidadeStr) {
    mostrarAlerta("Erro: Preencha todos os campos (Nome, Área, Quantidade).", "erro");
    return;
  }

  if (!nomeRegex.test(nome)) {
    mostrarAlerta("Erro: Nome inválido. Use apenas letras e espaços.", "erro");
    return;
  }

  if (!numRegex.test(area)) {
    mostrarAlerta("Erro: Área inválida. Use apenas números.", "erro");
    return;
  }

  const quantidade = parseInt(quantidadeStr, 10);
  if (isNaN(quantidade) || quantidade <= 0) {
    mostrarAlerta("Erro: Quantidade inválida. Use apenas números inteiros maiores que zero.", "erro");
    return;
  }

  // Verifica se o orientador já existe.
  if (orientadores.some(o => o.nome.toLowerCase() === nome.toLowerCase())) {
    mostrarAlerta("Atenção: Este nome de orientador já foi adicionado.", "aviso");
    return;
  }

  // --- Lógica para atribuir uma etiqueta única ---
  const combinacoesDisponiveis = etiquetasAvancadasConfig;
  let assignedCombinationIndex = -1;

  // Encontra o próximo índice de combinação disponível
  for (let i = 0; i < combinacoesDisponiveis.length; i++) {
      if (!usedCombinationIndices.has(i)) {
          assignedCombinationIndex = i;
          break;
      }
  }

  if (assignedCombinationIndex === -1) {
      mostrarAlerta("Não há mais combinações de etiquetas visuais únicas disponíveis. Limpe os dados ou remova orientadores para liberar combinações.", "erro");
      return;
  }

  // Calcula a combinação de caixas para a quantidade informada.
  const boxCombinationResult = getBoxCombination(quantidade);
  console.log("[adicionarOrientador] Resultado da combinação de caixas:", boxCombinationResult);

  // Verifica se a combinação foi bem-sucedida antes de adicionar o orientador.
  if (Object.keys(boxCombinationResult.combination).length === 0 && quantidade > 0) {
    mostrarAlerta(`Não foi possível determinar as caixas para ${nome} com quantidade ${quantidade}. Orientador não adicionado.`, "erro");
    return;
  }

  // Cria o novo objeto orientador.
  const novoOrientador = {
    nome,
    area,
    quantidade,
    caixas: boxCombinationResult.combination,
    ociosidade: boxCombinationResult.wasted,
    totalCaixas: boxCombinationResult.totalBoxes,
    tiposUnicosCaixas: boxCombinationResult.uniqueBoxTypesCount,
    capacidadeTotalGerada: boxCombinationResult.totalCapacity,
    assignedCombinationIndex: assignedCombinationIndex // Atribui o índice da combinação única
  };

  orientadores.push(novoOrientador); // Adiciona o novo orientador ao array.
  usedCombinationIndices.add(assignedCombinationIndex); // Marca a combinação como usada.
  salvarOrientadores();             // Salva os dados no localStorage.
  updateLista();                    // Atualiza a tabela de orientadores.
  displayOrientadoresLabelsPreview(); // Atualiza as pré-visualizações das etiquetas.
  mostrarAlerta("Orientador adicionado com sucesso!", "sucesso"); // Exibe mensagem de sucesso.
  if (!dataFromUpload) { // Limpa o formulário apenas se não for um upload
    cadastroForm.reset();             // Limpa o formulário.
    nomeInput.focus();                // Coloca o foco de volta no campo nome.
  }
}

/**
 * @description Limpa todos os dados da aplicação (orientadores, etiquetas usadas) após confirmação do usuário.
 */
function limparDados() {
  console.log("[limparDados] Limpando todos os dados e etiquetas.");
  showCustomConfirm("Tem certeza que deseja limpar TODOS os dados e etiquetas? Esta ação é irreversível.", () => {
    orientadores = []; // Limpa o array de orientadores.
    usedCombinationIndices = new Set(); // Limpa também os índices usados.
    salvarOrientadores(); // Salva o estado vazio no localStorage.
    updateLista(); // Atualiza a tabela.
    displayOrientadoresLabelsPreview(); // Limpa e atualiza as pré-visualizações.
    // Adicionado: Limpa também o container de impressão
    printContainer.innerHTML = "";
    contador.textContent = ""; // Limpa o contador.
    mostrarAlerta("Todos os dados e etiquetas foram limpos.", "info");
  });
}

// --- Funções de Upload de Planilha ---
/**
 * @description Processa o upload de um arquivo de planilha (.xlsx/.xls). Lê os dados,
 * valida as informações de cada linha e adiciona os orientadores à lista.
 * @param {Event} event - O evento de mudança do input de arquivo.
 */
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) {
        mostrarAlerta("Nenhum arquivo selecionado.", "aviso");
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const json = XLSX.utils.sheet_to_json(worksheet);

            console.log("[handleFileUpload] Dados da planilha lidos:", json);

            if (json.length === 0) {
                mostrarAlerta("A planilha está vazia ou não contém dados válidos.", "aviso");
                return;
            }

            let orientadoresAdicionados = 0;
            let errosUpload = [];

            json.forEach((row, index) => {
                const nome = row["Nome"] || row["nome"] || "";
                const area = row["Área"] || row["area"] || "";
                const quantidade = row["Quantidade"] || row["quantidade"] || "";

                // Validação básica dos dados da linha da planilha
                if (!nome || !area || !quantidade || isNaN(parseInt(quantidade, 10)) || parseInt(quantidade, 10) <= 0) {
                    errosUpload.push(`Linha ${index + 2}: Dados inválidos (Nome: "${nome}", Área: "${area}", Quantidade: "${quantidade}").`);
                    return; // Pula esta linha
                }

                // Adiciona o orientador, passando os dados diretamente
                // A função adicionarOrientador já lida com validação de duplicidade e cálculo de caixas
                const tempOrientadoresLength = orientadores.length;
                adicionarOrientador(null, { nome: String(nome).trim(), area: String(area).trim(), quantidade: String(quantidade).trim() });

                // Verifica se o orientador foi realmente adicionado (não era duplicado, etc.)
                if (orientadores.length > tempOrientadoresLength) {
                    orientadoresAdicionados++;
                }
            });

            salvarOrientadores();
            updateLista();
            displayOrientadoresLabelsPreview();

            if (orientadoresAdicionados > 0) {
                mostrarAlerta(`Planilha carregada com sucesso! ${orientadoresAdicionados} orientadores adicionados.`, "sucesso");
            } else if (errosUpload.length > 0) {
                mostrarAlerta(`Nenhum orientador válido encontrado na planilha. Erros: ${errosUpload.join("; ")}`, "erro");
            } else {
                mostrarAlerta("Nenhum novo orientador foi adicionado da planilha (possíveis duplicatas ou dados inválidos).", "aviso");
            }

            if (errosUpload.length > 0) {
                console.warn("[handleFileUpload] Erros durante o processamento da planilha:", errosUpload);
            }

        } catch (error) {
            console.error("[handleFileUpload] Erro ao processar a planilha:", error);
            mostrarAlerta("Erro ao ler ou processar a planilha. Verifique o formato do arquivo.", "erro");
        } finally {
            event.target.value = ''; // Limpa o input file para permitir o upload do mesmo arquivo novamente
        }
    };
    reader.readAsArrayBuffer(file);
}
