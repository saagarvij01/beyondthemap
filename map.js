const mapPlaces = window.NYC_PLACES.filter(place => place.status !== "closed");
document.getElementById("map-total").textContent = String(mapPlaces.length);
const mapList = document.getElementById("map-places");
const mapMore = document.createElement("button");
mapMore.type = "button";
mapMore.className = "filter place-index-more";
mapMore.textContent = "Show 24 more places";
mapMore.setAttribute("aria-controls", "map-places");
mapList.after(mapMore);
let visibleMapCount = 24;
const mapSearch = document.getElementById("map-search");
const mapCount = document.getElementById("map-count");
const emptyMessage = document.getElementById("map-empty");
const filterButtons = document.querySelectorAll(".map-filter");
const mapBorough = document.getElementById("map-borough");
const mapArea = document.getElementById("map-area");
function updateMapAreas() {
    const current = mapArea.value;
    const areas = [...new Set(mapPlaces.filter(p => !mapBorough.value || p.borough === mapBorough.value).map(p => p.neighborhood))].sort();
    mapArea.replaceChildren(new Option("Every area", ""), ...areas.map(a => new Option(a, a)));
    mapArea.value = areas.includes(current) ? current : "";
}
const mapElement = document.getElementById("city-map");
const mapPage = document.querySelector(".map-page");
const mobileMap = window.matchMedia("(max-width: 760px)");
const selectedPanel = document.getElementById("map-selected");
const query = new URLSearchParams(window.location.search);
const focusedIds = new Set((query.get("ids") || "").split(",").filter(Boolean));
const orderedIds = [...new Set((query.get("ids") || "").split(",").filter(id =>
    mapPlaces.some(place => place.id === id)
))];
const routePanel = document.getElementById("map-route");
const routeStops = document.getElementById("map-route-stops");
mapSearch.value = query.get("search") || "";
function shareMapView() {
    const url = new URL(window.location.href);
    for (const [key, value] of [["category", activeMapFilter === "all" ? "" : activeMapFilter], ["borough", mapBorough.value], ["area", mapArea.value], ["search", mapSearch.value.trim()]]) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
    }
    url.searchParams.delete("place");
    history.replaceState(null, "", url);
}
const typeLabels = {visit:"Visit", eat:"Eat", stay:"Stay"};
const categoryLabels = {
    sights:"Sight",
    parks:"Park",
    museums:"Museum",
    shopping:"Shopping",
    markets:"Market",
    food:"Food",
    stay:"Stay"
};
let activeMapFilter = query.get("category") || "all";
let cityMap = null;
let markerLayer = null;
let currentMapView = "map";
let selectedPlaceId = null;
let selectionReturnView = "map";
let selectionReturnFocus = null;
const markerById = new Map();
let displayedMarkerIds = new Set();
let mapImageObserver = null;
if ("IntersectionObserver" in window) {
    mapImageObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const image = entry.target;
            const place = mapPlaces.find(item => item.id === image.dataset.placeImageId);
            mapImageObserver.unobserve(image);
            delete image.dataset.placeImageId;
            if (place) window.loadNYCPlaceImage(image, place);
        });
    });
}

