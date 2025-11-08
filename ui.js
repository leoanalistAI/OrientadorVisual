// --- Funções de Alerta ---
/**
 * @description Exibe uma mensagem de alerta temporária na tela para feedback do usuário.
 * @param {string} mensagem - A mensagem a ser exibida.
 * @param {string} tipo - O tipo de alerta ('sucesso', 'erro', 'aviso', 'info'), que define sua cor.
 */
function mostrarAlerta(mensagem, tipo = "info") {
  console.log(`[mostrarAlerta] Mensagem: ${mensagem}, Tipo: ${tipo}`);
  alerta.textContent = mensagem;
  alerta.className = "alerta"; // Reseta as classes para aplicar a nova.
  if (tipo === "sucesso") {
    alerta.classList.add("sucesso");
  } else if (tipo === "erro") {
    alerta.classList.add("erro");
  } else if (tipo === "aviso") {
    alerta.classList.add("aviso");
  } else if (tipo === "info") {
    alerta.classList.add("info");
  }
  // Remove o alerta após 3 segundos, exceto se for um erro.
  if (tipo !== "erro") {
    setTimeout(() => {
      alerta.textContent = "";
      alerta.className = "alerta"; // Limpa as classes para esconder o alerta.
    }, 3000);
  }
}

/**
 * @description Atualiza a tabela HTML que exibe a lista de orientadores, refletindo
 * o estado atual do array `orientadores`.
 */
function updateLista() {
  console.log("[updateLista] Atualizando a lista de orientadores na tabela.");
  const tbody = document.querySelector("#listaOrientadores tbody");
  tbody.innerHTML = ""; // Limpa o corpo da tabela.

  if (orientadores.length === 0) {
    console.log("[updateLista] Nenhum orientador para exibir na lista.");
    const row = tbody.insertRow();
    const cell = row.insertCell(0);
    cell.colSpan = 5; // Abrange todas as colunas.
    cell.textContent = "Nenhum orientador cadastrado.";
    cell.style.textAlign = "center";
    return;
  }

  // Preenche a tabela com os dados dos orientadores.
  orientadores.forEach((orientador, index) => {
    const row = tbody.insertRow(); // Cria uma nova linha.
    row.insertCell(0).textContent = orientador.nome;
    row.insertCell(1).textContent = orientador.area;
    row.insertCell(2).textContent = orientador.quantidade;

    // Formata a exibição das caixas (ex: "2x C7, 1x C3").
    const caixasFormatadas = Object.entries(orientador.caixas)
      .map(([id, count]) => `${count}x C${id}`)
      .join(", ");
    row.insertCell(3).textContent = caixasFormatadas;

    // Adiciona o botão de exclusão.
    const actionsCell = row.insertCell(4);
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Excluir";
    deleteButton.classList.add("delete-button");
    deleteButton.onclick = () => {
      console.log(`[updateLista] Tentando excluir orientador: ${orientador.nome} (índice: ${index})`);
      showCustomConfirm("Tem certeza que deseja excluir este orientador?", () => {
        // Libera o índice da combinação de etiqueta antes de remover o orientador
        if (orientadores[index] && orientadores[index].assignedCombinationIndex !== undefined) {
            usedCombinationIndices.delete(orientadores[index].assignedCombinationIndex);
            console.log(`[updateLista] Combinação de etiqueta ${orientadores[index].assignedCombinationIndex} liberada.`);
        }
        orientadores.splice(index, 1); // Remove o orientador do array.
        salvarOrientadores();          // Salva as alterações.
        updateLista();                 // Atualiza a tabela.
        displayOrientadoresLabelsPreview(); // Atualiza as pré-visualizações.
        mostrarAlerta("Orientador excluído.", "info");
      });
    };
    actionsCell.appendChild(deleteButton);
  });
  console.log("[updateLista] Lista de orientadores atualizada com sucesso.");
}

// --- Funções para Pré-visualização e Impressão de Etiquetas ---

/**
 * @description Renderiza as pré-visualizações das etiquetas para cada orientador na tela principal.
 */
