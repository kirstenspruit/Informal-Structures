const LAT = 37.1773, LNG = -3.5986; // Granada, Spain
const RECHECK_MS = 30 * 60 * 1000;  // fallback polling interval

const fmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Madrid" // Granada's time zone
});

let timer = null;

function schedule(ms) {
  clearTimeout(timer); // never stack multiple timers
  timer = setTimeout(applySunTheme, ms);
}

async function applySunTheme() {
  try {
    const res = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${LAT}&lng=${LNG}&formatted=0`
    );
    const { results } = await res.json();

    const now = new Date();
    const sunrise = new Date(results.sunrise); // ISO strings in UTC
    const sunset  = new Date(results.sunset);

    document.getElementById("sunrise").textContent = fmt.format(sunrise);
    document.getElementById("sunset").textContent  = fmt.format(sunset);

    // Optional test override: yourpage.html?theme=dark or ?theme=light
    const forced = new URLSearchParams(location.search).get("theme");
    if (forced === "dark" || forced === "light") {
      document.documentElement.dataset.theme = forced;
      return;
    }

    const isDay = now >= sunrise && now < sunset;
    document.documentElement.dataset.theme = isDay ? "light" : "dark";

    // Schedule the next check
    const next = isDay ? sunset : sunrise;
    if (next > now) {
      schedule(next - now + 1000);   // exact switch point
    } else {
      schedule(RECHECK_MS);          // after sunset: wait for tomorrow's data
    }
  } catch (e) {
    // Fallback: use the visitor's OS preference
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.getElementById("sunrise").textContent = "unavailable";
    document.getElementById("sunset").textContent  = "unavailable";
    schedule(RECHECK_MS); // try again later
  }
}

// Re-check when the tab becomes visible again (e.g. after sleep or background throttling)
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) applySunTheme();
});

applySunTheme();