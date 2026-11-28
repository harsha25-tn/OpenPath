
/* ==========================================
   OPENPATH v0.6
   Supabase Cloud Database Integration
   ========================================== */


/* ==========================================
   1. SUPABASE CONFIGURATION
   ========================================== */

const SUPABASE_URL =
  "https://emuzwarwgfsidexlppkg.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_ncyxS2naxgTzCw8U7GK2Sg_KB63YE2n";

const REPORTS_API = `${SUPABASE_URL}/rest/v1/reports`;

const API_HEADERS = {
  apikey: SUPABASE_PUBLISHABLE_KEY,
  "Content-Type": "application/json"
};


/* ==========================================
   2. MAP INITIALIZATION
   ========================================== */

const CHENNAI_CENTER = [13.0827, 80.2707];

const map = L.map("map").setView(CHENNAI_CENTER, 12);

L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }
).addTo(map);


/* ==========================================
   3. DOM ELEMENTS
   ========================================== */

const el = {
  placeName: document.getElementById("place-name"),
  placeDescription: document.getElementById("place-description"),
  placeStatus: document.getElementById("place-status"),
  placeType: document.getElementById("place-type"),
  placeCoordinates: document.getElementById("place-coordinates"),

  resetButton: document.getElementById("reset-map"),

  searchForm: document.getElementById("search-form"),
  searchInput: document.getElementById("location-search"),
  searchMessage: document.getElementById("search-message"),
  searchResults: document.getElementById("search-results"),

  reportForm: document.getElementById("report-form"),
  reportCategory: document.getElementById("report-category"),
  reportDescription: document.getElementById("report-description"),
  reportMessage: document.getElementById("report-message"),
  reportsContainer: document.getElementById("reports-container"),
  reportCount: document.getElementById("report-count"),

  dashboardContext: document.getElementById("dashboard-context"),
  totalReports: document.getElementById("total-reports"),
  unverifiedReports: document.getElementById("unverified-reports"),
  barrierReports: document.getElementById("barrier-reports"),
  latestReport: document.getElementById("latest-report"),

  categoryBreakdown: document.getElementById("category-breakdown"),

  informationTitle: document.getElementById("information-title"),
  informationDescription: document.getElementById("information-description"),
  informationIndicator: document.getElementById("information-indicator"),
  informationStatus: document.getElementById("information-status")
};


/* ==========================================
   4. APPLICATION STATE
   ========================================== */

let selectedPlace = null;
let searchMarkers = [];
let communityReports = [];

let isLoadingReports = false;

const demoLocations = [
  {
    name: "Demo Location A",
    coordinates: [13.0604, 80.2496],
    type: "Illustrative location",
    description:
      "Demonstration location. No real-world accessibility assessment has been performed."
  },
  {
    name: "Demo Location B",
    coordinates: [13.0732, 80.2609],
    type: "Illustrative location",
    description:
      "Demonstration location. No real-world accessibility assessment has been performed."
  },
  {
    name: "Demo Location C",
    coordinates: [13.0850, 80.2750],
    type: "Illustrative location",
    description:
      "Demonstration location. No real-world accessibility assessment has been performed."
  }
];

const barrierCategories = [
  "Steps at entrance",
  "Lift unavailable",
  "Blocked footpath",
  "Uneven pavement"
];


/* ==========================================
   5. SUPABASE REQUEST HELPER
   ========================================== */

async function supabaseRequest(url, options = {}) {

  const response = await fetch(url, {
    ...options,
    headers: {
      ...API_HEADERS,
      ...(options.headers || {})
    }
  });

  if (!response.ok) {

    const errorText = await response.text();

    throw new Error(
      `Supabase error ${response.status}: ${errorText}`
    );

  }

  if (response.status === 204) {
    return null;
  }

  return response.json();

}


/* ==========================================
   6. LOAD REPORTS FROM CLOUD
   ========================================== */

