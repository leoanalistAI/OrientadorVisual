# Gestão Visual de Orientadores

## Visão Geral

Este sistema foi desenvolvido para a equipe de logística, com o objetivo de otimizar a gestão visual de caixas para CDs (Centros de Distribuição) e Orientadores. A aplicação calcula a combinação ideal de caixas para um determinado volume de itens, atribui uma etiqueta visual única a cada orientador e facilita a impressão dessas etiquetas, agilizando o processo de separação e organização.

## Funcionalidades

- **Cadastro Rápido:** Permite adicionar orientadores individualmente, informando nome, área e a quantidade de itens.
- **Upload de Planilha:** Oferece a opção de carregar um arquivo `.xlsx` ou `.xls` com uma lista de orientadores, automatizando o cadastro em lote.
- **Cálculo de Caixas:** O sistema determina a melhor combinação de caixas para cada orientador com base no volume, minimizando o desperdício.
- **Etiquetas Visuais:** Cada orientador recebe uma etiqueta única, composta por formas e cores, facilitando a identificação rápida no centro de distribuição.
- **Impressão em Lote:** Gera todas as etiquetas em um formato otimizado para impressão, prontas para serem afixadas nas caixas.
- **Persistência de Dados:** As informações são salvas localmente no navegador, permitindo que você continue de onde parou.

## Como Usar

1.  **Adicionar um Orientador:**
    - Preencha os campos "Nome do orientador", "Área" e "Quantidade de itens".
    - Clique em "Adicionar". O orientador aparecerá na lista e uma pré-visualização da sua etiqueta será exibida.

2.  **Carregar uma Planilha:**
    - Clique no botão "Carregar Planilha (.xlsx/.xls)".
    - Selecione um arquivo com as colunas "Nome", "Área" e "Quantidade".
    - Os dados serão carregados automaticamente no sistema.

3.  **Gerenciar a Lista:**
    - A tabela principal mostra todos os orientadores cadastrados, a quantidade de itens e as caixas atribuídas.
    - Você pode excluir um orientador clicando no botão "Excluir".

4.  **Imprimir Etiquetas:**
    - Após cadastrar todos os orientadores, clique em "Imprimir Todas as Etiquetas".
    - Uma página de impressão será gerada com todas as etiquetas, prontas para serem impressas e utilizadas.

5.  **Limpar Dados:**
    - Para remover todos os orientadores e recomeçar, clique em "Limpar Todos os Dados".