document.getElementById("year").textContent = new Date().getFullYear();

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function straightLineDistanceKm(a, b) {
    const rad = value => value * Math.PI / 180;
    const lat1 = rad(a.lat), lat2 = rad(b.lat);
    const dLat = lat2 - lat1, dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function getRelatedPlaces(place, limit = 3, accepts = () => true) {
    const seen = new Set([place.id]);
    const interests = new Set(place.interests || []);
    return mapPlaces
        .filter(item => {
            if (seen.has(item.id) || !accepts(item) || item.status === "closed" || item.borough !== place.borough ||
                item.neighborhood !== place.neighborhood || straightLineDistanceKm(place, item) > 1.5) return false;
            seen.add(item.id);
            return true;
        })
        .map(item => ({
            item,
            shared: (item.interests || []).reduce((count, interest) => count + Number(interests.has(interest)), 0),
            distance: straightLineDistanceKm(place, item)
        }))
        .sort((a, b) => b.shared - a.shared || a.distance - b.distance)
        .slice(0, limit)
        .map(result => result.item);
}

function markerClass(place) {
    if (place.category === "shopping" || place.category === "markets") return "shopping";
    return place.type;
}

function mapTypeLabel(place) {
    if (place.category === "shopping" || place.category === "markets") {
        return "Shopping";
    }
    return typeLabels[place.type];
}

function selectPlace(place, focusPanel = false, returnFocus = document.activeElement) {
    if (selectedPanel.hidden || selectedPlaceId !== place.id) {
        selectedPlaceId = place.id;
        selectionReturnView = currentMapView;
        selectionReturnFocus = returnFocus instanceof HTMLElement && returnFocus !== document.body
            ? returnFocus
            : null;
    }
    const title = makeElement("h2", "", place.name);
    const area = makeElement("p", "map-selected-area", `${place.neighborhood} · ${place.borough}`);
    const description = makeElement("p", "", place.description);
    const where = makeElement("p", "", `Where to go: ${place.entrance || place.address || "Pin is approximate; check the venue for its exact entrance."}`);
    const close = makeElement("button", "map-selected-close", "Close details");
    close.type = "button";
    close.addEventListener("click", () => {
        cityMap?.closePopup();
        selectedPanel.hidden = true;
        mapPage.classList.remove("map-has-selection");
        selectedPlaceId = null;
        const url = new URL(window.location.href);
        url.searchParams.delete("place");
        history.replaceState(null, "", url);
        const returnView = selectionReturnView;
        const returnFocusTarget = selectionReturnFocus;
        selectionReturnFocus = null;
        setMapView(returnView);
        requestAnimationFrame(() => {
            const fallback = returnView === "list" ? mapViewList : mapViewMap;
            const focusTarget = returnFocusTarget?.isConnected && returnFocusTarget.getClientRects().length
                ? returnFocusTarget
                : fallback.getClientRects().length ? fallback : mapSearch;
            focusTarget.focus({preventScroll: true});
        });
    });
    const directions = makeElement("a", "map-selected-primary", "Directions ↗");
    directions.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.lat + "," + place.lng)}`;
    directions.target = "_blank";
    directions.rel = "noopener noreferrer";
    const moreActions = makeElement("details", "map-selected-more");
    moreActions.append(makeElement("summary", "", "More actions"));
    const actions = makeElement("div", "map-selected-actions");
    const reference = makeElement("a", "", place.websiteLabel ? place.websiteLabel + " ↗" :
        place.website.includes("openstreetmap.org/search") ? "Area map reference ↗" : "Operator details ↗");
    reference.href = place.website;
    const plan = makeElement("a", "", "Add this place to a draft →");
    plan.href = `planner.html?place=${encodeURIComponent(place.id)}`;
    const source = makeElement("a", "", "Source & photo credit →");
    source.href = `sources.html#${encodeURIComponent(place.id)}`;
    actions.append(reference);
    if (['visit','eat'].includes(place.type)) actions.append(plan);
    actions.append(source, window.BTMSaved.shareButton(`map.html?place=${encodeURIComponent(place.id)}`));
    for (const [url, label] of window.NYC_VISITOR_LINKS(place)) {
        const link = makeElement("a", "", label + " ↗");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        actions.append(link);
    }
    reference.target = "_blank";
    reference.rel = "noopener noreferrer";
    moreActions.append(actions);
    const information = makeElement("details", "map-selected-information");
    information.append(makeElement("summary", "", "Place details and visitor notes"), description, where);
    if (place.visitorGuidance) information.append(makeElement("p", "", place.visitorGuidance.note));
    if (place.type === "eat") information.append(makeElement("p", "", "Cuisine: " + (place.cuisine || "Not specified")));
    if (place.visitTip) information.append(makeElement("p", "", place.visitTip));
    information.open = true;
    const outings = (window.NYC_ALL_WALKS || []).filter(w => w.steps.some(step => step.id === place.id));
    const connections = makeElement('section', 'map-selected-related');
    connections.append(makeElement('h3', '', 'Explore connections'));
    const connectionLinks = makeElement('ul', 'map-selected-related-list');
    for (const walk of outings.slice(0, 3)) {
        const row = makeElement('li'), link = makeElement('a', '', `Outing: ${walk.title}`);
        link.href = window.NYC_WALK_URL(walk.id); row.append(link); connectionLinks.append(row);
    }
    const boroughAnchor = {'Manhattan':'manhattan','Brooklyn':'brooklyn','Queens':'queens','The Bronx':'bronx','Staten Island':'staten'}[place.borough];
    if (boroughAnchor) {
        const row = makeElement('li'), link = makeElement('a', '', `${place.borough} history guide`);
        link.href = `boroughs.html#${boroughAnchor}`; row.append(link); connectionLinks.append(row);
    }
    connections.append(connectionLinks);
    const culturalConnection = {
        "weeksville-heritage-center": ["brooklyn-museum", "Compare community history with the museum’s art collections."],
        "noguchi-museum": ["socrates-sculpture-park", "Compare the museum’s sculpture garden with a separate outdoor art space."],
        "bronx-documentary-center": ["bronx-museum-of-arts", "Explore another Bronx approach to contemporary visual culture."],
        "alice-austen-house": ["snug-harbor", "Compare a photographer’s house with the island’s historic cultural campus."]
    }[place.id];
    if (culturalConnection) {
        const relatedPlace = mapPlaces.find(item => item.id === culturalConnection[0] && item.status !== "closed");
        if (relatedPlace) {
            const note = makeElement("p", "", culturalConnection[1] + " Plan travel separately.");
            const link = makeElement("a", "", relatedPlace.name);
            link.href = `map.html?place=${encodeURIComponent(relatedPlace.id)}`;
            note.append(" ", link);
            connections.append(note);
        }
    }
    information.append(connections);
    const dining = place.type !== 'eat' ? getRelatedPlaces(place, 2, item => item.type === 'eat') : [];
    if (dining.length) {
        const section = makeElement('section', 'map-selected-related');
        section.append(makeElement('h3', '', 'Food in the same neighborhood'));
        const list = makeElement('ul', 'map-selected-related-list');
        for (const item of dining) {
            const row = makeElement('li'), link = makeElement('a', '', item.name);
            link.href = `map.html?place=${encodeURIComponent(item.id)}`; row.append(link); list.append(row);
        }
        section.append(list, makeElement('p', '', 'Check locations and travel directions before adding a meal.'));
        information.append(section);
    }
    const sameArea = getRelatedPlaces(place, 3, item => !dining.some(food => food.id === item.id));
    if (sameArea.length) {
        const related = makeElement("section", "map-selected-related");
        related.append(
            makeElement("h3", "", `More listings in ${place.neighborhood}`),
            makeElement("p", "", "These places share the neighborhood label in our directory; check their locations and directions before combining them.")
        );
        const links = makeElement("ul", "map-selected-related-list");
        sameArea.forEach(item => {
            const row = makeElement("li");
            const link = makeElement("a", "", `${item.name} · ${categoryLabels[item.category] || item.category}`);
            link.href = `map.html?place=${encodeURIComponent(item.id)}`;
            row.append(link);
            links.append(row);
        });
        related.append(links);
        information.append(related);
    }
    selectedPanel.replaceChildren(title, area, close, directions, window.BTMSaved.button(place),
        window.createNYCPlacePhoto(place, "map-selected-photo"), information, moreActions);
    const returnPath = query.get("return");
    if (returnPath) {
        try {
            const destination = new URL(returnPath, window.location.href);
            const allowed = ["places.html", "saved.html"].map(path => new URL(path, window.location.href));
            if (allowed.some(page => destination.origin === page.origin && destination.pathname === page.pathname)) {
                const back = makeElement("a", "map-outbound", destination.pathname.endsWith("saved.html") ? "Return to saved places →" : "Return to filtered Places →");
                back.href = destination.href;
                selectedPanel.prepend(back);
            }
        } catch { /* Ignore malformed return links. */ }
    }
    if (window.NYC_HAS_DOCUMENTED_PHOTO?.(place)) {
        const credit = window.NYC_PHOTO_CREDITS[place.id];
        information.append(makeElement("p", "map-selected-credit", `Photo: ${credit.credit} · ${credit.license}`));
    }
    selectedPanel.hidden = false;
    mapPage.classList.add("map-has-selection");
    if (focusPanel) {
        if (!mobileMap.matches) selectedPanel.scrollIntoView({block: "nearest"});
        selectedPanel.focus({preventScroll: true});
    }
}

