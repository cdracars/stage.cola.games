import { expect, test } from "@playwright/test";
import { open } from "./open";
import { nameOf, pages } from "./pages";

for (const address of pages) {
  test(`${address} looks the same`, async ({ page }) => {
    await open(page, address);

    await expect(page).toHaveScreenshot(`${nameOf(address)}.png`, {
      animations: "disabled",
      fullPage: true,
      maxDiffPixels: 50,
    });
  });
}
