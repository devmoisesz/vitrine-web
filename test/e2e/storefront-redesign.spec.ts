import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const bannerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300"><rect width="1200" height="300" fill="#000"/><text x="600" y="230" fill="#fff" font-family="Georgia,serif" font-size="190" text-anchor="middle">Linha</text></svg>`;
const storeLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="56" fill="#000"/><text x="56" y="67" fill="#fff" font-family="Georgia,serif" font-size="27" text-anchor="middle">Linha</text></svg>`;

test.beforeEach(async ({ request }) => {
  await request.post("http://127.0.0.1:4101/__reset");
});

test("storefront header, search and banner match responsive layout", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "mobile";
  const initialWidth = isMobile ? 591 : 1440;
  const initialHeight = isMobile ? 1280 : 1100;
  await page.setViewportSize({ width: initialWidth, height: initialHeight });

  await page.route("**/api/catalog/store/loja-a", async route => {
    const response = await route.fetch();
    const profile = await response.json();
    profile.banner_url = "http://127.0.0.1:4101/storefront-banner.svg";
    profile.logo_url = "http://127.0.0.1:4101/storefront-logo.svg";
    await route.fulfill({ response, json: profile });
  });
  await page.route("**/storefront-banner.svg", route =>
    route.fulfill({ contentType: "image/svg+xml", body: bannerSvg }),
  );
  await page.route("**/storefront-logo.svg", route =>
    route.fulfill({ contentType: "image/svg+xml", body: storeLogoSvg }),
  );

  await page.goto("/loja/loja-a", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Loja de teste A", exact: true })).toBeVisible();
  const search = page.getByRole("textbox", { name: "Buscar produtos nesta loja" });
  await expect(search).toBeVisible();

  const banner = page.locator('[data-slot="store-products-bar"] > div').first();
  const logo = page.locator('[data-slot="store-logo"]');
  const bannerBox = await banner.boundingBox();
  const logoBox = await logo.boundingBox();
  expect(bannerBox).not.toBeNull();
  expect(logoBox).not.toBeNull();
  await banner.locator("img").evaluate(image => (image as HTMLImageElement).decode());
  await logo.locator("img").evaluate(image => (image as HTMLImageElement).decode());

  if (isMobile) {
    const header = page.locator('[data-slot="mobile-store-platform-bar"]');
    const actions = page.locator('nav[aria-label="Atalhos da loja"]');
    await expect(header).toHaveCSS("height", "84px");
    await expect(header.getByRole("link")).toHaveCount(1);
    await expect(header.locator("img")).toBeVisible();
    await expect(header.getByRole("link", { name: "Vitrine Web" })).toHaveAttribute("href", "/");
    const brandBox = await header.getByRole("link", { name: "Vitrine Web" }).boundingBox();
    expect(brandBox).not.toBeNull();
    expect(Math.abs(brandBox!.x + brandBox!.width / 2 - initialWidth / 2)).toBeLessThanOrEqual(1);
    expect(Math.abs(brandBox!.y + brandBox!.height / 2 - 42)).toBeLessThanOrEqual(1);
    for (const label of ["Entenda a Vitrine Web", "Contato", "Entrar", "Cadastrar-se"]) {
      await expect(actions.getByRole("link", { name: label })).toBeVisible();
    }
    await expect(actions.getByRole("link", { name: "Entenda a Vitrine Web" })).toHaveAttribute("href", "/sobre");
    await expect(actions.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "/contato");
    await expect(actions.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", /\/login\?redirect=/);
    await expect(actions.getByRole("link", { name: "Cadastrar-se" })).toHaveAttribute("href", /\/cadastro\?redirect=/);
    expect(Math.abs(bannerBox!.width / initialWidth - 0.92)).toBeLessThan(0.01);
    expect(Math.abs(bannerBox!.width / bannerBox!.height - 4)).toBeLessThan(0.03);
    expect(Math.abs(logoBox!.width - 112)).toBeLessThanOrEqual(1);
    expect(Math.abs((bannerBox!.y + bannerBox!.height) - (logoBox!.y + logoBox!.height / 2))).toBeLessThanOrEqual(1);
    await mkdir("test-results", { recursive: true });
    await page.screenshot({ path: join("test-results", "storefront-redesign-mobile.png"), scale: "css" });

    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } else {
    const header = page.locator('[data-slot="store-platform-bar"]');
    const brand = header.getByRole("link", { name: "Vitrine Web", exact: true });
    await expect(header).toHaveCSS("height", "112px");
    await expect(header.getByRole("link", { name: "Entenda a Vitrine Web" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Contato" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Entrar" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Cadastrar-se" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Entenda a Vitrine Web" })).toHaveAttribute("href", "/sobre");
    await expect(header.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "/contato");
    await expect(header.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", /\/login\?redirect=/);
    await expect(header.getByRole("link", { name: "Cadastrar-se" })).toHaveAttribute("href", /\/cadastro\?redirect=/);
    await expect(header.getByRole("searchbox")).toHaveCount(0);
    await expect(header.getByRole("button", { name: "Abrir busca" })).toHaveCount(0);
    const brandBox = await brand.boundingBox();
    expect(brandBox).not.toBeNull();
    await expect(brand).toHaveAttribute("href", "/");
    expect(Math.abs(brandBox!.x + brandBox!.width / 2 - initialWidth / 2)).toBeLessThanOrEqual(1);
    expect(Math.abs(bannerBox!.width - Math.min(initialWidth * 0.98, 1600))).toBeLessThanOrEqual(1);
    expect(bannerBox!.height).toBe(280);
    expect(Math.abs((bannerBox!.y + bannerBox!.height) - (logoBox!.y + logoBox!.height / 2))).toBeLessThanOrEqual(1);
    await mkdir("test-results", { recursive: true });
    await page.screenshot({ path: join("test-results", "storefront-redesign-desktop.png"), scale: "css" });

    await page.setViewportSize({ width: 768, height: 1024 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const tabletBanner = await banner.boundingBox();
    expect(tabletBanner?.height).toBeGreaterThanOrEqual(160);
    expect(tabletBanner?.height).toBeLessThanOrEqual(210);
    const tabletBrand = await brand.boundingBox();
    expect(tabletBrand).not.toBeNull();
    expect(Math.abs(tabletBrand!.x + tabletBrand!.width / 2 - 384)).toBeLessThanOrEqual(1);
  }

  await search.fill("Produto da loja A");
  await expect(page).toHaveURL(/name=Produto\+da\+loja\+A/);
  await expect(page.getByText("Produto da loja A", { exact: true })).toBeVisible();
});
