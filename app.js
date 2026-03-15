const pointsOfInterest = [
  {
    id: "monmouth-battlefield",
    name: "Monmouth Battlefield State Park",
    town: "Freehold Township and Manalapan",
    category: "Historic Sites",
    year: "1778",
    highlight: "Revolutionary War history",
    coords: [40.2731, -74.3139],
    description:
      "A preserved battlefield landscape of open fields, woods, farmhouses, and trails tied to one of the largest engagements of the American Revolution.",
    history:
      "The Battle of Monmouth was fought here on June 28, 1778, when George Washington's army clashed with British forces leaving Monmouth Court House. The preserved site later became a park and remains closely linked to the legend of Molly Pitcher and the war's turning-point summer campaign."
  },
  {
    id: "sandy-hook-lighthouse",
    name: "Sandy Hook Lighthouse",
    town: "Sandy Hook",
    category: "Coastal Icons",
    year: "1764",
    highlight: "Harbor and peninsula views",
    coords: [40.4617, -74.0019],
    description:
      "The oldest working lighthouse in the United States stands near the tip of Sandy Hook and looks over the approaches to New York Harbor.",
    history:
      "Built in 1764 to guide ships toward the harbor, the stone tower survived the Revolutionary War and later passed into federal authority in 1790 during George Washington's administration. Its long working life makes it one of Monmouth County's clearest links to colonial-era navigation and maritime trade."
  },
  {
    id: "navesink-twin-lights",
    name: "Navesink Twin Lights",
    town: "Highlands",
    category: "Coastal Icons",
    year: "1862",
    highlight: "Maritime technology history",
    coords: [40.3962, -73.9858],
    description:
      "A twin-towered light station and museum high above Sandy Hook Bay, the Atlantic, and the entrance to New York Harbor.",
    history:
      "A light station first operated here in 1828, and the current pair of towers was completed in 1862. The site became notable for testing a Fresnel lens and for Marconi's 1899 wireless telegraph demonstration, showing how Monmouth County connected lighthouse service with early communications technology."
  },
  {
    id: "asbury-park-boardwalk",
    name: "Asbury Park Boardwalk",
    town: "Asbury Park",
    category: "Coastal Icons",
    year: "1871",
    highlight: "Classic Jersey Shore waterfront",
    coords: [40.2208, -74.0024],
    description:
      "A beachfront promenade lined with entertainment venues, beach access, public art, and the long-running resort energy of the Jersey Shore.",
    history:
      "Developer James A. Bradley built out Asbury Park as a seaside resort in the 1870s and installed the early boardwalk, pavilions, and pier infrastructure that shaped the waterfront. Over time the boardwalk became part of the town's music identity and later played a central role in Asbury Park's revival after decades of decline."
  },
  {
    id: "allaire-village",
    name: "Allaire Village",
    town: "Wall Township",
    category: "Historic Sites",
    year: "1822",
    highlight: "Living history village",
    coords: [40.1586, -74.1289],
    description:
      "A living history village inside Allaire State Park where preserved buildings and craft demonstrations interpret Monmouth County's early industrial era.",
    history:
      "James P. Allaire purchased the ironworks in 1822 and expanded Howell Works into a self-contained community built around bog-iron production. The furnace economy collapsed in the 1840s, but the surviving village was restored in the 1950s and reopened as a public historic site that preserves the county's industrial story."
  },
  {
    id: "count-basie-center",
    name: "Count Basie Center for the Arts",
    town: "Red Bank",
    category: "Arts & Culture",
    year: "1926",
    highlight: "Historic theater and live performance",
    coords: [40.349, -74.0701],
    description:
      "A landmarked performing arts center in downtown Red Bank that anchors one of Monmouth County's strongest cultural districts.",
    history:
      "The building opened in 1926 as the Carlton Theater before becoming the Monmouth Arts Center in 1973. In 1984 it was renamed for Red Bank native Count Basie, and it has since grown into a larger regional arts campus that carries the county's performance legacy into the present day."
  }
];

