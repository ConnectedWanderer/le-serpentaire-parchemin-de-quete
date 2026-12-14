import { registerSW } from "virtual:pwa-register";

/**
 * Enregistre le service worker en mode « prompt ».
 *
 * Au démarrage, une mise à jour déjà installée est activée avant que
 * l'application ne devienne interactive. Pendant une session, une mise à jour
 * détectée reste en attente : elle sera activée au lancement suivant, sans
 * rechargement au milieu d'une saisie.
 */
export async function setupServiceWorker(): Promise<void> {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  let updateSW: ((reloadPage?: boolean) => Promise<void>) | undefined;

  await new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };

    updateSW = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) {
          finish();
          return;
        }

        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => {
            if (!done) {
              window.location.reload();
            }
          },
          { once: true },
        );

        void registration
          .update()
          .then(() => {
            if (registration.waiting && updateSW) {
              void updateSW(true);
            } else {
              finish();
            }
          })
          .catch(finish);
      },
      onNeedRefresh() {
        // Mise à jour en attente : activation au prochain lancement uniquement.
      },
      onOfflineReady: finish,
      onRegisterError: finish,
    });

    // Ne bloque jamais le démarrage si l'enregistrement tarde.
    window.setTimeout(finish, 3000);
  });
}
