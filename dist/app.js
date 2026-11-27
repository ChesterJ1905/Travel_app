import { APP_NAME } from "./config.js";
import { icon } from "./icons.js";
import { VIBES, rankDestinations, SAMPLE_RESPONSE_COUNT, SAMPLE_TRAVELER_COUNT } from "./travel-data.js";

const STORAGE_KEY = "awaytogether-workspace-v1";
const DEMO_ID = "demo";
const DEFAULT_STATE = {
  selected: DEMO_ID,
  trips: [{ id: DEMO_ID, title: "Summer Escape", own: null }],
};
const byId = (id) => document.getElementById(id);
const setText = (id, value) => { byId(id).textContent = value; };
const vibeNames = new Map(VIBES);
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

let toastTimer;
let state = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.trips?.some((trip) => trip.id === saved.selected)) return saved;
  } catch {
    // Storage may be unavailable in a private or restricted browser.
  }
  return DEFAULT_STATE;
}

function persist(message) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return message;
  } catch {
    return "Updated for this session. Browser storage is unavailable.";
  }
}

function announce(message) {
  const toast = byId("toast");
  toast.hidden = false;
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3600);
}

function selectedTrip() {
  return state.trips.find((trip) => trip.id === state.selected);
}

function setSection(section) {
  for (const item of document.querySelectorAll(".side-nav [data-section]")) {
    const selected = item.dataset.section === section;
    item.classList.toggle("active", selected);
    if (selected) item.setAttribute("aria-current", "location");
    else item.removeAttribute("aria-current");
  }
}

function renderTrips() {
  const buttons = state.trips.map((trip) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "nav-item";
    button.classList.toggle("current", trip.id === state.selected);
    button.setAttribute("aria-pressed", String(trip.id === state.selected));
    const dot = document.createElement("span");
    dot.className = "trip-dot";
    const name = document.createElement("span");
    name.textContent = trip.title;
    button.append(dot, name);
    button.addEventListener("click", () => {
      state.selected = trip.id;
      persist();
      render();
      [...byId("trip-list").children].find((item) => item.getAttribute("aria-pressed") === "true")?.focus({ preventScroll: true });
      goToOverview();
    });
    return button;
  });
  byId("trip-list").replaceChildren(...buttons);
}

function goToOverview() {
  if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
  window.scrollTo({ top: 0 });
  setSection("overview");
}

function makeTags(tags, limit = tags.length) {
  return tags.slice(0, limit).map((tag) => {
    const pill = document.createElement("span");
    pill.textContent = vibeNames.get(tag);
    return pill;
  });
}

function showDestination(destination) {
  const image = byId("detail-image");
  image.src = "travel/" + destination.id + ".webp";
  setText("detail-country", destination.country);
  setText("detail-name", destination.name);
  setText("detail-description", destination.description);
  setText("detail-budget", "Example budget tier · " + money.format(destination.budget) + " per person");
  byId("detail-tags").replaceChildren(...makeTags(destination.tags));
  byId("destination-dialog").showModal();
}

function makeDestinationCard(destination) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "destination-card";
  const visual = document.createElement("span");
  visual.className = "card-visual";
  const image = document.createElement("img");
  image.src = "travel/" + destination.id + ".webp";
  image.alt = "";
  image.width = 640;
  image.height = 390;
  image.decoding = "async";
  const badge = document.createElement("span");
  badge.className = "match-score";
  badge.innerHTML = icon("spark");
  badge.append(destination.match + "% match");
  visual.append(image, badge);
  const body = document.createElement("span");
  body.className = "card-body";
  const country = document.createElement("span");
  country.className = "card-location";
  country.textContent = destination.country;
  const name = document.createElement("strong");
  name.textContent = destination.name;
  const tags = document.createElement("span");
  tags.className = "card-tags";
  tags.append(...makeTags(destination.tags, 2));
  body.append(country, name, tags);
  card.append(visual, body);
  card.addEventListener("click", () => showDestination(destination));
  return card;
}

function emptyResults() {
  const empty = document.createElement("div");
  empty.className = "empty";
  const title = document.createElement("strong");
  title.textContent = "Your shortlist starts here";
  const description = document.createElement("p");
  description.textContent = "Save your preferences to see ideas for this trip.";
  const start = document.createElement("button");
  start.type = "button";
  start.className = "button button-primary";
  start.dataset.open = "preferences";
  start.textContent = "Fill out my preferences";
  empty.append(title, description, start);
  return empty;
}

function renderDestinations() {
  const trip = selectedTrip();
  const demo = trip.id === DEMO_ID;
  const matches = rankDestinations(demo, trip.own);
  const sort = byId("sort");
  if (sort.value === "name") matches.sort((a, b) => a.name.localeCompare(b.name));
  if (sort.value === "budget") matches.sort((a, b) => a.budget - b.budget);
  sort.disabled = !matches.length;
  setText("destination-caption", demo
    ? trip.own ? "Example picks updated with your response. Budget tiers are illustrative." : "Example picks based on the demo group’s preferences."
    : "Suggestions based on your budget and interests. Budget tiers are illustrative.");
  byId("destination-grid").replaceChildren(...(matches.length ? matches.map(makeDestinationCard) : [emptyResults()]));
}