const categoryClassNames = {
  "Coastal Icons": "coast",
  "Historic Sites": "history",
  "Arts & Culture": "culture"
};

const countyBounds = L.latLngBounds(
  [40.12, -74.34],
  [40.49, -73.97]
);

const countyGeoJsonUrl = "https://raw.githubusercontent.com/plotly/datasets/master/geojson-counties-fips.json";

const elements = {
  filters: document.querySelector("#filters"),
  poiList: document.querySelector("#poiList"),
  detailPanel: document.querySelector("#detailPanel"),
  visibleCount: document.querySelector("#visibleCount"),
  selectionMeta: document.querySelector("#selectionMeta")
};

const map = L.map("map", {
  zoomControl: false,
  minZoom: 9,
  maxZoom: 15,
  maxBounds: countyBounds.pad(0.28)
});

L.control.zoom({ position: "topright" }).addTo(map);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

let countyLayer = null;
let activeCategory = "all";
let activePlaceId = pointsOfInterest[0].id;

const markersById = new Map();

function createMarkerIcon(place) {
  return L.divIcon({
    className: "custom-pin-wrapper",
    html: `<span class="map-pin ${categoryClassNames[place.category]}" aria-hidden="true"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 18],
    popupAnchor: [0, -18]
  });
}

function popupMarkup(place) {
  return `
    <article class="popup-card">
      <p class="popup-kicker">${place.category}</p>
      <h3>${place.name}</h3>
      <p>${place.description}</p>
      <p><strong>Historic thread:</strong> ${place.year}</p>
    </article>
  `;
}

function visiblePlaces() {
  if (activeCategory === "all") {
    return pointsOfInterest;
  }

  return pointsOfInterest.filter((place) => place.category === activeCategory);
}

function visibleCountLabel() {
  return String(visiblePlaces().length);
}

function detailMarkup(place) {
  const categoryClassName = categoryClassNames[place.category];

  return `
    <div class="detail-header">
      <div>
        <p class="eyebrow">Selected Place</p>
        <h2>${place.name}</h2>
        <p class="detail-location">${place.town}</p>
      </div>
      <span class="theme-tag ${categoryClassName}">${place.category}</span>
    </div>

    <div class="detail-rich">
      <article class="detail-block">
        <span class="detail-label">Description</span>
        <p>${place.description}</p>
      </article>

      <article class="detail-block">
        <span class="detail-label">History</span>
        <p>${place.history}</p>
      </article>

      <div class="detail-metrics">
        <article class="detail-metric">
          <span>Key era</span>
          <strong>${place.year}</strong>
        </article>
        <article class="detail-metric">
          <span>Best known for</span>
          <strong>${place.highlight}</strong>
        </article>
      </div>
    </div>
  `;
}

function listCardMarkup(place) {
  const categoryClassName = categoryClassNames[place.category];
  const isActive = place.id === activePlaceId;

  return `
    <button class="poi-card${isActive ? " is-active" : ""}" type="button" data-poi-id="${place.id}" aria-pressed="${isActive}">
      <div class="poi-card-top">
        <div>
          <h3>${place.name}</h3>
          <p class="poi-town">${place.town}</p>
        </div>
        <span class="theme-tag ${categoryClassName}">${place.category}</span>
      </div>
      <p>${place.description}</p>
      <p class="poi-history">${place.history}</p>
      <div class="poi-meta">
        <span class="meta-pill"><span class="meta-dot ${categoryClassName}"></span>${place.year}</span>
        <span class="meta-pill">${place.highlight}</span>
      </div>
    </button>
  `;
}

function renderFilters() {
  const categories = ["all", ...new Set(pointsOfInterest.map((place) => place.category))];

  elements.filters.innerHTML = categories
    .map((category) => {
      const isActive = category === activeCategory;
      const label = category === "all" ? "All" : category;
      const count = category === "all"
        ? pointsOfInterest.length
        : pointsOfInterest.filter((place) => place.category === category).length;

      return `
        <button
          class="filter-chip${isActive ? " is-active" : ""}"
          type="button"
          data-filter="${category}"
          aria-pressed="${isActive}"
        >
          ${label} (${count})
        </button>
      `;
    })
    .join("");

  elements.filters.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.filter;
      ensureActivePlaceIsVisible();
      renderFilters();
      updateMarkerVisibility();
      renderList();
      focusPlace(activePlaceId, { pan: true, openPopup: false });
    });
  });
}

function renderList() {
  const places = visiblePlaces();

  elements.poiList.innerHTML = places.map(listCardMarkup).join("");

  elements.poiList.querySelectorAll("[data-poi-id]").forEach((button) => {
    button.addEventListener("click", () => {
      focusPlace(button.dataset.poiId, { pan: true, openPopup: true });
    });
  });

  elements.visibleCount.textContent = visibleCountLabel();
}

function renderDetail(place) {
  elements.detailPanel.innerHTML = detailMarkup(place);
  elements.selectionMeta.textContent = `Selected stop: ${place.name}`;
}

function ensureActivePlaceIsVisible() {
  const places = visiblePlaces();

  if (!places.some((place) => place.id === activePlaceId)) {
    activePlaceId = places[0].id;
  }
}

function syncActiveMarkerStyles() {
  markersById.forEach((marker, markerId) => {
    const element = marker.getElement();

    if (!element) {
      return;
    }

    element.classList.toggle("is-active", markerId === activePlaceId);
  });
}

function updateMarkerVisibility() {
  const visibleIds = new Set(visiblePlaces().map((place) => place.id));

  markersById.forEach((marker, markerId) => {
    if (visibleIds.has(markerId)) {
      if (!map.hasLayer(marker)) {
        marker.addTo(map);
      }
    } else if (map.hasLayer(marker)) {
      map.removeLayer(marker);
    }
  });

  syncActiveMarkerStyles();
}

function focusPlace(placeId, options = {}) {
  const { pan = true, openPopup = true } = options;
  const place = pointsOfInterest.find((candidate) => candidate.id === placeId);

  if (!place) {
    return;
  }

  activePlaceId = place.id;
  renderDetail(place);
  renderList();
  syncActiveMarkerStyles();

  const marker = markersById.get(place.id);

  if (!marker) {
    return;
  }

  if (pan) {
    const targetZoom = Math.max(map.getZoom(), 11);
    map.flyTo(place.coords, targetZoom, {
      duration: 0.9,
      easeLinearity: 0.25
    });
  }

  if (openPopup) {
    marker.openPopup();
  }
}

function addMarkers() {
  pointsOfInterest.forEach((place) => {
    const marker = L.marker(place.coords, {
      icon: createMarkerIcon(place),
      title: place.name
    }).bindPopup(popupMarkup(place));

    marker.on("click", () => {
      focusPlace(place.id, { pan: false, openPopup: true });
    });

    marker.addTo(map);
    markersById.set(place.id, marker);
  });
}

async function addCountyOutline() {
  try {
    const response = await fetch(countyGeoJsonUrl);

    if (!response.ok) {
      throw new Error("County boundary data was not available.");
    }

    const geoJson = await response.json();
    const feature = geoJson.features.find((candidate) => {
      return candidate.id === "34025" || candidate.properties?.GEOID === "34025";
    });

    if (!feature) {
      throw new Error("Monmouth County was not found in the county GeoJSON.");
    }

    countyLayer = L.geoJSON(feature, {
      style: {
        color: "#126d82",
        weight: 2,
        opacity: 0.9,
        fillColor: "#6dc7d5",
        fillOpacity: 0.12
      },
      interactive: false
    }).addTo(map);

    countyLayer.bringToBack();
    map.fitBounds(countyLayer.getBounds().pad(0.06), { padding: [24, 24] });
  } catch (error) {
    map.fitBounds(countyBounds, { padding: [24, 24] });
    console.warn(error);
  }
}

async function initialize() {
  addMarkers();
  renderFilters();
  renderList();
  focusPlace(activePlaceId, { pan: false, openPopup: false });
  updateMarkerVisibility();
  await addCountyOutline();
}

initialize();