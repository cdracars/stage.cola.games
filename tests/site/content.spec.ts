import { readdirSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { isLocal, open } from "./open";
import { nameOf, pages } from "./pages";

test("the site has exactly the pages we expect", () => {
  // Arrange
  const notFoundPages = ["/404/", "/_not-found/"];

  // Act
  const built = readdirSync("out", { recursive: true, encoding: "utf8" })
    .filter((file) => path.basename(file) === "index.html")
    .map((file) => `/${path.dirname(file).split(path.sep).join("/")}/`.replace("/./", "/"))
    .filter((address) => !notFoundPages.includes(address));

  // Assert
  expect(built.sort()).toEqual([...pages].sort());
});

for (const address of pages) {
  test(`${address} keeps its words and links`, async ({ page }) => {
    // Arrange
    await open(page, address);

    // Act
    const words = (await page.locator("body").innerText())
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const links = await page
      .locator("a[href]")
      .evaluateAll((all) =>
        all.map((a) => `${a.textContent?.trim() || "(picture)"} -> ${a.getAttribute("href")}`),
      );

    // Assert
    expect([...words, "", "Links:", ...links, ""].join("\n")).toMatchSnapshot(
      `${nameOf(address)}.txt`,
    );
  });

  test(`${address} has no broken links or missing files`, async ({ page, request }) => {
    // Arrange
    const missing = await open(page, address);
    const problems = missing.map((file) => `missing file: ${file}`);

    // Act
    const links = await page
      .locator("a[href]")
      .evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    for (const link of new Set(links)) {
      const url = new URL(link);
      if (url.protocol === "mailto:") {
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(url.pathname)) problems.push(`bad email: ${link}`);
      } else if (!isLocal(link)) {
        // Other people's sites aren't opened, so they can't turn this red.
        if (url.protocol !== "https:") problems.push(`not https: ${link}`);
      } else {
        const response = await request.get(link);
        if (!response.ok()) problems.push(`broken link: ${url.pathname}`);
        const id = decodeURIComponent(url.hash.slice(1));
        if (id && !(await response.text()).includes(`id="${id}"`)) {
          problems.push(`no such spot on the page: ${url.pathname}${url.hash}`);
        }
      }
    }

    // Assert
    expect(problems).toEqual([]);
  });
}

test("the phone menu opens and leads to the events page", async ({ page }) => {
  // Arrange
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/");

  // Act
  await page.getByRole("button", { name: "Open Menu" }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Events" }).click();

  // Assert
  await expect(page).toHaveURL("/events/");
  await expect(page.getByRole("heading", { name: "Event Schedule" })).toBeVisible();
});
