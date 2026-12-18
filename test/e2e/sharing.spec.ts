import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ request }) => {
  await request.post("http://127.0.0.1:4101/__reset");
});

async function grantClipboard(page: Page) {
  await page.context().grantPermissions(
    ["clipboard-read", "clipboard-write"],
    { origin: "http://127.0.0.1:3100" },
  );
}

async function verifyShareActions(
  page: Page,
  buttonName: string,
  expectedPath: string,
  expectedMessage: string,
) {
  await page.getByRole("button", { name: buttonName }).click();

  const whatsapp = page.getByRole("menuitem", { name: "Compartilhar pelo WhatsApp" });
  await expect(whatsapp).toBeVisible();
  await expect(whatsapp).toHaveAttribute("target", "_blank");
  const whatsappHref = await whatsapp.getAttribute("href");
  expect(whatsappHref).not.toBeNull();

  await page.getByRole("menuitem", { name: "Copiar link" }).click();
  await expect(page.getByText("Link copiado!", { exact: true })).toBeVisible();

  const copiedUrl = await page.evaluate(() => navigator.clipboard.readText());
  const publicUrl = new URL(copiedUrl);
  expect(publicUrl.protocol).toBe("https:");
  expect(publicUrl.hostname).not.toBe("localhost");
  expect(publicUrl.hostname).not.toBe("127.0.0.1");
  expect(publicUrl.pathname).toBe(expectedPath);

  const whatsappUrl = new URL(whatsappHref!);
  expect(whatsappUrl.origin).toBe("https://wa.me");
  expect(whatsappUrl.searchParams.get("text")).toBe(`${expectedMessage}\n${copiedUrl}`);
}

test("public store and product share their own links on desktop and mobile", async ({ page }) => {
  await grantClipboard(page);
  await page.goto("/loja/loja-a", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Loja de teste A", exact: true })).toBeVisible();
  await verifyShareActions(
    page,
    "Compartilhar loja",
    "/loja/loja-a",
    "Confira a loja Loja de teste A na Vitrine Web.",
  );

  await page.goto("/produto/product-a", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Produto da loja A", exact: true })).toBeVisible();
  await verifyShareActions(
    page,
    "Compartilhar produto",
    "/produto/product-a",
    "Confira este produto: Produto da loja A na Vitrine Web.",
  );
});

test("merchant dashboard shares the store from the authenticated profile", async ({ page }) => {
  await grantClipboard(page);
  await page.goto("/login?redirect=/painel");
  await page.getByLabel("E-mail", { exact: true }).fill("owner@example.test");
  await page.getByLabel("Senha", { exact: true }).fill("test12345");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL(/\/painel\/?$/);
  await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();
  await verifyShareActions(
    page,
    "Compartilhar loja",
    "/loja/loja-a",
    "Confira a loja Loja de teste A na Vitrine Web.",
  );
});

test("copy failure is announced to the visitor", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async () => { throw new Error("Clipboard permission denied"); } },
    });
  });
  await page.goto("/loja/loja-a", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Compartilhar loja" }).click();
  await page.getByRole("menuitem", { name: "Copiar link" }).click();
  await expect(page.getByText("Não foi possível copiar o link.", { exact: true })).toBeVisible();
});
