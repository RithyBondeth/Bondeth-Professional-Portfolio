// Use device hints only for the initial ceiling. A busy GPU or CPU can make
// even a desktop expensive to paint, so each canvas measures its own work.
export function lightCanvas() {
  return (
    navigator.hardwareConcurrency <= 4 ||
    window.matchMedia("(pointer: coarse), (max-width: 767px)").matches
  );
}

export function canvasBudget(fps: number, lightFps: number) {
  const minimum = 1000 / (lightCanvas() ? lightFps : fps);
  let average = 0;
  return {
    get interval() {
      // Keep drawing near 12.5% of elapsed time, with a 10 fps floor.
      return Math.min(100, Math.max(minimum, average * 8)) - 0.5;
    },
    record(milliseconds: number) {
      // Smooth out isolated long frames and recover as the load falls.
      average += (Math.min(milliseconds, 50) - average) * 0.2;
    },
  };
}
