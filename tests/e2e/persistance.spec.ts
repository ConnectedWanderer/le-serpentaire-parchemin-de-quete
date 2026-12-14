import { expect, test } from "@playwright/test";
import { openParchment, toggleSection } from "./helpers";

test("une modification est conservée après rechargement", async ({ page }) => {
  await openParchment(page);
  await toggleSection(page, "Équipements d'assassin");
  await page
    .getByRole("button", { name: "Ajouter 10 pièces de bourse" })
    .click();
  await expect(
    page
      .getByRole("group", { name: "Bourse" })
      .getByText("10", { exact: true }),
  ).toBeVisible();

  await page.reload();
  await toggleSection(page, "Équipements d'assassin");
  await expect(
    page
      .getByRole("group", { name: "Bourse" })
      .getByText("10", { exact: true }),
  ).toBeVisible();
});

test("la bourse est écrêtée : 92 +10 donne 100 et 8 −10 donne 0", async ({
  page,
}) => {
  await openParchment(page);
  await toggleSection(page, "Équipements d'assassin");
  const group = page.getByRole("group", { name: "Bourse" });

  for (let index = 0; index < 9; index += 1) {
    await page
      .getByRole("button", { name: "Ajouter 10 pièces de bourse" })
      .click();
  }
  for (let index = 0; index < 2; index += 1) {
    await page
      .getByRole("button", { name: "Ajouter 1 pièce de bourse" })
      .click();
  }
  await expect(group.getByText("92", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Ajouter 10 pièces de bourse" })
    .click();
  await expect(group.getByText("100", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ajouter 10 pièces de bourse" }),
  ).toBeDisabled();

  for (let index = 0; index < 9; index += 1) {
    await page
      .getByRole("button", { name: "Retirer 10 pièces de bourse" })
      .click();
  }
  for (let index = 0; index < 2; index += 1) {
    await page
      .getByRole("button", { name: "Retirer 1 pièce de bourse" })
      .click();
  }
  await expect(group.getByText("8", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Retirer 10 pièces de bourse" })
    .click();
  await expect(group.getByText("0", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Retirer 10 pièces de bourse" }),
  ).toBeDisabled();
});
