import { expect, test } from "@playwright/test";
import { openCreation } from "./helpers";

test("l'application reste fonctionnelle hors ligne", async ({
  page,
  context,
}) => {
  await openCreation(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Création du personnage" }),
  ).toBeVisible();
  await context.setOffline(false);
});