async function loadReports() {

  if (isLoadingReports) return;

  isLoadingReports = true;

  el.reportsContainer.textContent = "Loading community reports...";

  try {

    const data = await supabaseRequest(
      `${REPORTS_API}?select=*&order=created_at.desc&limit=500`
    );

    communityReports = data.map(report => ({

      id: report.id,

      location: report.location,

      coordinates: [
        Number(report.latitude),
        Number(report.longitude)
      ],

      category: report.category,

      description: report.description,

      createdAt: report.created_at,

      status: report.status

    }));

    updateDashboard();
    displayReports();

    console.log(
      `Loaded ${communityReports.length} cloud reports.`
    );

  } catch (error) {

    console.error("Could not load Supabase reports:", error);

    el.reportsContainer.textContent =
      "Unable to load community reports. Check your connection.";

    el.reportMessage.textContent =
      "Cloud database connection failed. Check the browser console.";

    updateDashboard();

  } finally {

    isLoadingReports = false;

  }

}


/* ==========================================
   7. LOCATION COMPARISON
   ========================================== */

function sameLocation(coordsA, coordsB) {

  if (
    !Array.isArray(coordsA) ||
    !Array.isArray(coordsB) ||
    coordsA.length !== 2 ||
    coordsB.length !== 2
  ) {
    return false;
  }

  return (
    Math.abs(coordsA[0] - coordsB[0]) < 0.0005 &&
    Math.abs(coordsA[1] - coordsB[1]) < 0.0005
  );

}


/* ==========================================
   8. LOCATION SELECTION
   ========================================== */

function selectLocation(place) {

  selectedPlace = {
    ...place,
    coordinates: [...place.coordinates]
  };

  el.placeName.textContent = place.name;

  el.placeDescription.textContent = place.description;

  el.placeType.textContent = place.type;

  el.placeStatus.textContent =
    "Accessibility information not yet verified";

  el.placeCoordinates.textContent =
    place.coordinates
      .map(value => value.toFixed(5))
      .join(", ");

  updateDashboard();
  displayReports();

}


/* ==========================================
   9. DEMONSTRATION MARKERS
   ========================================== */

demoLocations.forEach(place => {

  const marker = L.marker(place.coordinates).addTo(map);

  marker.bindPopup(
    `<strong>${place.name}</strong><br>Demonstration data only`
  );

  marker.on("click", () => {
    selectLocation(place);
  });

});


/* ==========================================
   10. RESET MAP
   ========================================== */

el.resetButton.addEventListener("click", () => {

  map.setView(CHENNAI_CENTER, 12);

  searchMarkers.forEach(marker => {
    map.removeLayer(marker);
  });

  searchMarkers = [];

  el.searchResults.replaceChildren();
  el.searchMessage.textContent = "";

  selectedPlace = null;

  el.placeName.textContent = "Explore the map";

  el.placeDescription.textContent =
    "Select a sample marker or search for a location.";

  el.placeStatus.textContent = "Not assessed";

  el.placeType.textContent = "Not selected";

  el.placeCoordinates.textContent = "Not available";

  updateDashboard();
  displayReports();

});


/* ==========================================
   11. LOCATION SEARCH
   ========================================== */

