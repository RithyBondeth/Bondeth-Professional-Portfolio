// Phnom Penh uses UTC+07:00 year-round. Use the same calendar for every visitor.
const offset = 7 * 60 * 60 * 1000;

export function copyrightYear() {
  return new Date(Date.now() + offset).getUTCFullYear();
}

export function subscribeToYearChange(refresh: () => void) {
  let timer: number;
  function schedule() {
    const nextYear = Date.UTC(copyrightYear() + 1, 0, 1) - offset;
    // Long browser timeouts overflow after about 24 days.
    timer = window.setTimeout(
      update,
      Math.min(nextYear - Date.now(), 86400000),
    );
  }
  function update() {
    window.clearTimeout(timer);
    refresh();
    schedule();
  }
  schedule();
  document.addEventListener("visibilitychange", update);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", update);
  };
}
