import { expect, test } from "@playwright/test";
import {
  exportContent,
  importBuffer,
  openCreation,
  openParchment,
  toggleSection,
} from "./helpers";

test("chip aux transitions, badge seul après rechargement et import", async ({
  page,
}) => {
  await openParchment(page);
  await toggleSection(page, "Capacités");

  const decrease = page.getByRole("button", {
    name: "Diminuer la Vigueur actuelle",
  });
  for (let index = 0; index < 15; index += 1) {
    await decrease.click();
  }
  await expect(decrease).toBeDisabled();
  await expect(page.getByRole("status")).toContainText("Vigueur à 0 — Mort");
  await page.getByRole("button", { name: "Fermer le message de mort" }).click();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByText("Mort").first()).toBeVisible();

  await page.reload();
  await toggleSection(page, "Capacités");
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByText("Mort").first()).toBeVisible();

  await toggleSection(page, "Sauvegarde et remise à zéro");
  const exported = await exportContent(page);
  await page
    .getByRole("button", { name: "Nouvelle partie", exact: true })
    .click();
  await page.getByRole("button", { name: "Effacer et recommencer" }).click();
  await openCreation(page);

  await importBuffer(page, "mort.json", exported);
  await expect(page.getByRole("button", { name: /^Capacités/ })).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByText("Mort").first()).toBeVisible();

  await toggleSection(page, "Capacités");
  await expect(
    page.getByRole("button", { name: "Diminuer la Vigueur actuelle" }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Augmenter la Vigueur actuelle" })
    .click();
  await expect(page.getByRole("status")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Diminuer la Vigueur actuelle" })
    .click();
  await expect(page.getByRole("status")).toContainText("Vigueur à 0 — Mort");
});

test("un modificateur qui écrête la Vigueur à 0 affiche la chip", async ({
  page,
}) => {
  await openParchment(page);
  await toggleSection(page, "Capacités");
  for (let index = 0; index < 15; index += 1) {
    await page
      .getByRole("button", { name: "Diminuer la Vigueur actuelle" })
      .click();
  }
  await page.getByRole("button", { name: "Fermer le message de mort" }).click();
  for (let index = 0; index < 15; index += 1) {
    await page
      .getByRole("button", { name: "Augmenter la Vigueur actuelle" })
      .click();
  }
  await expect(page.getByRole("status")).toHaveCount(0);
  for (let index = 0; index < 15; index += 1) {
    await page
      .getByRole("button", {
        name: "Diminuer le modificateur de Vigueur",
      })
      .click();
  }
  await expect(page.getByRole("status")).toContainText("Vigueur à 0 — Mort");
});
