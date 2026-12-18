# Plano de correções de UX/UI --- Vitrine Web

## Modo de execução: uma alteração por vez

**É obrigatório implementar somente uma etapa por execução.**

1. Leia todo o plano antes de começar.
2. Execute apenas a primeira etapa ainda não concluída.
3. Não implemente, antecipe ou modifique itens das próximas etapas.
4. Após implementar, execute os testes pertinentes à alteração.
5. Verifique se funcionalidades existentes continuam funcionando.
6. Apresente os arquivos modificados, o que foi alterado e os testes realizados.
7. Aguarde minha autorização explícita antes de iniciar a próxima etapa.

**Importante:** não considere a tarefa inteira concluída após finalizar uma etapa. Mantenha o restante do plano pendente para execução posterior.

Se encontrar um problema em outra etapa durante a implementação, apenas registre-o. Não o corrija sem autorização.

## Objetivo

Revisar e corrigir os problemas de experiência do usuário e consistência
visual identificados nas páginas públicas da Vitrine Web, preservando a
identidade visual, a arquitetura existente e todas as funcionalidades
que já funcionam.

Antes de implementar, inspecione o projeto e identifique os componentes,
layouts, rotas, regras de autenticação e estilos responsáveis por cada
comportamento. Evite duplicar lógica ou criar soluções isoladas quando
houver componentes compartilhados.

## 1. Header conforme o estado de autenticação e o perfil

Corrigir o header para que as opções exibidas correspondam ao estado
real da sessão e às permissões do usuário.

### Visitante não autenticado

-   Exibir somente as ações de autenticação: **Entrar** e
    **Cadastrar-se**.
-   Não exibir links ou atalhos para **Minhas compras**, **Carrinho** ou
    **Perfil** como se o visitante já tivesse uma conta autenticada.
-   Aplicar o mesmo comportamento em todas as páginas públicas,
    incluindo a página inicial, a página da loja e a página de produto.
-   Verificar também menus, navegação mobile, menu inferior e atalhos
    duplicados: não basta corrigir apenas o header desktop.

### Cliente autenticado

-   Exibir as opções pertinentes à conta do cliente, como **Minhas
    compras**, **Carrinho** e **Perfil**, conforme a estrutura atual do
    produto.

### Administrador autenticado

-   Disponibilizar o acesso **Painel do Admin**.

### Lojista autenticado

-   Disponibilizar o acesso **Dashboard**.

A identificação do perfil deve utilizar a sessão e as permissões reais
fornecidas pelo sistema. Não confiar em valores manipuláveis no cliente
para conceder acesso.

### Proteção das rotas

-   Garantir que páginas e ações privadas continuem protegidas no
    backend e/ou nas verificações de autorização já existentes.
-   Usuários não autenticados que tentarem acessar compras, perfil ou
    carrinho devem receber o fluxo de autenticação adequado, preservando
    o destino original quando esse comportamento já for suportado.
-   Não tratar a simples ocultação de links como mecanismo de segurança.
-   Não alterar permissões ou regras de negócio sem necessidade.

## 2. Melhorar o acesso ao contato comercial na página inicial

Na página inicial, tornar mais claro o caminho para quem deseja ter uma
vitrine ou entrar em contato com a equipe.

-   Manter o direcionamento já existente em **Quero minha vitrine**, que
    leva ao contato comercial.
-   Avaliar a hierarquia visual e a clareza desse CTA para que o
    visitante perceba facilmente como entrar em contato.
-   Incluir ou ajustar um acesso visível a **Contato** na navegação de
    visitantes, conforme descrito na seção de header.
-   Evitar inserir chamadas repetitivas ou poluir a página. Reaproveitar
    a rota de contato existente.

## 3. Recuperar o acabamento visual do banner da loja

Na página `/loja/:slug`, o banner atualmente ocupa a área de forma
excessiva e perdeu o acabamento visual anterior.

-   Recuperar o tratamento visual com uma moldura/respiro branco ao
    redor do banner, conforme o layout anterior da aplicação.
-   Evitar que o banner ocupe toda a vertical ou fique visualmente
    colado às bordas.
-   Definir dimensões e espaçamentos equilibrados, mantendo a proporção
    da imagem e evitando cortes ou distorções.
-   Garantir que o resultado seja responsivo em desktop, tablet e
    celular.
-   Não substituir nem modificar as imagens cadastradas pelas lojas.

## 4. Reorganizar o cabeçalho da página da loja

A composição atual apresenta uma faixa branca inferior desconectada do
banner, deixando a transição visual pouco harmoniosa. Reorganizar o
cabeçalho da página da loja para resolver esse problema.

### Estrutura desejada

-   Aumentar a altura/área útil do header para dar mais espaço e
    equilíbrio aos elementos.
-   No lado esquerdo do header, exibir links de acordo com o perfil:
    -   Visitante: **Entenda a Vitrine Web** e **Contato**.
    -   Administrador: **Painel do Admin**.
    -   Lojista: **Dashboard**.
-   Manter as ações de conta no lado direito, respeitando o estado de
    autenticação e as regras da seção 1.
-   Posicionar a logo da loja no centro da própria página, fora do
    header, conforme a composição desejada.
-   Eliminar a sensação de uma faixa branca solta entre o header e o
    banner. Integrar visualmente os elementos com espaçamentos, fundos e
    alinhamentos coerentes.
-   Preservar a identidade visual existente da Vitrine Web e da loja.

Não centralizar a logo da loja dentro do header: ela deve ficar
centralizada no conteúdo da página, abaixo/fora da área do cabeçalho,
conforme a estrutura visual pretendida.

