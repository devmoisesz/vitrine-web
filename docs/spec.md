# Reestruturar a navegação mobile global da Vitrine Web

## Objetivo

Implementar uma navegação mobile padronizada em todas as telas da Vitrine Web.

No mobile, o cabeçalho superior deve conter exclusivamente a logo da Vitrine Web, centralizada. Os acessos de navegação devem ficar em uma barra inferior fixa, com os itens exibidos dinamicamente conforme o estado de autenticação e o perfil do usuário.

**Essa alteração deve ser aplicada globalmente.**

## 1. Header mobile

- Manter somente a logo da Vitrine Web no cabeçalho.
- Centralizar horizontalmente a logo.
- Remover do header mobile os demais links, botões, ícones e ações de navegação.
- Preservar o funcionamento da logo, que deve continuar direcionando para a página inicial.
- Manter o visual limpo, com altura adequada e sem elementos desnecessários.

Essa alteração é exclusiva do mobile. O header desktop deve permanecer como está atualmente.

## 2. Barra de navegação inferior

Criar uma barra de navegação fixa na parte inferior da tela.

Características:
- Permanecer fixa durante a rolagem da página.
- Ocupar toda a largura disponível.
- Utilizar ícones e textos curtos para identificar cada opção.
- Manter espaçamento adequado entre os itens.
- Destacar visualmente a página ou seção atualmente selecionada, quando aplicável.
- Respeitar a área segura inferior dos dispositivos móveis (safe area).
- Ter aparência consistente com a identidade visual da Vitrine Web.

**Importante:** remover o ícone "Início" da barra inferior. A logo no header já cumpre a função de retornar à página inicial.

## 3. Navegação conforme o perfil do usuário

A barra inferior deve apresentar opções diferentes de acordo com a autenticação e o perfil.

### 3.1. Usuário não autenticado

Exibir somente:

- **Mais:** abrir um menu com os demais itens de navegação que já existem atualmente no sistema e que são pertinentes ao usuário não autenticado.

Não exibir:
- Perfil.
- Carrinho como item da barra inferior.
- Suas compras.
- Dashboard.
- Painel administrativo.

O menu "Mais" deve preservar os acessos existentes, como "Entenda a Vitrine Web" e "Contato", sem criar destinos novos.

### 3.2. Usuário autenticado — Cliente/usuário normal

Exibir três itens:

1. **Perfil:** reutilizar o comportamento atual do header. Ao clicar, deve abrir o mesmo menu de perfil que já existe, com suas respectivas seções e opções.
2. **Carrinho:** direcionar para a página do carrinho.
3. **Suas compras:** direcionar para a página de pedidos/compras do usuário.

Não simplificar nem remover as opções que já existem dentro do menu Perfil.

### 3.3. Usuário autenticado — Lojista

Exibir os mesmos itens do usuário normal, acrescentando:

4. **Dashboard:** direcionar para o painel do lojista.

O item Dashboard deve possuir um ícone apropriado que represente a área de gerenciamento da loja. Escolher um ícone intuitivo e consistente com os demais ícones da interface.

### 3.4. Usuário autenticado — Administrador

Exibir os mesmos itens do usuário normal, acrescentando:

4. **Painel:** direcionar para o painel administrativo.

Escolher um ícone que represente adequadamente o acesso administrativo.

**Atenção:** o Dashboard do lojista e o Painel administrativo são acessos diferentes. Cada um deve aparecer exclusivamente para o perfil correspondente.

## 4. Reutilização e comportamento

- Implementar a navegação como um componente global reutilizável.
- Identificar o estado de autenticação e o perfil do usuário utilizando os mecanismos já existentes no projeto.
- Não criar uma nova lógica de autenticação.
- Não duplicar o menu Perfil: reutilizar o comportamento e as opções que já existem no header.
- Utilizar as rotas existentes para Carrinho, Suas compras, Dashboard e Painel.
- Preservar as permissões e regras de acesso atuais.
- Não exibir opções administrativas ou de lojista para usuários sem o perfil correspondente.
- Evitar que a barra inferior apresente opções duplicadas.

## 5. Ajustes no conteúdo das páginas

Como a barra ficará fixa na parte inferior:

- Garantir que o conteúdo das páginas não fique escondido atrás dela.
- Adicionar o espaçamento inferior necessário ao layout global.
- Considerar páginas com formulários, botões, listagens, modais e outras áreas interativas.
- Garantir que o usuário consiga acessar o final do conteúdo e os últimos elementos de cada página.
- Evitar que a barra cubra botões importantes ou campos de formulário.

## 6. Responsividade

**Mobile:**
- Header somente com a logo.
- Barra de navegação fixa na parte inferior.
- Itens distribuídos de maneira equilibrada.
- Textos e ícones legíveis, sem sobreposição.
- Respeitar a safe area dos dispositivos.

**Desktop:**
- Preservar o header atual.
- Não exibir a barra inferior mobile.
- Não alterar a organização atual da navegação desktop.

**Tablet:**
- Avaliar os breakpoints existentes e aplicar o comportamento mobile ou desktop de maneira consistente, sem comprometer a usabilidade.

## 7. Validação obrigatória

Testar a navegação em diferentes situações:

- Usuário não autenticado.
- Cliente autenticado.
- Lojista autenticado.
- Administrador autenticado.

Verificar também:
- Navegação entre diferentes páginas.
- Abertura e funcionamento do menu Perfil.
- Redirecionamento para os painéis corretos.
- Funcionamento da barra durante a rolagem.
- Ausência de conteúdo escondido atrás da barra.
- Funcionamento em diferentes larguras de dispositivos móveis.
- Ausência de alterações indesejadas no desktop.

## 8. Restrições de execução

- Aplicar a mudança globalmente em todas as telas da Vitrine Web.
- Priorizar a reutilização dos componentes existentes.
- Não alterar regras de negócio, autenticação ou permissões.
- Não modificar rotas existentes sem necessidade.
- Não realizar melhorias adicionais fora do escopo.
- Não editar o `plan.md`.
- Não realizar commit automaticamente.

## 9. Entrega

Ao finalizar:
1. Apresentar os arquivos alterados.
2. Explicar como a navegação foi organizada.
3. Informar os perfis testados e os resultados.
4. Apresentar capturas de tela da navegação mobile para cada perfil, quando possível.
5. Aguardar minha aprovação antes de iniciar qualquer outra alteração.