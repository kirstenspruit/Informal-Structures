const LAT = 37.1773, LNG = -3.5986; // Granada, Spain
const DAY = 24 * 60 * 60 * 1000;

// ---- TESTING -------------------------------------------------
// true = fake day: dark after 10s, light again after 20s
const TEST_MODE = false;
const TEST_START = Date.now();
// --------------------------------------------------------------

const fmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Madrid" // Granada's time zone
});

let timer = null;

// All sunrise/sunset events from yesterday to tomorrow, sorted by time
function getEvents() {
  if (TEST_MODE) {
    return [
      { time: new Date(TEST_START - 60000), type: "sunrise" },
      { time: new Date(TEST_START + 10000), type: "sunset"  },
      { time: new Date(TEST_START + 20000), type: "sunrise" }
    ];
  }
  const events = [];
  for (const offset of [-1, 0, 1]) {
    const t = SunCalc.getTimes(new Date(Date.now() + offset * DAY), LAT, LNG);
    if (!isNaN(t.sunrise)) events.push({ time: t.sunrise, type: "sunrise" });
    if (!isNaN(t.sunset))  events.push({ time: t.sunset,  type: "sunset"  });
  }
  return events.sort((a, b) => a.time - b.time);
}

function showTimes() {
  const t = SunCalc.getTimes(new Date(), LAT, LNG);
  document.getElementById("sunrise").textContent = isNaN(t.sunrise) ? "--:--" : fmt.format(t.sunrise);
  document.getElementById("sunset").textContent  = isNaN(t.sunset)  ? "--:--" : fmt.format(t.sunset);
}

function update() {
  clearTimeout(timer);
  const now = new Date();
  const events = getEvents();

  const past = events.filter(e => e.time <= now);
  const next = events.find(e => e.time > now);
  const last = past[past.length - 1];

  // The most recent event decides the theme: sunrise = day, sunset = night
  let isDay = last ? last.type === "sunrise" : true;

  // Optional manual override: yourpage.html?theme=dark or ?theme=light
  const forced = new URLSearchParams(location.search).get("theme");
  if (forced === "dark" || forced === "light") {
    isDay = forced === "light";
  }

  const theme = isDay ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("theme", theme); } catch (e) {}

  showTimes();

  // Enable the CSS transition only after the first frame is painted
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.documentElement.classList.add("ready"))
  );

  // Run again exactly at the next switch point (or within an hour as a safety net)
  const wait = next ? next.time - now + 500 : 60 * 60 * 1000;
  timer = setTimeout(update, Math.min(wait, 60 * 60 * 1000));
}

// Re-check after sleep or background-tab throttling
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) update();
});

update();