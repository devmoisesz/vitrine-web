import { test, expect, type Page } from "@playwright/test";

test.beforeEach(async ({ request }) => { await request.post("http://127.0.0.1:4101/__reset"); });

async function login(page: Page, email = "customer@example.test") {
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  await page.getByLabel("Senha", { exact: true }).fill("test12345");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
}

test("discovery cards, accessible filters, URL state and legacy redirect", async ({ page }, info) => {
  await page.goto("/catalogo");
  await expect(page).toHaveURL(/\/lojas$/);
  await expect(page.getByRole("heading", { name: "Explorar lojas" })).toBeVisible();
  const desktopHeader = page.locator('[data-slot="store-platform-bar"]');
  const mobileHeader = page.locator('[data-slot="mobile-store-platform-bar"]');
  if (info.project.name === "mobile") {
    await expect(mobileHeader).toBeVisible();
    await expect(mobileHeader.getByRole("link", { name: "Vitrine Web" })).toBeVisible();
    await expect(mobileHeader.getByRole("link", { name: "Entrar" })).toBeVisible();
    await expect(mobileHeader.getByRole("link", { name: "Cadastrar-se" })).toBeVisible();
    await expect(mobileHeader.getByRole("searchbox")).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Navegação inferior" }).getByRole("button", { name: "Mais" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Buscar lojas pelo nome" })).toBeVisible();
  } else {
    await expect(desktopHeader).toBeVisible();
    await expect(desktopHeader.getByRole("link", { name: "Vitrine Web" })).toBeVisible();
    await expect(desktopHeader.getByRole("link", { name: "Entenda a Vitrine Web" })).toBeVisible();
    await expect(desktopHeader.getByRole("link", { name: "Contato" })).toBeVisible();
    await expect(desktopHeader.getByRole("link", { name: "Entrar" })).toBeVisible();
    await expect(desktopHeader.getByRole("link", { name: "Cadastrar-se" })).toBeVisible();
    await expect(desktopHeader.getByRole("searchbox")).toHaveCount(0);
    await expect(desktopHeader.getByRole("button", { name: "Abrir busca" })).toHaveCount(0);
  }
  await expect(page.locator("footer").getByRole("link", { name: "Contato" })).toBeVisible();
  const cards = page.locator('[data-slot="store-card"]');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText("FINAL DA DESCRIÇÃO.");
  await expect(cards.nth(1).locator("img")).toHaveCount(0);
  await expect(cards.nth(1).getByLabel("Segmentos da loja")).toHaveCount(0);
  await expect(cards.first().locator("img")).toHaveCSS("object-fit", "contain");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath("explorar-lojas.png"), fullPage: true });
  await page.goto("/lojas?page=2");
  await page.getByRole("button", { name: "Filtrar", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Filtrar lojas" });
  await expect(dialog).toBeVisible();
  const checkbox = dialog.getByRole("checkbox", { name: "Fitness", exact: true });
  await checkbox.focus();
  await page.keyboard.press("Space");
  await dialog.getByRole("checkbox", { name: "Cosméticos", exact: true }).check();
  await page.screenshot({ path: info.outputPath("filtrar-lojas.png"), fullPage: true });
  await dialog.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(page).toHaveURL(/segments=cosmeticos%2Cfitness$/);
  await expect(cards).toHaveCount(1);
  await page.getByRole("textbox", { name: "Buscar lojas pelo nome" }).fill("Loja de teste A");
  await expect(page).toHaveURL(/name=Loja\+de\+teste\+A&segments=/);
  await page.reload();
  await expect(cards).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Remover filtro Fitness" })).toBeVisible();
  await page.getByRole("button", { name: "Filtrar (2)" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Filtrar (2)" })).toBeFocused();
  await page.getByRole("button", { name: "Limpar tudo" }).click();
  await expect(cards).toHaveCount(2);
  await page.goBack();
  await expect(cards).toHaveCount(1);
});

test("commercial entry and per-store catalogues remain public and isolated", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Sua loja/ })).toBeVisible();
  if (info.project.name === "desktop") {
    const platformBar = page.locator('[data-slot="store-platform-bar"]');
    await expect(platformBar).toBeVisible();
    await expect(platformBar).toHaveCSS("background-color", "rgb(0, 0, 0)");
    await expect(platformBar.getByRole("link", { name: "Suas compras" })).toHaveAttribute("href", "/pedidos");
    await expect(platformBar.getByRole("link", { name: "Carrinho" })).toHaveAttribute("href", "/carrinho");
  }
  await page.goto("/loja/loja-a");
  await expect(page.getByText("Produto da loja A", { exact: true })).toBeVisible();
  await expect(page.getByText("Produto da loja B", { exact: true })).toHaveCount(0);
  await page.goto("/loja/loja-b");
  await expect(page.getByText("Produto da loja B", { exact: true })).toBeVisible();
  await expect(page.getByText("Produto da loja A", { exact: true })).toHaveCount(0);
  if (info.project.name === "desktop") {
    await expect(page.locator('[data-slot="store-platform-bar"]')).toBeVisible();
    await expect(page.locator('[data-slot="store-platform-bar"]')).toContainText("Vitrine Web");
    await expect(page.locator('[data-slot="store-platform-bar"]').getByRole("link", { name: "Suas compras" })).toHaveAttribute("href", "/pedidos");
    await expect(page.locator('[data-slot="store-platform-bar"]').getByRole("link", { name: "Carrinho" })).toHaveAttribute("href", "/carrinho");
    await expect(page.locator('[data-slot="store-products-bar"]')).toBeVisible();
  } else {
    const platformBar = page.locator('[data-slot="store-platform-bar"]');
    await expect(platformBar).toBeHidden();
  }
});