function displayOrientadoresLabelsPreview() {
    console.log("[displayOrientadoresLabelsPreview] Atualizando as pré-visualizações das etiquetas.");
    orientadoresLabelsPreview.innerHTML = ""; // Limpa o container de pré-visualizações.

    if (orientadores.length === 0) {
        orientadoresLabelsPreview.innerHTML = '<p class="placeholder-text">Adicione orientadores para ver as pré-visualizações das etiquetas.</p>';
        contador.textContent = "Total de orientadores: 0";
        return;
    }

    const combinacoesDisponiveis = etiquetasAvancadasConfig;
    if (!combinacoesDisponiveis || combinacoesDisponiveis.length === 0) {
        console.error("[displayOrientadoresLabelsPreview] Erro: Nenhuma combinação de etiqueta avançada disponível.");
        orientadoresLabelsPreview.innerHTML = '<p class="placeholder-text">Erro na configuração das etiquetas visuais.</p>';
        return;
    }

    orientadores.forEach(orientador => {
        const { assignedCombinationIndex } = orientador;

        // Pega a combinação de etiqueta atribuída a este orientador.
        const combinacaoSelecionada = combinacoesDisponiveis[assignedCombinationIndex];

        if (!combinacaoSelecionada) {
            console.warn(`[displayOrientadoresLabelsPreview] Orientador ${orientador.nome} tem um índice de combinação inválido (${assignedCombinationIndex}). Pulando.`);
            return;
        }

        // Desenha o card da pré-visualização, passando o objeto orientador completo
        desenharCard(orientador, combinacaoSelecionada, orientadoresLabelsPreview);
    });
    contador.textContent = `Total de orientadores: ${orientadores.length}`;
}

/**
 * @description Prepara o conteúdo para impressão, gerando uma etiqueta de orientação
 * para cada orientador em um container oculto que só é exibido na hora de imprimir.
 */
function generateAllLabelsForPrint() {
  console.log("[generateAllLabelsForPrint] Iniciando geração de todas as etiquetas para impressão (orientação).");
  printContainer.innerHTML = ""; // Limpa o container de impressão.

  if (orientadores.length === 0) {
    mostrarAlerta("Nenhum orientador para gerar etiquetas de impressão.", "aviso");
    return;
  }

  const combinacoesDisponiveis = etiquetasAvancadasConfig;
  if (!combinacoesDisponiveis || combinacoesDisponiveis.length === 0) {
      console.error("[generateAllLabelsForPrint] Erro: Nenhuma combinação de etiqueta avançada disponível.");
      mostrarAlerta("Erro ao carregar configurações de etiquetas visuais para impressão.", "erro");
      return;
  }
  const totalCombinacoes = combinacoesDisponiveis.length;
  console.log(`[generateAllLabelsForPrint] Total de combinações disponíveis: ${totalCombinacoes}`);

  let contadorEtiquetasGeradas = 0;

  orientadores.forEach(orientador => {
    const { caixas, assignedCombinationIndex } = orientador;
    console.log(`[generateAllLabelsForPrint] Processando orientador: ${orientador.nome}`);

    if (!caixas || Object.keys(caixas).length === 0) {
      console.warn(`[generateAllLabelsForPrint] Orientador ${orientador.nome} não possui caixas definidas ou válidas. Pulando.`);
      return;
    }

    // Pega a combinação de etiqueta atribuída a este orientador.
    const combinacaoSelecionada = combinacoesDisponiveis[assignedCombinationIndex];
    if (!combinacaoSelecionada) {
        console.error(`[generateAllLabelsForPrint] Erro: Combinação de etiqueta não encontrada para o índice ${assignedCombinationIndex} do orientador ${orientador.nome}.`);
        return;
    }

    // Gera APENAS UMA ETIQUETA de exemplo para este orientador na impressão.
    // Usamos o primeiro caixaId encontrado para o retângulo branco, se aplicável.
    const firstCaixaId = Object.keys(caixas)[0];
    desenharCard(orientador, combinacaoSelecionada, printContainer, firstCaixaId);
    contadorEtiquetasGeradas++;
  });

  console.log(`[generateAllLabelsForPrint] Geração de etiquetas para impressão concluída. Total: ${contadorEtiquetasGeradas}`);
}

/**
 * @description Cria e desenha um card de etiqueta (com cabeçalho, corpo visual e rodapé)
 * para um orientador específico e o anexa a um container (seja de pré-visualização ou impressão).
 * @param {Object} orientador - O objeto completo do orientador.
 * @param {Array} combinacao - A configuração da etiqueta visual a ser desenhada.
 * @param {HTMLElement} targetContainer - O elemento HTML onde o card será inserido.
 * @param {string|null} specificCaixaId - (Opcional) O ID da caixa a ser exibido na etiqueta.
 */