## 5. Remover o texto "no Pix" junto aos preços

-   Remover a indicação textual **"no Pix"** exibida ao lado ou abaixo
    dos preços dos produtos.
-   Manter os valores dos produtos, sua formatação monetária e a
    hierarquia visual dos preços.
-   Não alterar os meios de pagamento cadastrados pela loja, nem remover
    informações de pagamento de outras áreas em que sejam necessárias.
-   Verificar os componentes compartilhados de preço para evitar que a
    indicação continue aparecendo em alguma listagem, card ou detalhe de
    produto.

## 6. Remover a rota duplicada `/loja/:slug/produtos`

Atualmente, `/loja/:slug` e `/loja/:slug/produtos` apresentam a mesma
finalidade e conteúdo de catálogo. A página principal da loja já deve
concentrar a apresentação da loja e seus produtos.

### Comportamento desejado

-   Manter `/loja/:slug` como rota única da página pública da loja,
    incluindo banner, identidade visual, categorias, catálogo, filtros,
    paginação, informações da loja e atendimento.
-   Remover a página/rota duplicada `/loja/:slug/produtos`.
-   Atualizar todos os links internos, botões, cards, logos e atalhos
    que atualmente direcionam para `/loja/:slug/produtos`, fazendo-os
    apontar para `/loja/:slug`.
-   Pesquisar referências à rota antiga em todo o projeto, não apenas
    nos componentes visíveis.
-   Para acessos externos ou favoritos que ainda utilizem a rota antiga,
    configurar redirecionamento para `/loja/:slug` quando viável com a
    infraestrutura de rotas atual, evitando erro 404.
-   Preservar filtros, categorias, paginação e demais funcionalidades do
    catálogo na rota principal.
-   Não remover nem confundir essa rota com a rota de detalhe de produto
    (`/produto/:id`).

## 7. Ajustar o layout da página de produto

Na página de detalhe do produto (`/produto/:id`), realizar somente os
ajustes de posicionamento abaixo:

-   Posicionar a logo da loja à esquerda.
-   Deslocar o bloco/conteúdo principal do produto um pouco mais para a
    direita, criando melhor distribuição horizontal entre a
    identificação da loja e as informações do produto.
-   Manter o restante do layout como está.

Não redesenhar a página, não alterar tamanhos, cores, tipografia,
imagens, ordem das informações, controles de quantidade, seleção de
tamanho ou botões. O pedido nessa tela é exclusivamente de
posicionamento, com ajuste responsivo para não prejudicar telas menores.

## 8. Consistência e responsividade

-   Aplicar os ajustes de forma consistente em todas as páginas e
    componentes compartilhados afetados.
-   Conferir desktop, tablet e mobile.
-   Evitar links duplicados, desalinhamentos, sobreposição, quebras de
    layout e barras/faixas visuais inesperadas.
-   Manter acessibilidade básica: links com nomes claros, foco visível,
    botões identificáveis e navegação por teclado.
-   Não introduzir dependências desnecessárias nem refatorar partes sem
    relação com os problemas descritos.

## 9. Validação obrigatória

Após implementar, validar manualmente e/ou por testes os cenários
abaixo:

1.  Visitante acessa a página inicial: vê **Entrar** e **Cadastrar-se**,
    sem **Minhas compras** ou **Carrinho** como opções de conta.
2.  Visitante acessa `/loja/:slug`: o header mantém as opções de
    visitante e a página apresenta o banner com moldura/respiro branco.
3.  Visitante acessa `/produto/:id`: o header mantém as opções de
    visitante; logo da loja fica à esquerda e o conteúdo do produto um
    pouco mais à direita.
4.  Cliente autenticado: opções de conta e acesso ao carrinho/compras
    aparecem conforme as regras atuais.
5.  Administrador autenticado: aparece **Painel do Admin**, com acesso
    protegido pelas permissões existentes.
6.  Lojista autenticado: aparece **Dashboard**, com acesso protegido
    pelas permissões existentes.
7.  Página inicial: CTA de contato comercial está claro e funcional.
8.  Preços dos produtos: não exibem mais o texto **"no Pix"**.
9.  A rota `/loja/:slug` concentra o catálogo e suas funcionalidades.
10. Links internos não apontam mais para `/loja/:slug/produtos`; acessos
    antigos são redirecionados quando aplicável.
11. Nenhuma funcionalidade existente de catálogo, busca, filtros,
    paginação, carrinho, autenticação ou atendimento foi quebrada.

## Restrições importantes

-   Não alterar regras de negócio, cálculos de preço, meios de
    pagamento, fluxo de pedidos ou permissões além do que foi
    explicitamente solicitado.
-   Não remover funcionalidades para contornar problemas de interface.
-   Não fazer mudanças visuais adicionais na página de produto além das
    duas alterações de posicionamento solicitadas.
-   Reutilizar componentes e padrões já existentes sempre que possível.
-   Se algum requisito entrar em conflito com a arquitetura atual,
    investigar e explicar o conflito antes de aplicar uma solução que
    possa quebrar funcionalidades.

## Entrega esperada

Implemente as correções no projeto e, ao concluir, apresente: - resumo
dos arquivos/componentes alterados; - descrição objetiva das mudanças
realizadas; - testes executados e respectivos resultados; - pontos que
não puderam ser implementados ou que dependem de decisão adicional.

Não considerar a tarefa concluída apenas por alterar a aparência:
verificar também rotas, autenticação, permissões e navegação.
