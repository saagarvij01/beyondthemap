const walkGrid = document.getElementById("walks-grid");
const selectedWalk = document.body.dataset.walkId || new URLSearchParams(location.search).get("walk");
const walks = selectedWalk ? window.NYC_WALKS.filter(walk => walk.id === selectedWalk) : window.NYC_WALKS;
if (!walks.length) walkGrid.textContent = "That walk was not found. Choose a route from the Explore page.";
walkGrid.classList.toggle("walks-grid--detail", Boolean(selectedWalk));

function textNode(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
}

function routeMarkerIcon(index, active) {
    return L.divIcon({
        className: "walk-map-number-shell",
        html: `<span class="walk-map-number${active ? " walk-map-number--active" : ""}">${index + 1}</span>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });
}

function drawWalkMap(element, walk, controller) {
    if (typeof L === "undefined") {
        element.textContent = "The map could not load. Use the stop links and transit notes beside the route.";
        return;
    }
    const points = walk.steps.map(step => window.NYC_PLACES.find(place => place.id === step.id)).filter(Boolean);
    const map = L.map(element, {scrollWheelZoom:false, zoomAnimation:false, fadeAnimation:false});
    controller.map = map;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:"&copy; OpenStreetMap contributors", maxZoom:19
    }).addTo(map);
    const bounds = [];
    if (walk.startPoint) {
        const start = [walk.startPoint.lat, walk.startPoint.lng];
        L.marker(start).addTo(map).bindPopup(`Start: ${walk.startPoint.label}`);
        bounds.push(start);
    }
    points.forEach((place, index) => {
        const coordinates = [place.lat, place.lng];
        const marker = L.marker(coordinates, {
            icon: routeMarkerIcon(index, false),
            title: `${index + 1}. ${place.name}`
        }).addTo(map).bindPopup(`${index + 1}. ${place.name}`);
        controller.markers.set(place.id, {marker, index});
        bounds.push(coordinates);
    });
    if (bounds.length) map.fitBounds(bounds, {padding:[32,32], maxZoom:14, animate:false});
    if (controller.activeId) focusRouteStop(controller, controller.activeId);
}

function focusRouteStop(controller, placeId) {
    controller.activeId = placeId;
    for (const [id, {marker, index}] of controller.markers) {
        marker.setIcon(routeMarkerIcon(index, id === placeId));
    }
    const selected = controller.markers.get(placeId);
    if (selected && controller.map) {
        controller.map.setView(selected.marker.getLatLng(), Math.max(controller.map.getZoom(), 15), {animate:false});
        selected.marker.openPopup();
    }
    controller.list.querySelectorAll(".walk-stop-focus").forEach(button => {
        const active = button.dataset.stopId === placeId;
        button.setAttribute("aria-pressed", String(active));
    });
}

function legDirections(walk, step, index) {
    const place = window.NYC_PLACES.find(item => item.id === step.id);
    if (!place) return null;
    const url = new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api", "1");
    if (index > 0) {
        const previous = window.NYC_PLACES.find(item => item.id === walk.steps[index - 1].id);
        const origin = previous
            ? `${previous.lat},${previous.lng}`
            : walk.startPoint
                ? `${walk.startPoint.lat},${walk.startPoint.lng}`
                : walk.start;
        url.searchParams.set("origin", origin);
    }
    url.searchParams.set("destination", `${place.lat},${place.lng}`);
    url.searchParams.set("travelmode", step.leg?.travelMode || "walking");
    return url.href;
}

function routeMapUrl(walk) {
    const url = new URL("map.html", location.href);
    url.searchParams.set("ids", walk.steps.map(step => step.id).join(","));
    url.searchParams.set("start", walk.startPoint?.label || walk.start);
    return url.href;
}

function createTimeBudget(walk) {
    const section = document.createElement("section");
    section.className = "walk-time-budget";
    const heading = textNode("h3", "", "Time budget");
    heading.id = `time-budget-${walk.id}`;
    section.setAttribute("aria-labelledby", heading.id);
    section.append(heading);
    const list = document.createElement("ul");
    for (const segment of walk.timeBudget || []) {
        const item = document.createElement("li");
        item.append(textNode("span", "", segment.label), textNode("strong", "", segment.time));
        list.append(item);
    }
    section.append(list, textNode("p", "", walk.durationScope));
    return section;
}

for (const walk of walks) {
    const article = document.createElement("article");
    article.className = "walk-card";
    const heading = textNode("h2", "", walk.title);
    const meta = textNode("p", "walk-meta", walk.borough);
    const mode = textNode("p", "walk-mode", walk.routeLabel);
    const duration = textNode("p", "walk-duration", `Time on outing: ${walk.duration}. Return travel: ${walk.returnTravel}.`);
    const summary = textNode("p", "walk-summary", walk.summary);
    const start = textNode("p", "walk-start", `Start: ${walk.start}`);
    const list = document.createElement("ol");
    list.className = "walk-stops";
    const mapPanel = selectedWalk ? document.createElement("div") : null;
    const map = selectedWalk ? document.createElement("div") : null;
    const mapId = `walk-map-${walk.id}`;
    if (map) {
        mapPanel.className = "walk-map-panel";
        map.id = mapId;
        map.className = "walk-map";
        map.setAttribute("role", "region");
        map.setAttribute("aria-label", `Map of ${walk.title} stops`);
        mapPanel.append(map);
    }
    const controller = {map:null, markers:new Map(), activeId:null, list};

    for (const [index, step] of walk.steps.entries()) {
        const place = window.NYC_PLACES.find(item => item.id === step.id);
        if (!place) continue;
        const item = document.createElement("li");
        const focus = selectedWalk ? textNode("button", "walk-stop-focus", "") : textNode("strong", "walk-stop-static", place.name);
        if (selectedWalk) {
            focus.type = "button";
            focus.dataset.stopId = place.id;
            focus.setAttribute("aria-controls", mapId);
            focus.setAttribute("aria-pressed", "false");
            focus.append(
                textNode("span", "walk-stop-number", String(index + 1).padStart(2, "0")),
                textNode("span", "", place.name)
            );
            focus.addEventListener("click", () => focusRouteStop(controller, place.id));
        }
        const leg = document.createElement("div");
        leg.className = "walk-leg";
        leg.append(
            textNode("strong", "", `Getting there · ${step.leg.mode} · ${step.leg.time}`),
            textNode("p", "", step.leg.instruction)
        );
        const directions = textNode("a", "walk-leg-link", index === 0 ? `Directions to ${place.name} ↗` : "Open directions ↗");
        directions.href = legDirections(walk, step, index);
        directions.target = "_blank";
        directions.rel = "noopener noreferrer";
        leg.append(directions);
        if (walk.id === "staten-island" && index === 0) {
            const ferry = textNode("a", "walk-leg-link", "Ferry service ↗");
            ferry.href = walk.sources[0][1];
            ferry.target = "_blank";
            ferry.rel = "noopener noreferrer";
            leg.append(ferry);
        }
        const link = textNode("a", "", "See stop on map →");
        link.href = `map.html?place=${encodeURIComponent(place.id)}`;
        item.append(focus, textNode("p", "walk-stop-tip", step.tip), leg, link);
        list.append(item);
    }

    const routeLayout = document.createElement("div");
    routeLayout.className = selectedWalk ? "walk-route-layout walk-route-layout--detail" : "walk-route-layout";
    routeLayout.append(list);
    if (mapPanel) routeLayout.append(mapPanel);
    const budget = createTimeBudget(walk);
    const timing = textNode("p", "walk-timing", `Timing: ${walk.timingFact}`);
    const transit = textNode("p", "", `Getting around: ${walk.transit}`);
    const access = textNode("p", "", `Access: ${walk.access}`);
    const fallback = textNode("p", "walk-fallback", `If a stop is closed: ${walk.fallback}`);
    const actions = document.createElement("div");
    actions.className = "walk-actions";
    if (!selectedWalk) {
        const route = textNode("a", "", "Open walk →");
        route.href = `walk-${encodeURIComponent(walk.id)}.html`;
        actions.append(route);
    }
    const mapLink = textNode("a", "", "Open numbered route map →");
    mapLink.href = routeMapUrl(walk);
    const plan = textNode("a", "", "Add to trip →");
    plan.href = `planner.html?walk=${encodeURIComponent(walk.id)}`;
    actions.append(mapLink, plan);
    if (selectedWalk && walk.returnPlan) {
        const returnPlan = textNode("p", "walk-return", `Return: ${walk.returnPlan}`);
        const lastPlace = window.NYC_PLACES.find(item => item.id === walk.steps.at(-1).id);
        const returnLink = textNode("a", "walk-leg-link", "Directions back to the start ↗");
        const returnUrl = new URL("https://www.google.com/maps/dir/");
        returnUrl.searchParams.set("api", "1");
        returnUrl.searchParams.set("origin", lastPlace ? `${lastPlace.lat},${lastPlace.lng}` : walk.steps.at(-1).id);
        returnUrl.searchParams.set("destination", walk.startPoint
            ? `${walk.startPoint.lat},${walk.startPoint.lng}`
            : walk.start);
        returnUrl.searchParams.set("travelmode", "transit");
        returnLink.href = returnUrl.href;
        returnLink.target = "_blank";
        returnLink.rel = "noopener noreferrer";
        actions.append(returnPlan, returnLink);
    }
    const sources = document.createElement("p");
    sources.className = "walk-sources";
    sources.append("Route references checked December 13, 2026: ");
    walk.sources.forEach(([label, url], index) => {
        if (index) sources.append(" · ");
        const link = textNode("a", "", label);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        sources.append(link);
    });
    article.append(meta, mode, heading, duration, summary, start, routeLayout, budget, timing, transit, access, fallback, actions, sources);
    walkGrid.append(article);
    if (map) requestAnimationFrame(() => drawWalkMap(map, walk, controller));
}