function desenharCard(orientador, combinacao, targetContainer, specificCaixaId = null) {
  console.log(`--- [desenharCard] INÍCIO para ${orientador.nome}, Combinação:`, combinacao, "---");

  const card = document.createElement("div");
  card.classList.add("card");
  console.log("[desenharCard] Card criado.");

  const header = document.createElement("div");
  header.classList.add("header");
  header.innerHTML = `<span class="nome">${orientador.nome}</span><span class="area">${orientador.area}</span>`;
  console.log("[desenharCard] Header criado:", header.innerHTML);

  const etiquetaDiv = document.createElement("div");
  etiquetaDiv.classList.add("etiqueta");
  console.log("[desenharCard] Div de etiqueta criada.");

  // Adiciona os componentes visuais da combinação à etiqueta.
  combinacao.forEach(comp => {
    const el = document.createElement("div");
    el.classList.add(comp.formato);
    el.style.backgroundColor = comp.cor;
    if (comp.pos) el.classList.add(comp.pos);
    if (comp.zIndex) el.style.zIndex = comp.zIndex;
    if (comp.classe) el.classList.add(comp.classe);

    // Se for um retângulo branco, remove a atribuição do texto (número da caixa)
    if (comp.classe === "retangulo-branco") {
      // Anteriormente: el.textContent = specificCaixaId || Object.keys(orientador.caixas)[0];
      // Apenas mantém o elemento vazio para a forma e cor brancas, sem o número.
      el.style.color = "black"; // Mantém a cor do texto para o caso de algum conteúdo ser adicionado futuramente
      el.style.display = "flex";
      el.style.justifyContent = "center";
      el.style.alignItems = "center";
      el.style.fontWeight = "bold";
      el.style.fontSize = "1.2em";
    }
    etiquetaDiv.appendChild(el);
    console.log(`[desenharCard] Elemento de etiqueta adicionado: Formato=${comp.formato}, Cor=${comp.cor}, Posição=${comp.pos || 'nenhuma'}`);
  });

  const footer = document.createElement("div");
  footer.classList.add("footer");
  // Formata as informações de quantidade e caixas para o rodapé
  const caixasFormatadas = Object.entries(orientador.caixas)
      .map(([id, count]) => `${count}x C${id}`)
      .join(", ");
  footer.innerHTML = `
    <span class="quantidade-volume">Volume: ${orientador.quantidade} itens</span>
    <span class="caixas-info">Caixas: ${caixasFormatadas}</span>
    <span class="total-caixas">Total de Caixas: ${orientador.totalCaixas}</span>
  `;
  console.log("[desenharCard] Footer criado:", footer.innerHTML);

  // Adiciona as partes ao card.
  card.appendChild(header);
  card.appendChild(etiquetaDiv);
  card.appendChild(footer);
  console.log("[desenharCard] Header, etiquetaDiv e footer adicionados ao card.");

  targetContainer.appendChild(card); // Adiciona o card ao container especificado.
  console.log("[desenharCard] Card final adicionado ao container principal.");
  console.log(`--- [desenharCard] FIM para ${orientador.nome} ---`);
}

/**
 * @description Exibe um modal de confirmação customizado para ações destrutivas,
 * como limpar dados ou excluir um orientador.
 * @param {string} message - A mensagem a ser exibida no modal.
 * @param {Function} onConfirm - A função de callback a ser executada se o usuário confirmar.
 */
function showCustomConfirm(message, onConfirm) {
  // Cria um elemento div para o modal
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  `;

  // Cria o conteúdo do modal
  const modalContent = document.createElement('div');
  modalContent.style.cssText = `
    background-color: #34495e;
    padding: 30px;
    border-radius: 10px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    text-align: center;
    color: #ecf0f1;
    max-width: 400px;
    width: 90%;
  `;

  const messageText = document.createElement('p');
  messageText.textContent = message;
  messageText.style.cssText = `
    margin-bottom: 25px;
    font-size: 1.1em;
    line-height: 1.5;
  `;

  const buttonContainer = document.createElement('div');
  buttonContainer.style.cssText = `
    display: flex;
    justify-content: center;
    gap: 15px;
  `;

  const confirmBtn = document.createElement('button');
  confirmBtn.textContent = 'Confirmar';
  confirmBtn.style.cssText = `
    background-color: #2ecc71;
    color: white;
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 1em;
    transition: background-color 0.3s ease;
  `;
  confirmBtn.onmouseover = () => confirmBtn.style.backgroundColor = '#27ae60';
  confirmBtn.onmouseout = () => confirmBtn.style.backgroundColor = '#2ecc71';

  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = 'Cancelar';
  cancelBtn.style.cssText = `
    background-color: #e74c3c;
    color: white;
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 1em;
    transition: background-color 0.3s ease;
  `;
  cancelBtn.onmouseover = () => cancelBtn.style.backgroundColor = '#c0392b';
  cancelBtn.onmouseout = () => cancelBtn.style.backgroundColor = '#e74c3c';

  confirmBtn.onclick = () => {
    onConfirm();
    document.body.removeChild(modal);
  };

  cancelBtn.onclick = () => {
    document.body.removeChild(modal);
  };

  buttonContainer.appendChild(confirmBtn);
  buttonContainer.appendChild(cancelBtn);
  modalContent.appendChild(messageText);
  modalContent.appendChild(buttonContainer);
  modal.appendChild(modalContent);
  document.body.appendChild(modal);
}