el.searchForm.addEventListener("submit", async event => {

  event.preventDefault();

  const query = el.searchInput.value.trim();

  if (!query) return;

  el.searchMessage.textContent = "Searching Chennai...";
  el.searchResults.replaceChildren();

  try {

    const url =
      "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=en&countrycodes=in&viewbox=79.9,13.3,80.5,12.8&bounded=1&q=" +
      encodeURIComponent(query);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Location search unavailable.");
    }

    const results = await response.json();

    if (results.length === 0) {

      el.searchMessage.textContent =
        "No locations found in the Chennai search area.";

      return;
    }

    el.searchMessage.textContent =
      `Found ${results.length} result(s). Select one.`;

    results.forEach(place => {

      const button = document.createElement("button");

      button.type = "button";
      button.className = "search-result";
      button.textContent = place.display_name;

      button.addEventListener("click", () => {

        const latitude = Number(place.lat);
        const longitude = Number(place.lon);

        if (
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude)
        ) {
          el.searchMessage.textContent =
            "Invalid location coordinates.";

          return;
        }

        searchMarkers.forEach(marker => {
          map.removeLayer(marker);
        });

        searchMarkers = [];

        const coordinates = [latitude, longitude];

        const selectedSearchPlace = {

          name: place.name || "Searched location",

          coordinates,

          type: "Search result",

          description:
            "Location found through OpenStreetMap. " +
            "Accessibility has not been assessed."

        };

        const marker = L.marker(coordinates).addTo(map);

        marker.bindPopup(
          document.createTextNode(selectedSearchPlace.name)
        );

        marker.on("click", () => {
          selectLocation(selectedSearchPlace);
        });

        searchMarkers.push(marker);

        map.flyTo(coordinates, 16);

        selectLocation(selectedSearchPlace);

        marker.openPopup();

      });

      el.searchResults.appendChild(button);

    });

  } catch (error) {

    console.error("Search error:", error);

    el.searchMessage.textContent =
      "Search failed. Check your internet connection.";

  }

});


/* ==========================================
   12. GET SELECTED LOCATION REPORTS
   ========================================== */

function getSelectedReports() {

  if (!selectedPlace) {
    return communityReports;
  }

  return communityReports.filter(report =>

    sameLocation(
      report.coordinates,
      selectedPlace.coordinates
    )

  );

}


/* ==========================================
   13. CATEGORY BREAKDOWN
   ========================================== */

function updateCategoryBreakdown(reports) {

  el.categoryBreakdown.replaceChildren();

  if (reports.length === 0) {

    const empty = document.createElement("p");

    empty.className = "empty-state";

    empty.textContent =
      "No reports to analyse yet.";

    el.categoryBreakdown.appendChild(empty);

    return;
  }

  const categoryCounts = {};

  reports.forEach(report => {

    categoryCounts[report.category] =
      (categoryCounts[report.category] || 0) + 1;

  });

  Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([category, count]) => {

      const item = document.createElement("div");
      item.className = "breakdown-item";

      const name = document.createElement("span");
      name.textContent = category;

      const track = document.createElement("div");
      track.className = "bar-track";

      const fill = document.createElement("div");
      fill.className = "bar-fill";

      fill.style.width =
        `${(count / reports.length) * 100}%`;

      track.appendChild(fill);

      const number = document.createElement("span");
      number.className = "breakdown-count";
      number.textContent = count;

      item.append(name, track, number);

      el.categoryBreakdown.appendChild(item);

    });

}


/* ==========================================
   14. INFORMATION STATUS
   ========================================== */

function updateInformationStatus(reports) {

  if (reports.length === 0) {

    el.informationTitle.textContent =
      "Insufficient information";

    el.informationDescription.textContent =
      "No community observations have been submitted for this location yet.";

    el.informationStatus.textContent =
      "No reports available";

    el.informationIndicator.style.background = "#8B9BB4";

    return;
  }

  const unverified = reports.filter(report =>
    report.status === "unverified"
  ).length;

  el.informationTitle.textContent =
    "Community observations available";

  el.informationDescription.textContent =
    `${reports.length} observation(s) submitted. ` +
    `${unverified} awaiting verification.`;

  el.informationStatus.textContent =
    "Community reports are not verified assessments";

  el.informationIndicator.style.background = "#F5B942";

}


/* ==========================================
   15. UPDATE DASHBOARD
   ========================================== */

