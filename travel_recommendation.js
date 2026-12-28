const API_URL = "travel_recommendation_api.json";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const resultsGrid = document.getElementById("resultsGrid");
const statusMessage = document.getElementById("statusMessage");

const COUNTRY_TIMEZONES = {
  australia: "Australia/Sydney",
  japan: "Asia/Tokyo",
  brazil: "America/Sao_Paulo",
  "united states": "America/New_York",
  canada: "America/Toronto"
};

let cachedData = null;

async function fetchRecommendations() {
  if (cachedData) return cachedData;
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
  console.log("Fetched travel recommendations:", data);
  cachedData = data;
  return data;
}

function getCountryLocalTime(countryName) {
  const normalized = (countryName || "").toLowerCase();
  const timeZone = Object.entries(COUNTRY_TIMEZONES).find(([key]) =>
    normalized.includes(key)
  )?.[1];

  if (!timeZone) return null;

  const options = {
    timeZone,
    hour12: true,
    hour: "numeric",
    minute: "numeric",
    second: "numeric"
  };
  const currentTime = new Date().toLocaleTimeString("en-US", options);
  console.log(`Current time in ${countryName}:`, currentTime);
  return currentTime;
}

function normalizeKeyword(rawValue) {
  const value = rawValue.trim().toLowerCase();
  if (["beach", "beaches"].includes(value)) return "beaches";
  if (["temple", "temples"].includes(value)) return "temples";
  if (["country", "countries"].includes(value)) return "countries";
  return null;
}

function createCard({ name, imageUrl, description, timeText }) {
  const card = document.createElement("article");
  card.className = "card";

  const img = document.createElement("img");
  img.src = imageUrl;
  img.alt = name;

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.textContent = name;

  const desc = document.createElement("p");
  desc.textContent = description;

  body.append(title, desc);

  if (timeText) {
    const badge = document.createElement("div");
    badge.className = "time-badge";
    badge.textContent = `Local time: ${timeText}`;
    body.appendChild(badge);
  }

  card.append(img, body);
  return card;
}

async function handleSearch() {
  const category = normalizeKeyword(searchInput.value);
  resultsGrid.innerHTML = "";

  if (!category) {
    statusMessage.textContent =
      'Please enter a valid keyword: "beach", "temple", or "country".';
    return;
  }

  try {
    statusMessage.textContent = "Loading recommendations...";
    const data = await fetchRecommendations();
    const items = [];

    if (category === "beaches") {
      (data.beaches || []).forEach((beach) => items.push(beach));
    } else if (category === "temples") {
      (data.temples || []).forEach((temple) => items.push(temple));
    } else if (category === "countries") {
      (data.countries || []).forEach((country) => {
        const localTime = getCountryLocalTime(country.name);
        (country.cities || []).forEach((city) => {
          items.push({
            ...city,
            timeText: localTime
          });
        });
      });
    }

    if (items.length === 0) {
      statusMessage.textContent = "No recommendations found for this keyword.";
      return;
    }

    statusMessage.textContent = `Showing ${items.length} recommendations for "${category}".`;
    items.forEach((item) => {
      resultsGrid.appendChild(createCard(item));
    });
  } catch (error) {
    console.error("Failed to load recommendations:", error);
    statusMessage.textContent =
      "Could not load travel_recommendation_api.json. Run via a local server or GitHub Pages.";
  }
}

function clearResults() {
  searchInput.value = "";
  resultsGrid.innerHTML = "";
  statusMessage.textContent = "";
}

searchBtn.addEventListener("click", handleSearch);
resetBtn.addEventListener("click", clearResults);

// Initial console check for Task 6
fetchRecommendations().catch((err) => console.error(err));