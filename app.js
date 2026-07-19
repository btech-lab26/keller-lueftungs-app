let weather = null;

const $ = (id) => document.getElementById(id);

function absoluteHumidity(temp, rh) {
  const s = 6.112 * Math.exp((17.62 * temp) / (243.12 + temp));
  return 216.7 * ((rh / 100) * s) / (273.15 + temp);
}

function saveInputs() {
  localStorage.setItem("kellerTemp", $("insideTemp").value);
  localStorage.setItem("kellerRh", $("insideRh").value);
}

function loadInputs() {
  $("insideTemp").value =
    localStorage.getItem("kellerTemp") || "18";

  $("insideRh").value =
    localStorage.getItem("kellerRh") || "70";
}

async function loadWeather() {
  $("status").textContent = "Wetterdaten werden geladen …";

  try {
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=49.2839&longitude=8.1271&current=temperature_2m,relative_humidity_2m&timezone=Europe%2FBerlin";

    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      throw new Error("Wetterdaten nicht verfügbar");
    }

    const data = await response.json();

    weather = {
      temp: Number(data.current.temperature_2m),
      rh: Number(data.current.relative_humidity_2m),
      time: data.current.time
    };

    $("outsideTemp").textContent =
      weather.temp.toFixed(1) + " °C";

    $("outsideRh").textContent =
      Math.round(weather.rh) + " %";

    $("weatherTime").textContent =
      weather.time.slice(11, 16) + " Uhr";

    $("status").textContent =
      "Aktuelle Wetterdaten erfolgreich geladen.";

    calculate();

  } catch (error) {
    $("status").textContent =
      "Wetterdaten konnten nicht geladen werden.";
  }
}

function calculate() {
  saveInputs();

  const insideTemp = Number($("insideTemp").value);
  const insideRh = Number($("insideRh").value);

  if (!weather) return;

  const inside =
    absoluteHumidity(insideTemp, insideRh);

  const outside =
    absoluteHumidity(weather.temp, weather.rh);

  const difference = inside - outside;

  $("insideAbs").textContent =
    inside.toFixed(1) + " g/m³";

  $("outsideAbs").textContent =
    outside.toFixed(1) + " g/m³";

  let css;
  let icon;
  let title;
  let text;

  if (difference >= 1.5) {

    css = "good";
    icon = "🟢";
    title = "Jetzt lüften";

    text =
      "Die Außenluft enthält etwa " +
      difference.toFixed(1) +
      " g/m³ weniger Wasser.";

  } else if (difference > 0.3) {

    css = "warn";
    icon = "🟡";
    title = "Kurz lüften möglich";

    text =
      "Die Außenluft ist etwas trockener.";

  } else {

    css = "bad";
    icon = "🔴";
    title = "Besser nicht lüften";

    text =
      "Die Außenluft ist derzeit nicht trockener genug.";
  }

  $("result").className =
    "result " + css;

  $("result").innerHTML =
    '<div class="light">' +
    icon +
    "</div><h3>" +
    title +
    "</h3><div>" +
    text +
    "</div>";
}

$("checkBtn").addEventListener(
  "click",
  calculate
);

$("refreshBtn").addEventListener(
  "click",
  loadWeather
);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js");
  });
}

loadInputs();
loadWeather();