function updateDashboard() {

  const reports = getSelectedReports();

  const total = reports.length;

  const unverified = reports.filter(report =>
    report.status === "unverified"
  ).length;

  const barriers = reports.filter(report =>
    barrierCategories.includes(report.category)
  ).length;

  el.totalReports.textContent = total;

  el.unverifiedReports.textContent = unverified;

  el.barrierReports.textContent = barriers;

  el.dashboardContext.textContent = selectedPlace
    ? `Showing community data for ${selectedPlace.name}.`
    : "Showing reports across all locations.";

  if (reports.length > 0) {

    const latest = reports.reduce((newest, current) => {

      return new Date(current.createdAt) >
        new Date(newest.createdAt)
        ? current
        : newest;

    });

    const latestDate = new Date(latest.createdAt);

    el.latestReport.textContent =
      Number.isNaN(latestDate.getTime())
        ? "Date unavailable"
        : latestDate.toLocaleDateString();

  } else {

    el.latestReport.textContent = "No activity";

  }

  updateCategoryBreakdown(reports);

  updateInformationStatus(reports);

}


/* ==========================================
   16. DISPLAY CLOUD REPORTS
   ========================================== */

function displayReports() {

  el.reportsContainer.replaceChildren();

  const reports = getSelectedReports();

  el.reportCount.textContent =
    `${reports.length} report${reports.length === 1 ? "" : "s"}`;

  if (reports.length === 0) {

    const empty = document.createElement("p");

    empty.className = "empty-state";

    empty.textContent = selectedPlace
      ? "No reports for this location yet."
      : "No reports submitted yet.";

    el.reportsContainer.appendChild(empty);

    return;
  }

  reports.forEach(report => {

    const card = document.createElement("article");
    card.className = "report-card";

    const heading = document.createElement("h4");
    heading.textContent = report.category;

    const location = document.createElement("p");
    location.textContent = "Location: " + report.location;

    const description = document.createElement("p");
    description.textContent = report.description;

    const date = document.createElement("p");

    const parsedDate = new Date(report.createdAt);

    date.textContent =
      "Submitted: " +
      (
        Number.isNaN(parsedDate.getTime())
          ? "Date unavailable"
          : parsedDate.toLocaleString()
      );

    const status = document.createElement("span");
    status.className = "report-status";

    status.textContent =
      report.status === "unverified"
        ? "UNVERIFIED COMMUNITY REPORT"
        : report.status.toUpperCase().replaceAll("_", " ");

    card.append(
      heading,
      location,
      description,
      date,
      status
    );

    el.reportsContainer.appendChild(card);

  });

}


/* ==========================================
   17. SUBMIT REPORT TO SUPABASE
   ========================================== */

el.reportForm.addEventListener("submit", async event => {

  event.preventDefault();

  if (!selectedPlace) {

    el.reportMessage.textContent =
      "Please select a location on the map first.";

    return;
  }

  const category = el.reportCategory.value;

  const description =
    el.reportDescription.value.trim();

  if (!category || !description) {

    el.reportMessage.textContent =
      "Please complete all fields.";

    return;
  }

  const submitButton =
    el.reportForm.querySelector('button[type="submit"]');

  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";

  el.reportMessage.textContent =
    "Sending observation to the cloud...";

  const newReport = {

    location: selectedPlace.name,

    latitude: selectedPlace.coordinates[0],

    longitude: selectedPlace.coordinates[1],

    category,

    description,

    status: "unverified"

  };

  try {

    await supabaseRequest(REPORTS_API, {

      method: "POST",

      headers: {
        Prefer: "return=minimal"
      },

      body: JSON.stringify(newReport)

    });

    el.reportForm.reset();

    el.reportMessage.textContent =
      "Observation successfully saved to the cloud!";

    await loadReports();

  } catch (error) {

    console.error("Report submission failed:", error);

    el.reportMessage.textContent =
      "Could not submit the report. Check your connection and try again.";

  } finally {

    submitButton.disabled = false;
    submitButton.textContent = "Submit observation";

  }

});


/* ==========================================
   18. INITIALIZE OPENPATH
   ========================================== */

updateDashboard();

displayReports();

loadReports();

console.log("OpenPath v0.6 initialized.");
console.log("Supabase cloud database integration enabled.");
