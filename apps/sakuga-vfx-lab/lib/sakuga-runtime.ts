import { SCRIPT_FILES, type ControlId } from "./catalog";
import type { SakugaTune } from "./tune";
import type { SakugaElement } from "@/types/sakuga";

const loaded = new Map<string, Promise<void>>();

function loadScript(src: string): Promise<void> {
  const existing = loaded.get(src);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const found = document.querySelector<HTMLScriptElement>(
      `script[data-sakuga-src="${src}"]`,
    );
    if (found) {
      if (found.dataset.loaded === "true") {
        resolve();
        return;
      }
      found.addEventListener("load", () => resolve(), { once: true });
      found.addEventListener(
        "error",
        () => reject(new Error(`无法加载 ${src}`)),
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.sakugaSrc = src;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true },
    );
    script.addEventListener(
      "error",
      () => reject(new Error(`无法加载 ${src}`)),
      { once: true },
    );
    document.head.appendChild(script);
  });

  loaded.set(src, promise);
  return promise;
}

export async function loadSakugaScripts(): Promise<void> {
  for (const file of SCRIPT_FILES) {
    await loadScript(`/sakuga-vfx/${file}`);
  }
  await Promise.all(
    SCRIPT_FILES.map((file) =>
      customElements.whenDefined(`sakuga-${file.replace(/\.js$/, "")}`),
    ),
  );
}

export function applyTune(tune: SakugaTune): void {
  const fx = window.SakugaFX;
  if (!fx) return;
  fx.tune.fxScale = tune.fxScale;
  fx.tune.stiffness = tune.stiffness;
  fx.tune.sfxSize = tune.sfxSize;
  fx.tune.onTwos = tune.onTwos;
  fx.applyTune();
}

function shadow(el: SakugaElement): ShadowRoot | null {
  return el.shadowRoot;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export async function replayControl(
  id: ControlId,
  el: SakugaElement | null,
): Promise<void> {
  if (!el) return;

  switch (id) {
    case "button":
      el.impact?.();
      return;
    case "toggle":
      el.flip?.();
      return;
    case "slider": {
      const input = shadow(el)?.querySelector("input");
      if (!input) return;
      const from = 12;
      const to = 88;
      input.value = String(from);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      for (let value = from; value <= to; value += 10) {
        input.value = String(value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        await wait(16);
      }
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }
    case "checkbox": {
      const input = shadow(el)?.querySelector("input");
      input?.click();
      return;
    }
    case "tabs": {
      const buttons = shadow(el)?.querySelectorAll<HTMLButtonElement>(
        "button[role=tab]",
      );
      if (!buttons?.length) return;
      const current = [...buttons].findIndex(
        (button) => button.getAttribute("aria-selected") === "true",
      );
      const next = (current + 1) % buttons.length;
      buttons[next]?.click();
      return;
    }
    case "hold-button":
      el.simulateCharge?.();
      return;
    case "star-rating":
      el.simulateFiveStar?.();
      return;
    case "segmented": {
      const buttons = shadow(el)?.querySelectorAll<HTMLButtonElement>("button");
      if (!buttons?.length) return;
      const current = [...buttons].findIndex(
        (button) => button.getAttribute("aria-pressed") === "true",
      );
      const next = (current + 1) % buttons.length;
      buttons[next]?.click();
      return;
    }
  }
}

export function resetControl(id: ControlId, el: SakugaElement | null): void {
  if (!el) return;
  switch (id) {
    case "toggle":
      el.checked = false;
      return;
    case "slider":
      el.value = 30;
      return;
    case "checkbox":
      el.checked = false;
      return;
    case "tabs":
      el.selected = 0;
      return;
    case "hold-button":
      el.reset?.();
      return;
    case "star-rating":
      el.rate?.(0, false);
      return;
    case "segmented":
      el.select?.(0);
      return;
    case "button":
      return;
  }
}
