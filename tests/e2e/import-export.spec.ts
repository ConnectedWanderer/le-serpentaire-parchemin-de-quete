import { expect, test } from "@playwright/test";
import {
  exportContent,
  importBuffer,
  openCreation,
  openParchment,
  toggleSection,
} from "./helpers";

test("export puis import depuis l'écran 0 restitue le parchemin", async ({
  page,
}) => {
  await openParchment(page);
  await toggleSection(page, "Équipements d'assassin");
  for (let index = 0; index < 4; index += 1) {
    await page
      .getByRole("button", { name: "Ajouter 10 pièces de bourse" })
      .click();
  }
  await page.getByRole("button", { name: "Ajouter 1 pièce de bourse" }).click();
  await page.getByRole("button", { name: "Ajouter 1 pièce de bourse" }).click();

  await toggleSection(page, "Sauvegarde et remise à zéro");
  const exported = await exportContent(page);
  const envelope = JSON.parse(exported) as {
    app: string;
    schemaVersion: number;
    data: { equipement: { bourse: number } };
  };
  expect(envelope.app).toBe("serpentaire-parchemin");
  expect(envelope.schemaVersion).toBe(2);
  expect(envelope.data.equipement.bourse).toBe(42);

  await page
    .getByRole("button", { name: "Nouvelle partie", exact: true })
    .click();
  await page.getByRole("button", { name: "Effacer et recommencer" }).click();
  await openCreation(page);

  await importBuffer(page, "parchemin.json", exported);
  await expect(page.getByRole("button", { name: /^Capacités/ })).toBeVisible();
  await toggleSection(page, "Équipements d'assassin");
  await expect(
    page
      .getByRole("group", { name: "Bourse" })
      .getByText("42", { exact: true }),
  ).toBeVisible();
});

test("un import invalide affiche une erreur et conserve l'état", async ({
  page,
}) => {
  await openCreation(page);
  await importBuffer(page, "invalide.json", "{pas du json");
  await expect(page.getByRole("alert")).toContainText(
    "Le fichier importé n'est pas un JSON valide.",
  );
  await expect(
    page.getByRole("heading", { name: "Création du personnage" }),
  ).toBeVisible();

  await openParchment(page);
  await toggleSection(page, "Sauvegarde et remise à zéro");
  await importBuffer(page, "invalide.json", "{pas du json");
  await page.getByRole("button", { name: "Remplacer" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Le fichier importé n'est pas un JSON valide.",
  );
  await toggleSection(page, "Capacités");
  await expect(page.getByText("Vigueur 15 / 15")).toBeVisible();
});
