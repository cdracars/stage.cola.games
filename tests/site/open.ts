import type { Page } from "@playwright/test";

export const isLocal = (url: string) => new URL(url).hostname === "127.0.0.1";

/** Opens a page with every folding section open, and returns the files it couldn't load. */
export async function open(page: Page, address: string): Promise<string[]> {
  const missing: string[] = [];
  page.on("response", (response) => {
    if (response.status() >= 400) missing.push(new URL(response.url()).pathname);
  });
  await page.route(
    (url) => !isLocal(url.href),
    (route) => route.abort(),
  );

  await page.goto(address, { waitUntil: "networkidle" });
  for (const heading of await page.locator("main h3.cursor-pointer").all()) {
    await heading.click();
  }
  await page.evaluate(() => document.fonts.ready);
  return missing;
}
