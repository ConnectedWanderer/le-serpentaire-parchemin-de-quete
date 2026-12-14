import { mount } from "svelte";
import App from "./App.svelte";
import "./app.css";
import { setupServiceWorker } from "./serviceWorker";

await setupServiceWorker();

const target = document.getElementById("app");
if (!target) {
  throw new Error("Élément racine introuvable.");
}

mount(App, { target });