test("duplicate store products route is removed", async ({ page }) => {
  const response = await page.goto("/loja/loja-a/produtos");
  expect(response?.status()).toBe(404);
});

test("desktop account pages expose the profile and a return to the last store", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Desktop account navigation");
  await page.goto("/loja/loja-a");
  await expect(page.getByText("Produto da loja A", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("ultimaLojaVitrine")))
    .toBe("/loja/loja-a");

  await page.goto("/login?redirect=/carrinho");
  await login(page);
  await expect(page).toHaveURL(/\/carrinho$/);

  const platformBar = page.locator('[data-slot="store-platform-bar"]');
  await platformBar.getByRole("button", { name: "Abrir menu da conta" }).click();
  await expect(page.getByRole("menuitem", { name: "Meu perfil" })).toBeVisible();
  await page.getByRole("menuitem", { name: "Meu perfil" }).click();
  await expect(page).toHaveURL(/\/perfil$/);

  await page.goto("/carrinho");
  const backToStore = page.getByRole("link", { name: "Voltar para a loja" });
  await expect(backToStore).toHaveAttribute("href", "/lojas");
  await backToStore.click();
  await expect(page).toHaveURL(/\/loja\/loja-a$/);

  await page.goto("/pedidos");
  const backFromOrders = page.getByRole("link", { name: "Voltar para a loja" });
  await expect(backFromOrders).toHaveAttribute("href", "/lojas");
  await backFromOrders.click();
  await expect(page).toHaveURL(/\/loja\/loja-a$/);
});

