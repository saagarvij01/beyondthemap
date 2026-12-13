const walkGrid = document.getElementById("walks-grid");
const selectedWalk = document.body.dataset.walkId || new URLSearchParams(location.search).get("walk");
const walks = selectedWalk ? window.NYC_WALKS.filter(walk => walk.id === selectedWalk) : window.NYC_WALKS;
if (!walks.length) walkGrid.textContent = "That walk was not found. Choose a route from the Explore page.";

function textNode(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
}

function drawWalkMap(element, walk) {
    if (typeof L === "undefined") {
        element.textContent = "The map could not load. Use the stop links and transit notes above.";
        return;
    }
    const points = walk.steps.map(step => window.NYC_PLACES.find(place => place.id === step.id)).filter(Boolean);
    const map = L.map(element, {scrollWheelZoom:false, zoomAnimation:false, fadeAnimation:false});
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:"&copy; OpenStreetMap contributors", maxZoom:19
    }).addTo(map);
    const bounds = [];
    if (walk.startPoint) {
        const start = [walk.startPoint.lat, walk.startPoint.lng];
        L.marker(start).addTo(map).bindPopup(walk.startPoint.label);
        bounds.push(start);
    }
    points.forEach((place, index) => {
        const coordinates = [place.lat, place.lng];
        const icon = L.divIcon({
            className: "walk-map-number-shell",
            html: `<span class="walk-map-number">${index + 1}</span>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });
        L.marker(coordinates, {icon, title: `${index + 1}. ${place.name}`}).addTo(map).bindPopup(`${index + 1}. ${place.name}`);
        bounds.push(coordinates);
    });
    if (bounds.length) map.fitBounds(bounds, {padding:[32,32], maxZoom:14, animate:false});
}

function legDirections(walk, step, index) {
    const place = window.NYC_PLACES.find(item => item.id === step.id);
    if (!place) return null;
    const previous = index
        ? window.NYC_PLACES.find(item => item.id === walk.steps[index - 1].id)
        : null;
    const origin = previous
        ? `${previous.lat},${previous.lng}`
        : walk.startPoint
            ? `${walk.startPoint.lat},${walk.startPoint.lng}`
            : walk.start;
    const url = new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api", "1");
    url.searchParams.set("origin", origin);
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

for (const walk of walks) {
    const article = document.createElement("article");
    article.className = "walk-card";
    const heading = textNode("h2", "", walk.title);
    const meta = textNode("p", "walk-meta", `${walk.borough} · ${walk.duration}`);
    const mode = textNode("p", "walk-mode", walk.routeLabel);
    const summary = textNode("p", "", walk.summary);
    const start = textNode("p", "walk-start", `Start: ${walk.start}`);
    const list = document.createElement("ol");
    list.className = "walk-stops";
    for (const [index, step] of walk.steps.entries()) {
        const place = window.NYC_PLACES.find(item => item.id === step.id);
        if (!place) continue;
        const item = document.createElement("li");
        const leg = document.createElement("div");
        leg.className = "walk-leg";
        leg.append(
            textNode("strong", "", `Getting there · ${step.leg.mode} · ${step.leg.time}`),
            textNode("p", "", step.leg.instruction)
        );
        const directions = textNode("a", "walk-leg-link", "Open directions ↗");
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
        item.append(textNode("strong", "", place.name), textNode("p", "", step.tip), leg, link);
        list.append(item);
    }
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
    const mapLink = textNode("a", "", "Map the stops →");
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
        returnUrl.searchParams.set("travelmode", walk.routeType === "ferry-bus" ? "transit" : "transit");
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
    article.append(meta, mode, heading, summary, start, list, timing, transit, access, fallback);
    if (selectedWalk) {
        const map = document.createElement("div");
        map.className = "walk-map";
        map.setAttribute("role", "region");
        map.setAttribute("aria-label", `Map of ${walk.title} stops`);
        article.append(map);
        walkGrid.append(article);
        requestAnimationFrame(() => drawWalkMap(map, walk));
    } else walkGrid.append(article);
    article.append(actions, sources);
}
