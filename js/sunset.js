const LAT = 51.9225, LNG = 4.47917; // Rotterdam: change to your place

async function applySunTheme() {
  try {
    const res = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${LAT}&lng=${LNG}&formatted=0`
    );
    const { results } = await res.json();

    const now = new Date();
    const sunrise = new Date(results.sunrise); // ISO strings in UTC, parsed correctly
    const sunset  = new Date(results.sunset);

    const isDay = now >= sunrise && now < sunset;
    document.documentElement.dataset.theme = isDay ? "light" : "dark";

    // Re-check at the next switch point
    const next = isDay ? sunset : sunrise;
    if (next > now) setTimeout(applySunTheme, next - now + 1000);
  } catch (e) {
    // Fallback: use the visitor's OS preference
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }
}

applySunTheme();