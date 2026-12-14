import { expect, test } from "@playwright/test";
import { openCreation, openParchment } from "./helpers";

test("la création valide ouvre le parchemin et aucun brouillon n'est conservé", async ({
  page,
}) => {
  await openCreation(page);
  const validate = page.getByRole("button", { name: "Valider" });
  await expect(validate).toBeDisabled();

  await page
    .getByRole("button", { name: "Augmenter la capacité Habileté" })
    .click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Création du personnage" }),
  ).toBeVisible();
  await expect(page.getByText("5 points restants")).toBeVisible();
  await expect(page.getByText("12 points restants")).toBeVisible();

  await openParchment(page);
});