test("product detail uses its owning store identity and links directly back to its catalog", async ({ page }, info) => {
  await page.goto("/produto/product-a");
  await expect(page.getByRole("heading", { name: "Produto da loja A" })).toBeVisible();
  const storeBanner = page.locator('[data-slot="store-product-banner"]');
  await expect(storeBanner).toContainText("Voltar ao catálogo");
  await expect(storeBanner).not.toContainText("Vitrine Web");
  if (info.project.name === "desktop") {
    await expect(page.locator('[data-slot="store-platform-bar"]')).toBeVisible();
    await expect(page.locator('[data-slot="store-platform-bar"]')).toContainText("Vitrine Web");
  } else {
    const platformBar = page.locator('[data-slot="store-platform-bar"]');
    await expect(platformBar).toBeHidden();
    await expect(storeBanner).toContainText("Loja de teste A");
    const mobileHeader = page.locator("header").filter({ has: page.getByRole("searchbox", { name: "Buscar em Loja de teste A" }) });
    await expect(mobileHeader.getByRole("link", { name: "Carrinho de compras" })).toHaveAttribute("href", "/carrinho");
    await expect(mobileHeader.getByRole("link", { name: "Minhas compras" })).toHaveAttribute("href", "/pedidos");
  }
  await expect(page.getByRole("img", { name: "Logo da Loja de teste A" })).toHaveCount(0);
  await expect(page.locator('[data-slot="store-product-logo"]')).toHaveCount(0);
  await expect(storeBanner)
    .toHaveCSS("background-color", "rgb(34, 34, 34)");
  await expect(page.getByRole("link", { name: "Loja de teste A" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Voltar ao catálogo" }))
    .toHaveAttribute("href", "/loja/loja-a");
  await page.getByRole("link", { name: "Voltar ao catálogo" }).click();
  await expect(page).toHaveURL(/\/loja\/loja-a$/);

  await page.goto("/produto/product-b");
  await expect(page.getByRole("heading", { name: "Produto da loja B" })).toBeVisible();
  await expect(page.getByRole("banner")).not.toContainText("Vitrine Web");
  await expect(page.getByRole("link", { name: "Voltar ao catálogo" }))
    .toHaveAttribute("href", "/loja/loja-b");
  await expect(page.getByRole("img", { name: "Logo da Loja de teste A" })).toHaveCount(0);

  if (info.project.name === "desktop") {
    await page.getByRole("button", { name: "Sobre a Vitrine Web" }).click();
    await expect(page.getByText("Feito por vitrine Web")).toBeVisible();
    await page.getByRole("menuitem", { name: "Empresas que usam a Vitrine Web" }).click();
  } else {
    const moreMenu = page.getByRole("navigation", { name: "Navegação inferior" });
    await moreMenu.getByRole("button", { name: "Mais" }).click();
    await page.getByRole("dialog", { name: "Mais opções" })
      .getByRole("link", { name: "Empresas que usam a Vitrine Web" }).click();
  }
  await expect(page).toHaveURL(/\/lojas$/);
});

test("product detail keeps the platform header visible while its product is loading", async ({ page }, info) => {
  let releaseRequest!: () => void;
  let markRequestStarted!: () => void;
  const waiting = new Promise<void>(resolve => { releaseRequest = resolve; });
  const requestStarted = new Promise<void>(resolve => { markRequestStarted = resolve; });
  await page.route("**/api/catalog/products/product-a", async route => {
    markRequestStarted();
    await waiting;
    await route.fulfill({ status: 404, contentType: "application/json", body: "{}" });
  });

  const navigation = page.goto("/produto/product-a");
  await requestStarted;
  if (info.project.name === "desktop") {
    await expect(page.locator('[data-slot="store-platform-bar"]')).toBeVisible();
    await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
  } else {
    await expect(page.locator('[data-slot="mobile-store-platform-bar"]').getByRole("link", { name: "Vitrine Web" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
  }

  releaseRequest();
  await navigation;
  await expect(page.locator("main h1")).toBeVisible();
  if (info.project.name === "desktop") {
    await expect(page.locator('[data-slot="store-platform-bar"]')).toBeVisible();
  } else {
    await expect(page.locator('[data-slot="mobile-store-platform-bar"]').getByRole("link", { name: "Vitrine Web" })).toBeVisible();
  }
});

test("mobile search focus is visible and the More dialog traps keyboard focus", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Mobile keyboard navigation");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/loja/loja-a");

  const search = page.getByRole("textbox", { name: "Buscar produtos nesta loja" });
  await expect(search).toBeVisible();
  await search.focus();
  await expect(search).toBeFocused();

  const moreButton = page.getByRole("button", { name: "Mais" });
  await moreButton.click();
  const drawer = page.locator("#more-options-dialog");
  await expect(drawer).toHaveAttribute("role", "dialog");
  await expect(drawer).toHaveAttribute("aria-modal", "true");
  const firstLink = drawer.getByRole("link", { name: "Empresas que usam a Vitrine Web" });
  await expect(firstLink).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(drawer.getByRole("link", { name: "Contato" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(firstLink).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(moreButton).toBeFocused();
});

test("storefront product grid adapts across mobile, tablet and desktop widths", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Responsive viewport coverage");
  await page.goto("/loja/loja-a");

  const grid = page.locator('[data-slot="product-grid"]');
  for (const [width, columns] of [[390, 2], [768, 2], [1024, 3], [1440, 4], [1920, 4]]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(grid).toBeVisible();
    if (width === 390) {
      const banner = await page.locator('[data-slot="store-products-bar"] > div').first().boundingBox();
      expect(banner?.height).toBe(144);
    }
    expect(await grid.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(" ").length))
      .toBe(columns);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test("mobile store products provide compact search, grid and More drawer", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile storefront layout");

  await page.goto("/");
  await page.setViewportSize({ width: 320, height: 844 });
  const authHeader = page.locator('[data-slot="mobile-store-platform-bar"]');
  const logoBox = await authHeader.getByRole("link", { name: "Vitrine Web" }).boundingBox();
  const loginLink = authHeader.getByRole("link", { name: "Entrar" });
  const register = authHeader.getByRole("link", { name: "Cadastrar-se" });
  const loginBox = await loginLink.boundingBox();
  const registerBox = await register.boundingBox();
  expect(logoBox && loginBox && registerBox && logoBox.x < loginBox.x && registerBox.x + registerBox.width <= 320).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(loginLink).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(loginLink).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(register).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(register).toHaveCSS("color", "rgb(0, 0, 0)");

  await page.setViewportSize({ width: 390, height: 844 });
  let bottomNav = page.getByRole("navigation", { name: "Navegação inferior" });
  await expect(bottomNav.getByRole("button", { name: "Mais" })).toBeVisible();
  await expect(bottomNav.getByRole("link", { name: "Início" })).toHaveCount(0);

  await page.goto("/loja/loja-a");

  const search = page.getByRole("textbox", { name: "Buscar produtos nesta loja" });
  await expect(search).toBeVisible();
  const mobileStoreHeader = page.locator('[data-slot="mobile-store-platform-bar"]');
  await expect(page.locator('[data-slot="store-platform-bar"]')).toBeHidden();
  await expect(mobileStoreHeader).toHaveCSS("position", "sticky");
  await expect(mobileStoreHeader).toHaveCSS("top", "0px");
  await expect(mobileStoreHeader.getByRole("link", { name: "Vitrine Web" })).toHaveAttribute("href", "/");
  await expect(mobileStoreHeader.getByRole("link", { name: "Entrar" })).toBeVisible();
  await expect(mobileStoreHeader.getByRole("link", { name: "Cadastrar-se" })).toBeVisible();
  await expect(mobileStoreHeader.getByRole("searchbox")).toHaveCount(0);
  const headerBox = await mobileStoreHeader.boundingBox();
  const bannerBox = await page.locator('[data-slot="store-products-bar"] > div').first().boundingBox();
  expect(headerBox && bannerBox && headerBox.y + headerBox.height <= bannerBox.y).toBe(true);
  await search.fill("Produto da loja A");
  await search.press("Enter");
  await expect(page).toHaveURL(/name=Produto\+da\+loja\+A/);
  await expect(page.getByText("Produto da loja A", { exact: true })).toBeVisible();
  await expect(page.getByText("Buscar produtos nesta loja")).toHaveCount(0);

  const grid = page.locator('[data-slot="product-grid"]');
  await expect(grid).toBeVisible();
  expect(await grid.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(" ").length)).toBe(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  bottomNav = page.getByRole("navigation", { name: "Navegação inferior" });
  await bottomNav.getByRole("button", { name: "Mais" }).click();
  const drawer = page.getByRole("dialog", { name: "Mais opções" });
  await expect(drawer.getByRole("link", { name: "Empresas que usam a Vitrine Web" })).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Entenda a Vitrine Web" })).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Contato" })).toBeVisible();
  await page.getByRole("button", { name: "Fechar menu" }).click({ position: { x: 195, y: 100 } });
  await expect(drawer).toHaveCount(0);

  await page.goto("/");
  const globalNav = page.getByRole("navigation", { name: "Navegação inferior" });
  await expect(globalNav).toBeVisible();
  await expect(globalNav.getByRole("button", { name: "Mais" })).toBeVisible();
  await page.goto("/sobre");
  await expect(page.getByRole("navigation", { name: "Navegação inferior" })).toBeVisible();

  await page.goto("/login?redirect=/loja/loja-a");
  await login(page, "admin@example.test");
  await expect(page).toHaveURL(/\/loja\/loja-a$/);
  await expect(
    page.getByRole("navigation", { name: "Navegação inferior" }).getByRole("link", { name: "Painel" }),
  ).toBeVisible();

  await page.goto("/perfil");
  await expect(page.locator('[data-slot="mobile-store-platform-bar"]')).toBeVisible();
  await expect(page.locator('[data-slot="mobile-store-platform-bar"]').getByRole("link", { name: "Vitrine Web" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navegação inferior" })).toBeVisible();
  await page.goto("/pedidos");
  await expect(page.locator('[data-slot="mobile-store-platform-bar"]')).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navegação inferior" })).toBeVisible();
});

test("mobile bottom navigation follows the authenticated profile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile profile navigation");
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/login");
  await login(page);
  await expect(page).toHaveURL(/\/lojas$/);
  let bottomNav = page.getByRole("navigation", { name: "Navegação inferior" });
  await expect(bottomNav.getByRole("button", { name: "Abrir menu da conta" })).toBeVisible();
  await expect(bottomNav.getByRole("link", { name: "Carrinho" })).toHaveAttribute("href", "/carrinho");
  await expect(bottomNav.getByRole("link", { name: "Suas compras" })).toHaveAttribute("href", "/pedidos");
  await expect(bottomNav.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
  await expect(bottomNav.getByRole("link", { name: "Painel" })).toHaveCount(0);

  await bottomNav.getByRole("button", { name: "Abrir menu da conta" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Meu perfil" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Meus pedidos" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Meus carrinhos" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Meus endereços" })).toBeVisible();
  await page.getByRole("menuitem", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/login");
  await login(page, "owner@example.test");
  await expect(page).toHaveURL(/\/painel$/);
  bottomNav = page.getByRole("navigation", { name: "Navegação inferior" });
  await expect(bottomNav.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/painel");
  await expect(bottomNav.getByRole("link", { name: "Painel" })).toHaveCount(0);
  await bottomNav.getByRole("button", { name: "Abrir menu da conta" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Dashboard" })).toBeVisible();
  await page.getByRole("menuitem", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/login");
  await login(page, "admin@example.test");
  await expect(page).toHaveURL(/\/admin$/);
  bottomNav = page.getByRole("navigation", { name: "Navegação inferior" });
  await expect(bottomNav.getByRole("link", { name: "Painel" })).toHaveAttribute("href", "/admin");
  await expect(bottomNav.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
  await bottomNav.getByRole("button", { name: "Abrir menu da conta" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Painel do Admin" })).toBeVisible();
});

test("discovery shows loading, empty results and a recoverable API error", async ({ page, request }) => {
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/catalog/stores?**", async route => { await waiting; await route.continue(); });
  await page.goto("/lojas");
  await expect(page.getByRole("status", { name: "Carregando lojas" })).toBeVisible();
  release();
  await expect(page.locator('[data-slot="store-card"]')).toHaveCount(2);
  await page.unroute("**/api/catalog/stores?**");
  await page.getByRole("textbox", { name: "Buscar lojas pelo nome" }).fill("Inexistente");
  await expect(page.getByText("Nenhuma loja encontrada para “Inexistente”.")).toBeVisible();
  await page.getByRole("button", { name: "Limpar busca e filtros" }).click();
  await expect(page.locator('[data-slot="store-card"]')).toHaveCount(2);
  await request.post("http://127.0.0.1:4101/__unavailable", { data: { value: true } });
  await page.reload();
  await expect(page.getByRole("alert").filter({ hasText: "Não foi possível carregar as lojas." })).toBeVisible();
  await request.post("http://127.0.0.1:4101/__unavailable", { data: { value: false } });
  await page.getByRole("button", { name: "Tentar novamente" }).click();
  await expect(page.locator('[data-slot="store-card"]')).toHaveCount(2);
});

for (const register of [false, true]) test(`returns to product after ${register ? "registration" : "login"} without an automatic cart action`, async ({ page, request }) => {
  await page.goto("/produto/product-a?from=campanha");
  await page.getByRole("button", { name: "M", exact: true }).click();
  await page.getByRole("button", { name: "Aumentar quantidade" }).click();
  await page.getByRole("button", { name: "Aumentar quantidade" }).click();
  await expect(page).toHaveURL(/size=M&quantity=3/);
  await page.getByRole("button", { name: "Adicionar ao carrinho", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?redirect=/);
  if (register) {
    await page.getByRole("link", { name: "Criar conta", exact: true }).click();
    await expect(page).toHaveURL(/\/cadastro\?redirect=/);
    await page.getByLabel("Nome completo").fill("Cliente de teste");
    await page.getByLabel("E-mail", { exact: true }).fill("new@example.test");
    await page.getByLabel("Senha", { exact: true }).fill("test12345");
    await page.getByLabel("Confirme sua senha").fill("test12345");
    await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  } else await login(page);
  await expect(page).toHaveURL(/\/produto\/product-a\?from=campanha&size=M&quantity=3$/);
  await expect(page.getByRole("heading", { name: "Produto da loja A" })).toBeVisible();
  const state = await (await request.get("http://127.0.0.1:4101/__state")).json();
  expect(state.calls.cart).toBe(0);
  expect(state.calls.accounts).toBe(register ? 1 : 0);
});

test("admin manages segments by name and store assignments while associated deletion is explained", async ({ page, request }) => {
  await page.goto("/login?redirect=/admin/segmentos");
  await login(page, "admin@example.test");
  await expect(page.getByRole("heading", { name: "Segmentos de lojas", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Excluir segmento Fitness", exact: true }).click();
  await page.getByRole("button", { name: "Excluir segmento", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "associado a lojas" })).toBeVisible();
  await expect(page.getByLabel("Slug", { exact: true })).toHaveCount(0);
  await page.getByLabel("Nome", { exact: true }).fill("Calçados");
  const creation = page.waitForRequest(req => req.url() === "http://127.0.0.1:4101/segments" && req.method() === "POST");
  await page.getByRole("button", { name: "Cadastrar segmento", exact: true }).click();
  expect((await creation).postDataJSON()).toEqual({ name: "Calçados" });
  await expect(page.getByRole("button", { name: "Editar segmento Calçados" })).toBeVisible();
  const created = (await (await request.get("http://127.0.0.1:4101/segments")).json()).find((segment: { name: string }) => segment.name === "Calçados");
  expect(created.slug).toBe("calcados");
  await page.getByRole("button", { name: "Editar segmento Calçados" }).click();
  await expect(page.getByLabel("Slug", { exact: true })).toHaveCount(0);
  await page.getByLabel("Nome", { exact: true }).fill("Sapatos");
  const edition = page.waitForRequest(req => req.url() === `http://127.0.0.1:4101/segments/${created.id}` && req.method() === "PUT");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  expect((await edition).postDataJSON()).toEqual({ name: "Sapatos" });
  await expect(page.getByRole("button", { name: "Editar segmento Sapatos" })).toBeVisible();
  await page.goto("/admin/lojas/loja-b/editar");
  await page.getByRole("checkbox", { name: "Fitness", exact: true }).check();
  await page.getByRole("checkbox", { name: "Cosméticos", exact: true }).check();
  await page.getByRole("button", { name: "Salvar segmentos", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Segmentos atualizados." })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Fitness", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Cosméticos", exact: true })).toBeChecked();
});
