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
    const map = L.map(element, {scrollWheelZoom:false});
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
        L.marker(coordinates).addTo(map).bindPopup(`${index + 1}. ${place.name}`);
        bounds.push(coordinates);
    });
    if (bounds.length) map.fitBounds(bounds, {padding:[32,32], maxZoom:14});
}

for (const walk of walks) {
    const article = document.createElement("article");
    article.className = "walk-card";
    const heading = textNode("h2", "", walk.title);
    const meta = textNode("p", "walk-meta", `${walk.borough} · ${walk.duration}`);
    const summary = textNode("p", "", walk.summary);
    const start = textNode("p", "", `Start: ${walk.start}`);
    const list = document.createElement("ol");
    list.className = "walk-stops";
    for (const step of walk.steps) {
        const place = window.NYC_PLACES.find(item => item.id === step.id);
        if (!place) continue;
        const item = document.createElement("li");
        const link = textNode("a", "", "See on map →");
        link.href = `map.html?place=${encodeURIComponent(place.id)}`;
        item.append(textNode("strong", "", place.name), textNode("p", "", step.tip), link);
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
    mapLink.href = `map.html?ids=${walk.steps.map(step => encodeURIComponent(step.id)).join(",")}`;
    const plan = textNode("a", "", "Add to trip →");
    plan.href = `planner.html?walk=${encodeURIComponent(walk.id)}`;
    actions.append(mapLink, plan);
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
    article.append(meta, heading, summary, start, list, timing, transit, access, fallback);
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
