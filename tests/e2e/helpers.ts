import { expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const CAPACITES: ReadonlyArray<readonly [string, number]> = [
  ["Habileté", 2],
  ["Force", 2],
  ["Discrétion", 1],
];

const TALENTS = [
  "Savoir",
  "Équitation",
  "Tir",
  "Crochetage",
  "Mêlée",
  "Manipulation",
];

export async function openCreation(page: Page): Promise<void> {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Création du personnage" }),
  ).toBeVisible();
}

export async function openParchment(page: Page): Promise<void> {
  await openCreation(page);
  for (const [capacite, count] of CAPACITES) {
    for (let index = 0; index < count; index += 1) {
      await page
        .getByRole("button", { name: `Augmenter la capacité ${capacite}` })
        .click();
    }
  }
  for (const talent of TALENTS) {
    for (let index = 0; index < 2; index += 1) {
      await page
        .getByRole("button", { name: `Augmenter le talent ${talent}` })
        .click();
    }
  }
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.getByRole("button", { name: /^Capacités/ })).toBeVisible();
}

export async function toggleSection(page: Page, title: string): Promise<void> {
  const toggle = page.getByRole("button", {
    name: new RegExp(`^${title}`),
  });
  const expanded = await toggle.getAttribute("aria-expanded");
  if (expanded !== "true") {
    await toggle.click();
  }
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
}

export async function importBuffer(
  page: Page,
  name: string,
  content: string,
): Promise<void> {
  await page.locator('input[type="file"]').setInputFiles({
    name,
    mimeType: "application/json",
    buffer: Buffer.from(content, "utf8"),
  });
}

export async function exportContent(page: Page): Promise<string> {
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exporter le parchemin" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  if (!path) {
    throw new Error("Téléchargement sans fichier.");
  }
  return readFile(path, "utf8");
}
