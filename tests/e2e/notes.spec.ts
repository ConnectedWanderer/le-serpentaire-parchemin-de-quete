import { expect, test } from "@playwright/test";
import { openParchment, toggleSection } from "./helpers";

test("ajout, édition, réordonnancement, suppression et plafond", async ({
  page,
}) => {
  await openParchment(page);
  await toggleSection(page, "Notes");

  await page.getByRole("button", { name: "Nouvelle note" }).click();
  await page.getByLabel("Titre de la nouvelle note").fill("Forêt");
  await page.getByLabel("Contenu de la nouvelle note").fill("Bleue");
  await page.getByRole("button", { name: "Ajouter" }).click();

  const titre = page.getByLabel("Titre de la note");
  await expect(titre).toHaveValue("Forêt");

  await titre.fill("");
  await titre.fill("Clairière bleue");
  await titre.press("Tab");
  await page.reload();
  await toggleSection(page, "Notes");
  await expect(page.getByLabel("Titre de la note")).toHaveValue(
    "Clairière bleue",
  );

  await page.getByRole("button", { name: "Déplier la note" }).click();
  const contenu = page.getByLabel("Contenu de la note");
  await contenu.fill("Ligne 1\nLigne 2");
  await contenu.press("Tab");
  await page.reload();
  await toggleSection(page, "Notes");
  await page.getByRole("button", { name: "Déplier la note" }).click();
  await expect(page.getByLabel("Contenu de la note")).toHaveValue(
    "Ligne 1\nLigne 2",
  );

  await page.getByRole("button", { name: "Nouvelle note" }).click();
  await page.getByLabel("Titre de la nouvelle note").fill("Deuxième");
  await page.getByRole("button", { name: "Ajouter" }).click();
  await expect(page.getByLabel("Titre de la note")).toHaveCount(2);

  await page.getByRole("button", { name: "Monter la note" }).nth(1).click();
  await expect(page.getByLabel("Titre de la note").first()).toHaveValue(
    "Deuxième",
  );

  await page.getByRole("button", { name: "Supprimer la note" }).first().click();
  await expect(page.getByLabel("Titre de la note")).toHaveCount(1);

  for (let index = 0; index < 9; index += 1) {
    await page.getByRole("button", { name: "Nouvelle note" }).click();
    await page
      .getByLabel("Titre de la nouvelle note")
      .fill(`Note ${index + 1}`);
    await page.getByRole("button", { name: "Ajouter" }).click();
    await expect(page.getByLabel("Titre de la nouvelle note")).toHaveCount(0);
  }
  await expect(page.getByLabel("Titre de la note")).toHaveCount(10);
  await expect(
    page.getByRole("button", { name: "Nouvelle note" }),
  ).toBeDisabled();
});
