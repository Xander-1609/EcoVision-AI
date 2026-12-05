import confetti from "canvas-confetti";

/**
 * Procedural gentle victory chime using Web Audio API (no external assets needed)
 */
export function playChimeSound(type: "victory" | "badge" | "correct" | "tada" = "badge") {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Notes for celebratory arpeggio (frequencies in Hz)
    let notes: number[] = [];
    if (type === "victory" || type === "tada") {
      notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 (Triumphant Major chord)
    } else if (type === "badge") {
      notes = [440, 554.37, 659.25, 880, 1108.73]; // A Major 7th sparkle
    } else {
      notes = [587.33, 880]; // D5, A5 chime
    }

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.08);

      gain.gain.setValueAtTime(0, ctx.currentTime + index * 0.08);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + index * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + index * 0.08);
      osc.stop(ctx.currentTime + index * 0.08 + 0.65);
    });
  } catch (e) {
    console.debug("Audio playback ignored or blocked by browser policy:", e);
  }
}

/**
 * Fires multi-stage eco-green & golden confetti fireworks
 */
export function triggerCelebratoryConfetti(intensity: "normal" | "grand" = "normal") {
  const count = intensity === "grand" ? 200 : 100;
  const ecoColors = ["#10B981", "#34D399", "#F59E0B", "#FCD34D", "#3B82F6", "#8B5CF6", "#14B8A6"];

  // 1. Center burst
  confetti({
    particleCount: count,
    spread: intensity === "grand" ? 100 : 70,
    origin: { y: 0.6 },
    colors: ecoColors,
    startVelocity: intensity === "grand" ? 45 : 30,
    ticks: 250,
    gravity: 0.9,
    shapes: ["circle", "square"]
  });

  // 2. Side cannons for grand celebration
  if (intensity === "grand") {
    setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ecoColors
      });
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ecoColors
      });
    }, 250);

    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 120,
        origin: { y: 0.5 },
        colors: ["#F59E0B", "#10B981", "#EC4899", "#8B5CF6"]
      });
    }, 500);
  }
}

/**
 * Triggers badge unlock celebration with sound and confetti
 */
export function fireBadgeUnlockedEffect(badgeName: string) {
  playChimeSound("badge");
  triggerCelebratoryConfetti("grand");
}

/**
 * Triggers quiz completion celebration
 */
export function fireQuizCompletedEffect(score: number, total: number) {
  if (score >= total * 0.6) {
    playChimeSound(score === total ? "victory" : "tada");
    triggerCelebratoryConfetti(score === total ? "grand" : "normal");
  } else {
    playChimeSound("correct");
  }
}
