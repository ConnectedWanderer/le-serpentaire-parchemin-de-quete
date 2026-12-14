import { expect, test } from "@playwright/test";

test("un document corrompu ouvre l'écran d'erreur sans réinitialisation", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("serpentaire.parchemin", "{document corrompu");
  });
  await page.goto("./");
  await expect(
    page.getByRole("heading", {
      name: "Le parchemin n'a pas pu être chargé",
    }),
  ).toBeVisible();
  await expect(page.getByText(/illisible/)).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Télécharger le contenu brut" })
    .click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("parchemin-corrompu.json");

  await page
    .getByRole("button", { name: "Démarrer une nouvelle partie" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Création du personnage" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Valider" })).toBeDisabled();
});