function render() {
  const trip = selectedTrip();
  const demo = trip.id === DEMO_ID;
  const hasResponse = Boolean(trip.own);
  const memberCount = demo ? SAMPLE_TRAVELER_COUNT : 1;
  const responseCount = (demo ? SAMPLE_RESPONSE_COUNT : 0) + Number(hasResponse);
  setText("crumb-name", trip.title);
  setText("trip-title", trip.title);
  setText("trip-label", demo ? "DEMO TRIP" : "BROWSER TRIP");
  setText("hero-action", hasResponse ? "Edit my preferences" : "Fill out my preferences");
  setText("preference-action", hasResponse ? "Edit response" : "Start form");
  setText("preference-status", hasResponse ? "Your response is saved" : "Your response is still open");
  setText("preference-caption", hasResponse ? "You can update your choices anytime." : "Share your budget, dates, and trip interests.");
  byId("status").classList.toggle("saved", hasResponse);
  setText("status-label", hasResponse ? "Saved" : "To do");

  const total = document.createElement("span");
  total.textContent = " / " + memberCount;
  byId("progress-count").replaceChildren(String(responseCount), total);
  setText("progress-caption", demo ? responseCount + " of " + memberCount + " demo travelers responded" : responseCount + " of 1 response saved");
  setText("progress-note", demo ? "Sample responses are combined into group results." : "Your preferences are stored in this browser.");
  byId("progress-track").setAttribute("aria-valuemax", String(memberCount));
  byId("progress-track").setAttribute("aria-valuenow", String(responseCount));
  byId("progress-fill").style.width = responseCount * 100 / memberCount + "%";
  renderTrips();
  renderDestinations();
}

function populateChoices(container, name, values) {
  const choices = values.map(([value, labelText]) => {
    const label = document.createElement("label");
    label.className = "choice";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = name;
    input.value = value;
    label.append(input, labelText);
    return label;
  });
  container.replaceChildren(...choices);
}

function monthChoices(savedMonths) {
  const formatter = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  const now = new Date();
  const months = new Set(savedMonths);
  for (let offset = 0; offset < 12; offset++) {
    const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() + offset, 1));
    months.add(date.toISOString().slice(0, 7));
  }
  return [...months].sort().map((month) => [month, formatter.format(new Date(month + "-01T00:00:00Z"))]);
}

function openPreferences() {
  const own = selectedTrip().own;
  const form = byId("preferences-form");
  form.reset();
  byId("preference-error").hidden = true;
  populateChoices(byId("month-options"), "month", monthChoices(own?.months));
  populateChoices(byId("vibe-options"), "vibe", VIBES);
  if (own) {
    form.elements.budget.value = own.budget;
    for (const input of form.querySelectorAll('input[type="checkbox"]')) {
      const values = input.name === "month" ? own.months : own.vibes;
      input.checked = values.includes(input.value);
    }
  }
  byId("preferences-dialog").showModal();
}

function savePreferences(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const months = formData.getAll("month");
  const vibes = formData.getAll("vibe");
  if (!months.length || !vibes.length) {
    const error = byId("preference-error");
    error.textContent = "Choose at least one month and one trip interest.";
    error.hidden = false;
    byId(months.length ? "vibe-options" : "month-options").querySelector("input").focus();
    return;
  }
  selectedTrip().own = { budget: Number(formData.get("budget")), months, vibes };
  byId("preferences-dialog").close();
  render();
  announce(persist("Preferences saved."));
}

function createTrip(event) {
  event.preventDefault();
  const input = event.currentTarget.elements.title;
  const title = input.value.trim();
  if (title.length < 2) {
    input.setCustomValidity("Enter a trip name with at least two characters.");
    input.reportValidity();
    return;
  }
  const trip = { id: crypto.randomUUID(), title, own: null };
  state.trips.push(trip);
  state.selected = trip.id;
  byId("create-dialog").close();
  render();
  goToOverview();
  announce(persist("Trip created."));
}

document.title = APP_NAME + " | Group trip planner";
for (const node of document.querySelectorAll("[data-app-name]")) node.textContent = APP_NAME;
for (const node of document.querySelectorAll("[data-icon]")) node.innerHTML = icon(node.dataset.icon);
document.addEventListener("click", (event) => {
  const close = event.target.closest("[data-close]");
  if (close) close.closest("dialog").close();
  const opener = event.target.closest("[data-open]");
  if (opener?.dataset.open === "preferences") openPreferences();
  if (opener?.dataset.open === "create") {
    byId("create-form").reset();
    byId("create-form").elements.title.setCustomValidity("");
    byId("create-dialog").showModal();
  }
  const section = event.target.closest("[data-section]")?.dataset.section;
  if (section) setSection(section);
});
window.addEventListener("hashchange", () => setSection(location.hash === "#destinations" ? "destinations" : "overview"));
byId("sort").addEventListener("change", renderDestinations);
byId("preferences-form").addEventListener("submit", savePreferences);
byId("create-form").addEventListener("submit", createTrip);
byId("create-form").elements.title.addEventListener("input", (event) => event.currentTarget.setCustomValidity(""));
setSection(location.hash === "#destinations" ? "destinations" : "overview");
render();