function createMapEntry(place) {
    const entry = makeElement("article", "map-place");
    const button = makeElement("button", "map-place-button");
    button.type = "button";
    button.setAttribute("aria-label", "Show " + place.name + " on the map");

    const image = makeElement("img", "map-place-image");
    image.alt = place.name;
    image.loading = "lazy";
    image.width = 800;
    image.height = 450;
    if (mapImageObserver) {
        image.dataset.placeImageId = place.id;
    } else {
        window.loadNYCPlaceImage(image, place);
    }
    const areaView = makeElement("span", "area-view-label", window.NYC_PHOTO_LABEL(place));
    areaView.hidden = !areaView.textContent;

    const topline = makeElement("span", "map-place-topline");
    topline.append(
        makeElement("span", "map-place-category", mapTypeLabel(place) === categoryLabels[place.category] ? mapTypeLabel(place) : mapTypeLabel(place) + " / " + categoryLabels[place.category]),
        makeElement("span", "map-place-borough", place.borough)
    );
    button.append(
        image,
        areaView,
        topline,
        makeElement("span", "map-place-name", place.name),
        makeElement("span", "map-place-description", place.neighborhood + " · " + place.description)
    );
    button.addEventListener("click", () => {
        selectPlace(place, true, button);
        if (mobileMap.matches) {
            setMapView("map");
            if (cityMap) {
                mapElement.scrollIntoView({
                    block: "start",
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
                });
            }
        }
        const marker = markerById.get(place.id);
        if (!cityMap || !marker) return;

        if (markerLayer.zoomToShowLayer) {
            markerLayer.zoomToShowLayer(marker, () => {
                // A delayed cluster zoom must not reopen a closed or changed selection.
                if (selectedPlaceId !== place.id) return;
                cityMap.setView(marker.getLatLng(), 16);
                marker.openPopup();
            });
        } else {
            cityMap.setView(marker.getLatLng(), 16);
            marker.openPopup();
        }
    });

    const outbound = makeElement("a", "map-outbound", place.website.includes("openstreetmap.org/search") ? "Find this area ↗" : place.type === "stay" ? "Hotel website ↗" : "Venue details ↗");
    outbound.href = place.website;
    outbound.target = "_blank";
    outbound.rel = "noopener noreferrer";
    const directions = makeElement("a", "map-outbound", "Directions to pin ↗");
    directions.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.lat + "," + place.lng)}`;
    directions.target = "_blank";
    directions.rel = "noopener noreferrer";
    entry.append(button, outbound, directions);
    return entry;
}

function matchesFilter(place, searchText) {
    const matchesCategory = activeMapFilter === "all" ||
        (activeMapFilter === "shopping"
            ? place.category === "shopping" || place.category === "markets"
            : place.type === activeMapFilter && !["shopping", "markets"].includes(place.category));
    const haystack = [
        place.name,
        place.id,
        place.borough,
        place.neighborhood,
        place.category,
        place.type,
        place.description
    ].join(" ").toLowerCase();
    const normalizedSearch = ({"museum of modern art":"moma", "statue of libery":"statue-of-liberty"})[searchText] || searchText;
    return matchesCategory && (!mapBorough.value || place.borough === mapBorough.value) && (!mapArea.value || place.neighborhood === mapArea.value) && haystack.includes(normalizedSearch);
}

function renderMapPlaces() {
    const searchText = mapSearch.value.trim().toLowerCase();
    const visiblePlaces = mapPlaces.filter(place => (!focusedIds.size || focusedIds.has(place.id)) && matchesFilter(place, searchText));
    if (orderedIds.length) {
        const order = new Map(orderedIds.map((id, index) => [id, index]));
        visiblePlaces.sort((a, b) => (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER));
    }
    mapImageObserver?.disconnect();
    mapList.replaceChildren(...visiblePlaces.slice(0, visibleMapCount).map(createMapEntry));
    mapList.querySelectorAll("img[data-place-image-id]").forEach(image => mapImageObserver?.observe(image));
    mapMore.hidden = visiblePlaces.length <= visibleMapCount;
    mapMore.textContent = `Show ${Math.min(24, Math.max(0, visiblePlaces.length - visibleMapCount))} more places`;
    mapCount.textContent = `Showing ${Math.min(visibleMapCount, visiblePlaces.length)} of ${visiblePlaces.length} places`;
    emptyMessage.hidden = visiblePlaces.length !== 0;

    filterButtons.forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.mapFilter === activeMapFilter));
    });

    if (markerLayer) {
        const nextIds = new Set(visiblePlaces.map(place => place.id));
        const removed = [...displayedMarkerIds].filter(id => !nextIds.has(id)).map(id => markerById.get(id));
        const added = [...nextIds].filter(id => !displayedMarkerIds.has(id)).map(id => markerById.get(id));
        // Preserve existing markers and the visitor's zoom when the result set is unchanged.
        if (removed.length || added.length) {
            if (markerLayer.removeLayers) markerLayer.removeLayers(removed);
            else removed.forEach(marker => markerLayer.removeLayer(marker));
            if (markerLayer.addLayers) markerLayer.addLayers(added);
            else added.forEach(marker => markerLayer.addLayer(marker));
            displayedMarkerIds = nextIds;
            if (visiblePlaces.length) {
                const bounds = L.latLngBounds(visiblePlaces.map(place => [place.lat, place.lng]));
                cityMap.fitBounds(bounds, {padding: [28, 28], maxZoom: focusedIds.size ? 15 : 11, animate: false});
            }
        }
    }
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        visibleMapCount = 24;
        activeMapFilter = button.dataset.mapFilter;
        renderMapPlaces();
        shareMapView();
    });
});

mapMore.addEventListener("click", () => {
    const firstNew = visibleMapCount;
    visibleMapCount += 24;
    renderMapPlaces();
    mapList.children[firstNew]?.querySelector(".map-place-button")?.focus();
});
mapSearch.addEventListener("input", () => {
    visibleMapCount = 24;
    if (mobileMap.matches && mapPage.classList.contains("map-mobile-enhanced") && mapSearch.value.trim()) setMapView("list");
    renderMapPlaces();
    shareMapView();
});
mapBorough.addEventListener("change", () => {visibleMapCount = 24; updateMapAreas(); renderMapPlaces(); shareMapView();});
mapArea.addEventListener("change", () => {visibleMapCount = 24; renderMapPlaces(); shareMapView();});
updateMapAreas();
if (["Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island"].includes(query.get("borough"))) { mapBorough.value = query.get("borough"); updateMapAreas(); }
if ([...mapArea.options].some(option => option.value === query.get("area"))) mapArea.value = query.get("area");
document.getElementById("map-reset").addEventListener("click", () => {
    visibleMapCount = 24;
    selectedPanel.hidden = true;
    mapPage.classList.remove("map-has-selection");
    selectedPlaceId = null;
    selectionReturnFocus = null;
    activeMapFilter = "all";
    focusedIds.clear();
    const resetUrl = new URL(window.location.href); resetUrl.searchParams.delete("ids"); resetUrl.searchParams.delete("start"); resetUrl.searchParams.delete("walk"); history.replaceState(null, "", resetUrl);
    routePanel.hidden = true;
    routeStops.replaceChildren();
    mapSearch.value = "";
    mapBorough.value = "";
    updateMapAreas();
    renderMapPlaces();
    shareMapView();
});

if (typeof L === "undefined") {
    mapElement.replaceChildren(makeElement("p", "map-fallback", "The map components could not load. Use the place list and official links on this page."));
} else {
    const fallback = mapElement.querySelector(".map-fallback");
    if (fallback) fallback.remove();

    cityMap = L.map(mapElement, {scrollWheelZoom: false, maxZoom: 19}).setView([40.7128, -73.95], 10);
    window.attachNYCMapTiles(cityMap);

    if (typeof L.markerClusterGroup === "function") {
        markerLayer = L.markerClusterGroup({
            maxClusterRadius: zoom => zoom < 12 ? 78 : zoom < 15 ? 54 : 34,
            disableClusteringAtZoom: 16,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false,
            zoomToBoundsOnClick: true,
            iconCreateFunction: cluster => {
                const count = cluster.getChildCount();
                const size = count < 10 ? "small" : count < 30 ? "medium" : "large";
                return L.divIcon({
                    className: "map-cluster-shell",
                    html: '<span class="map-cluster map-cluster--' + size + '" role="img" aria-label="' + count + ' places. Zoom in to explore.">' + count + "</span>",
                    iconSize: [42, 42],
                    iconAnchor: [21, 21]
                });
            }
        });
    } else {
        markerLayer = L.featureGroup();
        mapElement.classList.add("map-clustering-unavailable");
    }
    cityMap.addLayer(markerLayer);

    mapPlaces.forEach((place, index) => {
        const routeIndex = orderedIds.indexOf(place.id);
        const icon = L.divIcon({
            className: "",
            html: '<span class="map-marker map-marker--' + markerClass(place) + '">' + String(routeIndex >= 0 ? routeIndex + 1 : index + 1).padStart(2, "0") + "</span>",
            iconSize: [28, 28],
            iconAnchor: [14, 14]
        });
        const markerLabel = `Show ${place.name} on the map`;
        const marker = L.marker([place.lat, place.lng], {
            icon,
            title: markerLabel,
            alt: markerLabel
        });
        marker.on("add", () => marker.getElement()?.setAttribute("aria-label", markerLabel));
        // Leaflet calls this only when the marker opens, avoiding a photo and
        // popup subtree for every place during initial map setup.
        marker.bindPopup(() => {
            const popup = document.createElement("div");
            popup.className = "map-popup";
            const popupPhoto = window.createNYCPlacePhoto(place, "map-popup-photo");
            popup.append(
                popupPhoto,
                makeElement("strong", "", place.name),
                makeElement("span", "", place.neighborhood + " · " + place.borough),
                makeElement("p", "", place.description)
            );
            const popupLink = makeElement("a", "", "Details ↗");
            popupLink.href = place.website;
            popupLink.target = "_blank";
            popupLink.rel = "noopener noreferrer";
            popup.append(popupLink);
            const directionsLink = makeElement("a", "", "Directions to pin ↗");
            directionsLink.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.lat + "," + place.lng)}`;
            directionsLink.target = "_blank";
            directionsLink.rel = "noopener noreferrer";
            popup.append(directionsLink);
            if (['visit', 'eat'].includes(place.type) && place.status !== 'closed') {
                const planLink = makeElement("a", "", "Start a plan here →");
                planLink.href = "planner.html?place=" + encodeURIComponent(place.id);
                popup.append(planLink);
            }
            return popup;
        });
        marker.on("click", () => {
            selectPlace(place, true, marker.getElement());
            const url = new URL(window.location.href);
            url.searchParams.set("place", place.id);
            history.replaceState(null, "", url);
            if (mobileMap.matches) cityMap.closePopup();
        });
        marker.on("popupopen", () => {
            // Programmatic popups can arrive after a visitor closes the detail panel.
            // A marker click selects the place separately.
            if (selectedPlaceId !== place.id) {
                queueMicrotask(() => {
                    if (selectedPlaceId !== place.id) marker.closePopup();
                });
            } else if (mobileMap.matches) cityMap.closePopup();
        });
        markerById.set(place.id, marker);
    });
}

