export interface HudHandle {
  setLevel(n: number): void;
  onRestart(cb: () => void): void;
  onSkip(cb: () => void): void;
}

export function createHud(root: HTMLElement): HudHandle {
  root.innerHTML = `
    <div class="hud-top">
      <span class="hud-level" data-role="level">Level 1</span>
      <div class="hud-buttons">
        <button class="hud-btn" data-action="restart" aria-label="Restart level" title="Restart">↻</button>
        <button class="hud-btn" data-action="skip" aria-label="Skip level" title="Skip">⏭</button>
      </div>
    </div>
  `;

  const levelEl = root.querySelector<HTMLSpanElement>('[data-role="level"]');
  const restartBtn = root.querySelector<HTMLButtonElement>('[data-action="restart"]');
  const skipBtn = root.querySelector<HTMLButtonElement>('[data-action="skip"]');
  if (!levelEl || !restartBtn || !skipBtn) throw new Error('HUD elements missing');

  let onRestartCb: (() => void) | null = null;
  let onSkipCb: (() => void) | null = null;
  restartBtn.addEventListener('click', () => onRestartCb?.());
  skipBtn.addEventListener('click', () => onSkipCb?.());

  return {
    setLevel(n: number): void {
      levelEl.textContent = `Level ${n}`;
    },
    onRestart(cb: () => void): void {
      onRestartCb = cb;
    },
    onSkip(cb: () => void): void {
      onSkipCb = cb;
    },
  };
}