if (!["all", "visit", "eat", "stay", "shopping"].includes(activeMapFilter)) {
    activeMapFilter = "all";
}

renderMapPlaces();

const targetPlace = query.get("place");
if (targetPlace) {
    const place = mapPlaces.find(item => item.name === targetPlace || item.id === targetPlace);
    if (place) selectPlace(place);
}
if (targetPlace && cityMap) {
    const place = mapPlaces.find(item => item.name === targetPlace || item.id === targetPlace);
    if (place) {
        activeMapFilter = "all";
        mapBorough.value = ""; updateMapAreas();
        mapSearch.value = "";
        renderMapPlaces();
        const marker = markerById.get(place.id);
        if (markerLayer.zoomToShowLayer) {
            markerLayer.zoomToShowLayer(marker, () => {
                if (selectedPlaceId !== place.id) return;
                cityMap.setView(marker.getLatLng(), 16);
                marker.openPopup();
                if (mobileMap.matches) mapElement.scrollIntoView({block: "start"});
            });
        } else {
            cityMap.setView(marker.getLatLng(), 16);
            marker.openPopup();
            if (mobileMap.matches) mapElement.scrollIntoView({block: "start"});
        }
    }
}

if (cityMap) {
    window.setTimeout(() => cityMap.invalidateSize(), 0);
}

if (orderedIds.length) {
    routePanel.hidden = false;
    const start = query.get("start");
    if (start) {
        const item = document.createElement("li");
        item.append(makeElement("strong", "", `Start: ${start}`));
        routeStops.append(item);
    }
    orderedIds.forEach((id, index) => {
        const place = mapPlaces.find(item => item.id === id);
        if (!place) return;
        const item = document.createElement("li");
        const button = makeElement("button", "map-route-stop", `${String(index + 1).padStart(2, "0")} · ${place.name}`);
        button.type = "button";
        button.addEventListener("click", () => {
            selectPlace(place, true, button);
            if (mobileMap.matches) {
                setMapView("map");
                mapElement.scrollIntoView({
                    block: "start",
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
                });
            }
            const marker = markerById.get(place.id);
            if (!cityMap || !marker) return;
            if (markerLayer.zoomToShowLayer) {
                markerLayer.zoomToShowLayer(marker, () => {
                    if (selectedPlaceId !== place.id) return;
                    cityMap.setView(marker.getLatLng(), 16);
                    marker.openPopup();
                    if (mobileMap.matches) mapElement.scrollIntoView({block: "start"});
                });
            } else {
                cityMap.setView(marker.getLatLng(), 16);
                marker.openPopup();
                if (mobileMap.matches) mapElement.scrollIntoView({block: "start"});
            }
        });
        item.append(button);
        routeStops.append(item);
    });
    const walk = window.NYC_ALL_WALKS?.find(item => item.id === query.get("walk"));
    if (walk && walk.steps.map(step => step.id).join(",") === orderedIds.join(",")) {
        const actions = document.createElement("div");
        actions.className = "map-route-actions";
        const details = makeElement("a", "learn-more", "Return to outing details →");
        details.href = window.NYC_WALK_URL(walk.id);
        const plan = makeElement("a", "learn-more", "Build this outing into a trip →");
        plan.href = `planner.html?walk=${encodeURIComponent(walk.id)}`;
        actions.append(details, plan);
        routePanel.append(actions);
    }
}

const mapViewMap=document.getElementById('map-view-map');
const mapViewList=document.getElementById('map-view-list');
if (typeof L !== 'undefined') mapPage.classList.add('map-mobile-enhanced');
function setMapView(view) {
    currentMapView = view;
    mapPage.classList.toggle('map-list-view',view==='list');
    mapViewMap.setAttribute('aria-pressed',String(view==='map'));
    mapViewList.setAttribute('aria-pressed',String(view==='list'));
    if (view==='map'&&cityMap) requestAnimationFrame(()=>cityMap.invalidateSize());
}
mapViewMap.addEventListener('click',()=>setMapView('map'));
mapViewList.addEventListener('click',()=>setMapView('list'));
if (mobileMap.matches && mapPage.classList.contains("map-mobile-enhanced") && mapSearch.value.trim() &&
    !query.get("place") && !query.get("ids")) setMapView("list");

if (mobileMap.matches && !navigator.onLine && mapPage.classList.contains("map-mobile-enhanced") &&
    !query.get("place") && !query.get("ids")) setMapView("list");
