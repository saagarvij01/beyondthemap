const walkGrid = document.getElementById("walks-grid");
const collectionDetail = document.body.hasAttribute("data-collection-detail");
const selectedWalk = document.body.dataset.walkId || new URLSearchParams(location.search).get("walk");
const walks = selectedWalk ? window.NYC_ALL_WALKS.filter(walk => walk.id === selectedWalk && (!collectionDetail || walk.collection)) : window.NYC_WALKS;
if (collectionDetail) {
    const walk = walks[0];
    const intro = document.getElementById("outing-intro");
    if (!walk || !walk.collection) {
        intro.hidden = true;
        walkGrid.replaceChildren();
        const back = document.createElement("a");
        back.href = "walks.html";
        back.textContent = "Return to the outing collection →";
        walkGrid.append("That outing was not found. ", back);
    } else {
        document.title = walk.title + " | Beyond the Map";
        document.getElementById("outing-canonical").href = "https://beyondthemap.pages.dev/outing?walk=" + encodeURIComponent(walk.id);
        document.querySelector('meta[name="description"]').content = walk.summary;
        document.querySelector('meta[property="og:url"]').content = document.getElementById("outing-canonical").href;
        document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
        document.querySelector('meta[property="og:description"]')?.setAttribute('content', walk.summary);
        document.getElementById("outing-title").textContent = walk.title;
        document.getElementById("outing-kicker").textContent = walk.borough + " · Borough outing";
        document.getElementById("outing-plan").href = "planner.html?walk=" + encodeURIComponent(walk.id);
        const figure = document.getElementById("collection-photo");
        const place = window.NYC_PLACES.find(p => p.id === walk.coverId);
        if (place) {
            const photo = window.createNYCPlacePhoto(place, "outing-cover-image");
            const image = photo.querySelector("img");
            image.loading = "eager";
            image.fetchPriority = "high";
            const captionTitle = document.createElement("strong");
            captionTitle.className = "outing-cover-title";
            captionTitle.textContent = place.name;
            photo.querySelector("figcaption").prepend(captionTitle);
            figure.append(photo);
        }
    }
}
if (!walks.length && !collectionDetail) walkGrid.textContent = "That walk was not found. Choose a route from the Explore page.";
walkGrid.classList.toggle("walks-grid--detail", Boolean(selectedWalk));
const outingSummary = document.querySelector(".outing-summary");
if (outingSummary && walks.length) outingSummary.textContent = walks[0].summary;

// Load the map independently so the outing text and photo never wait for the CDN.
let walkMapLibrary;
function loadWalkMapLibrary() {
    if (walkMapLibrary) return walkMapLibrary;
    const load = (element, url, property) => new Promise((resolve, reject) => {
        element.addEventListener("load", resolve, {once: true});
        element.addEventListener("error", reject, {once: true});
        element[property] = url;
        document.head.append(element);
    });
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    const script = document.createElement("script");
    walkMapLibrary = Promise.all([
        load(stylesheet, "vendor/leaflet/leaflet.css", "href"),
        load(script, "vendor/leaflet/leaflet.js", "src")
    ]);
    return walkMapLibrary;
}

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
        element.textContent = "The map components could not load. Use the stop links and transit notes beside the route.";
        return;
    }
    const points = walk.steps.map(step => window.NYC_PLACES.find(place => place.id === step.id)).filter(Boolean);
    const map = L.map(element, {scrollWheelZoom:false, zoomAnimation:false, fadeAnimation:false});
    controller.map = map;
    window.attachNYCMapTiles(map);
    const bounds = [];
    if (walk.startPoint) {
        const start = [walk.startPoint.lat, walk.startPoint.lng];
        const label = `Route start: ${walk.startPoint.label}`;
        const marker = L.marker(start, {title:label, alt:label});
        marker.on("add", () => marker.getElement()?.setAttribute("aria-label", label));
        marker.addTo(map);
        marker.bindPopup(`Start: ${walk.startPoint.label}`);
        bounds.push(start);
    }
    points.forEach((place, index) => {
        const coordinates = [place.lat, place.lng];
        const label = `Stop ${index + 1}: ${place.name}`;
        const marker = L.marker(coordinates, {
            icon: routeMarkerIcon(index, false),
            title: label,
            alt: label
        });
        marker.on("add", () => marker.getElement()?.setAttribute("aria-label", label));
        marker.addTo(map).bindPopup(`${index + 1}. ${place.name}`);
        marker.getElement()?.setAttribute("aria-label", label);
        controller.markers.set(place.id, {marker, index, label});
        bounds.push(coordinates);
    });
    if (bounds.length) map.fitBounds(bounds, {padding:[32,32], maxZoom:14, animate:false});
    if (controller.activeId) focusRouteStop(controller, controller.activeId);
}

function focusRouteStop(controller, placeId) {
    controller.activeId = placeId;
    for (const [id, {marker, index, label}] of controller.markers) {
        marker.setIcon(routeMarkerIcon(index, id === placeId));
        marker.getElement()?.setAttribute("aria-label", label);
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
    if (index === 0 && walk.shortVersion) {
        url.searchParams.set("origin", walk.startPoint ? `${walk.startPoint.lat},${walk.startPoint.lng}` : walk.start);
    } else if (index === 0 && (walk.routeType === "ferry-bus" || walk.routeType === "mixed") && walk.startPoint) {
        url.searchParams.set("origin", `${walk.startPoint.lat},${walk.startPoint.lng}`);
    } else if (index > 0) {
        const previous = window.NYC_PLACES.find(item => item.id === walk.steps[index - 1].id);
        const origin = previous
            ? `${previous.lat},${previous.lng}`
            : walk.startPoint
                ? `${walk.startPoint.lat},${walk.startPoint.lng}`
                : walk.start;
        url.searchParams.set("origin", origin);
    }
    if (walk.shortVersion && step.leg?.origin) url.searchParams.set("origin", step.leg.origin);
    url.searchParams.set("destination", walk.shortVersion && step.leg?.destination
        ? step.leg.destination : `${place.lat},${place.lng}`);
    url.searchParams.set("travelmode", step.leg?.travelMode || "walking");
    return url.href;
}

function routeMapUrl(walk) {
    const url = new URL("map.html", location.href);
    url.searchParams.set("ids", walk.steps.map(step => step.id).join(","));
    url.searchParams.set("start", walk.startPoint?.label || walk.start);
    url.searchParams.set("walk", walk.id);
    return url.href;
}


function createOutingPicker() {
    const section = document.createElement("section");
    section.className = "outing-picker";
    section.id = "day-picker";
    section.tabIndex = -1;
    section.setAttribute("aria-labelledby", "outing-picker-title");

    const heading = textNode("h2", "", "Plan a day that fits you");
    heading.id = "outing-picker-title";
    section.append(
        textNode("div", "section-label", "Find a route"),
        heading,
        textNode("p", "outing-picker-intro", "Choose a time limit, borough, cost, travel mode, or interest. Time matches use the longer estimate shown for each outing. Return travel is listed separately when it is not included.")
    );

    const form = document.createElement("form");
    form.className = "outing-picker-form";
    const fields = document.createElement("div");
    fields.className = "outing-picker-fields";

    const addSelect = (labelText, name, options) => {
        const label = document.createElement("label");
        label.textContent = labelText;
        const select = document.createElement("select");
        select.name = name;
        select.id = `outing-picker-${name}`;
        for (const [value, text] of options) {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = text;
            select.append(option);
        }
        label.append(select);
        fields.append(label);
    };

    addSelect("Available outing time", "time", [
        ["", "Any duration"],
        ["3", "Up to about 3 hours"],
        ["4.5", "Up to about 4½ hours"],
        ["5.5", "Up to about 5½ hours"]
    ]);
    addSelect("Borough", "borough", [
        ["", "Any borough"],
        ["Manhattan", "Manhattan"],
        ["Brooklyn", "Brooklyn"],
        ["Queens", "Queens"],
        ["The Bronx", "The Bronx"],
        ["Staten Island", "Staten Island"]
    ]);
    addSelect("Cost considerations", "cost", [["", "Any cost"], ["free-space", "No paid stop planned"], ["paid-possible", "Paid stops or purchases may apply"]]);
    addSelect("Travel included", "mode", [["", "Any travel"], ["walk", "Walking between stops"], ["transit", "Transit included"], ["ferry", "Ferry included"], ["trail", "Trail route"]]);
    form.append(fields);

    const interestTags = [
        ["art-culture", "Art & culture", ["art", "culture"]],
        ["history", "History", ["history"]],
        ["outdoors", "Parks & outdoors", ["outdoors"]],
        ["food", "Food", ["food"]],
        ["shopping", "Shopping", ["shopping"]],
        ["views", "Views", ["views"]],
        ["family", "Family-friendly", ["family"]],
        ["architecture", "Architecture", ["architecture"]],
        ["indoors", "Mostly indoors", ["indoors"]]
    ];
    const interestFieldset = document.createElement("fieldset");
    interestFieldset.className = "outing-picker-interests";
    interestFieldset.append(textNode("legend", "", "What interests you?"));
    const interestOptions = document.createElement("div");
    interestOptions.className = "outing-picker-interest-options";
    for (const [value, labelText] of interestTags) {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.name = "interest";
        input.value = value;
        label.append(input, textNode("span", "", labelText));
        interestOptions.append(label);
    }
    interestFieldset.append(
        interestOptions,
        textNode("p", "outing-picker-help", "Matches use any selected interest. “Mostly indoors” uses the route’s own label; walks between stops may be outside.")
    );
    form.append(interestFieldset);

    const formActions = document.createElement("div");
    formActions.className = "outing-picker-actions";
    const submit = textNode("button", "primary-button", "Find matching outings");
    submit.type = "submit";
    const reset = textNode("button", "filter", "Clear choices");
    reset.type = "reset";
    formActions.append(submit, reset);
    form.append(formActions);
    section.append(form);

    const status = textNode("p", "outing-picker-status", "Choose your preferences, then find matching outings.");
    status.setAttribute("role", "status");
    const results = document.createElement("div");
    results.className = "outing-picker-results";
    section.append(status, results);

    const pickerKeys = ["time", "borough", "interest", "cost", "mode"];
    const defaultStatus = "Choose your preferences, then find matching outings.";
    const submittedSummary = textNode("p", "outing-picker-submitted", "");
    submittedSummary.hidden = true;
    section.insertBefore(submittedSummary, results);
    let lastSubmitted = null, lastStatus = "";
    function choicesKey() {
        const data = new FormData(form);
        return JSON.stringify(pickerKeys.map(key => data.getAll(key)));
    }
    function reportEdits() {
        if (lastSubmitted === null) return;
        const message = choicesKey() === lastSubmitted ? lastStatus :
            "Preferences changed. Select Find matching outings to update the results below.";
        if (status.textContent !== message) status.textContent = message;
    }
    function clearResults() {
        results.replaceChildren();
        lastSubmitted = null;
        lastStatus = "";
        submittedSummary.hidden = true;
        submittedSummary.textContent = "";
        status.textContent = defaultStatus;
    }
    function showMatches(updateUrl = true) {
        const data = new FormData(form);
        const maxMinutes = Number(data.get("time")) * 60 || null;
        const borough = data.get("borough");
        const selectedTags = new Set(
            interestTags
                .filter(([value]) => data.getAll("interest").includes(value))
                .flatMap(([, , tags]) => tags)
        );
        const cost = data.get("cost"), mode = data.get("mode");
        const interests = data.getAll("interest");
        if (updateUrl) replaceOutingParams(pickerKeys,
            pickerKeys.flatMap(key => data.getAll(key).map(value => [key, value])));
        if (!data.get("time") && !borough && !cost && !mode && !selectedTags.size) {
            clearResults();
            status.textContent = "Choose at least one preference to narrow the outings.";
            return;
        }
        lastSubmitted = choicesKey();
        const labels = [...form.querySelectorAll("select")].filter(field => field.value)
            .map(field => field.selectedOptions[0].textContent);
        labels.push(...interestTags.filter(([value]) => interests.includes(value)).map(([, label]) => label));
        submittedSummary.textContent = "Last search: " + labels.join(" · ");
        submittedSummary.hidden = false;
        const matches = window.NYC_ALL_WALKS
            .filter(walk => window.NYC_OUTING_QUERY.matches(walk, {borough, minutes:maxMinutes, interests, cost, mode}))
            .map(walk => {
                const matchingStops = selectedTags.size ? walk.steps.filter(step =>
                    window.NYC_PLACES.find(place => place.id === step.id)?.interests?.some(tag =>
                        selectedTags.has(tag) && tag !== "indoors")).length : 0;
                return {walk, matchingStops};
            });

        results.replaceChildren();
        if (!matches.length) {
            lastStatus = "No outings match the submitted choices. Clear a filter to compare more routes.";
            status.textContent = lastStatus;
            return;
        }
        const resultHeading = textNode("h3", "outing-picker-results-title", "Results from your last search");
        const cards = matches.map(({walk, matchingStops}) => {
            const card = document.createElement("article");
            card.className = "outing-match-card";
            const interestSummary = matchingStops
                ? `${matchingStops} listed ${matchingStops === 1 ? "stop matches" : "stops match"} your selected interests. `
                : "";
            card.append(
                textNode("p", "outing-match-meta", `${walk.borough} · ${walk.shortVersion ? "Short version" : "Full outing"} · ${walk.routeLabel}`),
                textNode("h4", "", walk.title),
                textNode("p", "", `${interestSummary}Estimated time on outing: ${walk.duration}. Return travel: ${walk.returnTravel}.`),
                textNode("p", "", `Start: ${walk.start}`)
            );
            if (walk.shortVersion) card.append(textNode("p", "", walk.durationScope));
            const actions = document.createElement("div");
            actions.className = "outing-match-actions";
            const route = textNode("a", "", "See stops and visitor details →");
            route.href = window.NYC_WALK_URL(walk.id);
            route.setAttribute("aria-label", `See stops and visitor details for ${walk.title}`);
            const map = textNode("a", "", "Map this outing →");
            map.href = routeMapUrl(walk);
            map.setAttribute("aria-label", `Map ${walk.title}`);
            const plan = textNode("a", "", "Add to trip planner →");
            plan.href = `planner.html?walk=${encodeURIComponent(walk.id)}`;
            plan.setAttribute("aria-label", `Add ${walk.title} to the trip planner`);
            actions.append(route, map, plan);
            card.append(actions);
            return card;
        });
        results.append(resultHeading, ...cards);
        lastStatus = `${matches.length} ${matches.length === 1 ? "outing matches" : "outings match"} your submitted choices.`;
        status.textContent = lastStatus;
    }
    form.addEventListener("change", reportEdits);
    form.addEventListener("submit", event => {
        event.preventDefault();
        showMatches();
    });

    form.addEventListener("reset", event => {
        event.preventDefault();
        resetOutingFields(form);
        clearResults();
        replaceOutingParams(pickerKeys);
    });
    function restorePicker() {
        resetOutingFields(form);
        const requested = new URLSearchParams(location.search);
        for (const name of ["time", "borough", "cost", "mode"]) {
            const field = form.elements.namedItem(name);
            const value = requested.get(name);
            if ([...field.options].some(option => option.value === value)) field.value = value;
        }
        const interests = requested.getAll("interest");
        for (const input of form.querySelectorAll('input[name="interest"]')) input.checked = interests.includes(input.value);
        if (["time", "borough", "cost", "mode"].some(name => form.elements.namedItem(name).value) ||
            form.querySelector('input[name="interest"]:checked')) showMatches(false);
        else clearResults();
    }
    outingHistoryRestorers.add(restorePicker);
    window.addEventListener("pageshow", event => { if (event.persisted) setTimeout(restorePicker, 0); });
    restorePicker();
    return section;
}

function createTimeBudget(walk) {
    const section = document.createElement("section");
    section.className = "walk-time-budget";
    if (selectedWalk) {
        section.id = "outing-time-budget";
        section.tabIndex = -1;
    }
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
    if (walk.budgetRounding) section.append(textNode("p", "", walk.budgetRounding));
    return section;
}

function createNearbyHandoff(walk) {
    const culturalStops = {
        "prospect-culture": ["weeksville-heritage-center", "Weeksville preserves the story of a free Black community in Crown Heights. It is a separate visit beyond this park and museum outing."],
        "lic-art-waterfront": ["noguchi-museum", "For another view of sculpture in a former industrial building, consider the Noguchi Museum. It is a separate visit beyond the waterfront route."],
        "bronx-concourse": ["bronx-documentary-center", "The Bronx Documentary Center presents documentary photography in Melrose. Check the exhibition venue before planning a separate visit."]
    };
    const cultural = culturalStops[walk.fullWalkId || walk.id];
    if (cultural) {
        const place = window.NYC_PLACES.find(item => item.id === cultural[0]);
        if (!place) return null;
        const section = document.createElement("section");
        section.className = "walk-nearby";
        const heading = textNode("h3", "", "Explore nearby");
        heading.id = "walk-nearby-" + place.id;
        section.setAttribute("aria-labelledby", heading.id);
        section.append(textNode("div", "section-label", "Separate visit · off the route"), heading,
            textNode("p", "", cultural[1]));
        const links = document.createElement("div");
        links.className = "walk-nearby-links";
        const detail = textNode("a", "", `Explore ${place.name} on the map →`);
        detail.href = `map.html?place=${encodeURIComponent(place.id)}`;
        const official = textNode("a", "", "Check the venue’s visitor information ↗");
        official.href = place.website;
        links.append(detail, official);
        section.append(links);
        return section;
    }
    if (walk.id !== "brooklyn") return null;

    const section = document.createElement("section");
    section.className = "walk-nearby";
    const heading = textNode("h3", "", "Explore nearby");
    heading.id = "walk-nearby-brooklyn-title";
    section.setAttribute("aria-labelledby", heading.id);
    section.append(
        textNode("div", "section-label", "Off the route · DUMBO"),
        heading,
        textNode("p", "", "The route ends at DUMBO Waterfront. If Brooklyn Flea is open, you can also browse vintage and handmade goods at the DUMBO Archway. The market is a separate stop; check its dates before going.")
    );

    const links = document.createElement("div");
    links.className = "walk-nearby-links";
    const directory = textNode("a", "", "Find Brooklyn Flea in the shopping guide →");
    directory.href = "shopping.html#brooklyn-flea-dumbo";
    const market = textNode("a", "", "Check current market dates and details ↗");
    market.href = "https://www.brooklynflea.com/dumboflea";
    market.target = "_blank";
    market.rel = "noopener noreferrer";
    const guide = textNode("a", "", "Read NYC Tourism’s DUMBO guide ↗");
    guide.href = "https://www.nyctourism.com/neighborhoods/dumbo/";
    guide.target = "_blank";
    guide.rel = "noopener noreferrer";
    links.append(directory, market, guide);
    section.append(links);
    return section;
}

for (const walk of walks) {
    if (!selectedWalk) continue;
    const article = document.createElement("article");
    article.className = "walk-card";
    const localHighlight = {
        bronx: ["index.html#arthur-avenue-highlight", "See the Arthur Avenue highlight"],
        queens: ["index.html#queens-night-market-highlight", "See the Queens Night Market highlight"]
    }[walk.id];
    if (selectedWalk && localHighlight) {
        const highlightsLink = textNode("a", "walk-local-life-link", localHighlight[1]);
        highlightsLink.href = localHighlight[0];
        article.append(highlightsLink);
    }
    const heading = textNode("h2", "", outingSummary ? "Stops and directions" : walk.title);
    const meta = textNode("p", "walk-meta", walk.shortVersion ? `${walk.borough} · Short version` : walk.borough);
    const mode = textNode("p", "walk-mode", walk.routeLabel);
    const duration = textNode("p", "walk-duration", `Time on outing: ${walk.duration}. Return travel: ${walk.returnTravel}.`);
    const summary = textNode("p", "walk-summary", walk.summary);
    const start = textNode("p", "walk-start", `Start: ${walk.start}`);
    const list = document.createElement("ol");
    list.className = "walk-stops";
    if (selectedWalk) {
        list.id = "outing-stops";
        list.tabIndex = -1;
        list.setAttribute("role", "list");
        list.setAttribute("aria-label", "Outing stops and directions");
    }
    const mapPanel = selectedWalk ? document.createElement("div") : null;
    const map = selectedWalk ? document.createElement("div") : null;
    const mapId = `walk-map-${walk.id}`;
    if (map) {
        mapPanel.className = "walk-map-panel";
        mapPanel.id = "outing-map";
        mapPanel.tabIndex = -1;
        mapPanel.setAttribute("role", "region");
        mapPanel.setAttribute("aria-label", "Route map");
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
        const directionLabel = walk.routeType === "ferry-bus" && index === 0
            ? "Transit directions: Whitehall to St. George ↗"
            : index === 0 ? `Directions to ${place.name} ↗` : "Open directions ↗";
        const directions = textNode("a", "walk-leg-link", directionLabel);
        directions.href = step.leg.url ? step.leg.url : legDirections(walk, step, index);
        if (step.leg.url) directions.textContent = "Open official trail map ↗";
        directions.target = "_blank";
        directions.rel = "noopener noreferrer";
        leg.append(directions);
        if (walk.id === "staten-island" && index === 0) {
            const ferry = textNode("a", "walk-leg-link", "NYC DOT ferry service ↗");
            ferry.href = walk.sources[0][1];
            ferry.target = "_blank";
            ferry.rel = "noopener noreferrer";
            leg.append(ferry);
        }
        const link = textNode("a", "", "See stop on map →");
        link.href = `map.html?place=${encodeURIComponent(place.id)}`;
        item.append(focus, textNode("p", "walk-stop-tip", step.tip));
        if (selectedWalk) item.append(window.createNYCPlacePhoto(place, "walk-stop-photo"));
        item.append(leg, link);
        list.append(item);
    }

    const routeLayout = document.createElement("div");
    routeLayout.className = selectedWalk ? "walk-route-layout walk-route-layout--detail" : "walk-route-layout";
    routeLayout.append(list);
    if (mapPanel) routeLayout.append(mapPanel);
    const nearby = selectedWalk ? createNearbyHandoff(walk) : null;
    const budget = createTimeBudget(walk);
    const timing = textNode("p", "walk-timing", `Timing: ${walk.timingFact}`);
    const transit = textNode("p", "", `Getting around: ${walk.transit}`);
    const access = textNode("p", "", `Access: ${walk.access}`);
    const fallback = textNode("p", "walk-fallback", `If a stop is closed: ${walk.fallback}`);
    const actions = document.createElement("div");
    actions.className = "walk-actions";
    if (selectedWalk) {
        const print = textNode("button", "walk-print", "Print / save outing");
        print.type = "button";
        print.addEventListener("click", () => window.print());
        actions.append(print);
    }
    if (!selectedWalk) {
        const route = textNode("a", "", "Open walk →");
        route.href = window.NYC_WALK_URL(walk.id);
        actions.append(route);
    }
    const mapLink = textNode("a", "", "Open numbered route map →");
    mapLink.href = routeMapUrl(walk);
    const plan = textNode("a", "", "Build this outing into a trip →");
    plan.href = `planner.html?walk=${encodeURIComponent(walk.id)}`;
    actions.append(mapLink, plan);
    if (selectedWalk && walk.returnPlan) {
        const returnPlan = textNode("p", "walk-return", walk.routeType === "ferry-bus"
            ? walk.returnPlan : `Return: ${walk.returnPlan}`);
        returnPlan.id = "outing-return";
        returnPlan.tabIndex = -1;
        const lastPlace = window.NYC_PLACES.find(item => item.id === walk.steps.at(-1).id);
        const returnLink = textNode("a", "walk-leg-link", walk.returnPoint
            ? `Walk to ${walk.returnPoint} ↗`
            : walk.routeType === "ferry-bus" ? "Transit directions to Whitehall ↗" : "Directions back to the start ↗");
        const returnUrl = new URL("https://www.google.com/maps/dir/");
        returnUrl.searchParams.set("api", "1");
        returnUrl.searchParams.set("origin", lastPlace ? `${lastPlace.lat},${lastPlace.lng}` : walk.steps.at(-1).id);
        returnUrl.searchParams.set("destination", (walk.collection ? walk.finish : walk.returnPoint) || (walk.startPoint
            ? `${walk.startPoint.lat},${walk.startPoint.lng}`
            : walk.start));
        returnUrl.searchParams.set("travelmode", walk.returnPoint ? "walking" : "transit");
        returnLink.href = walk.collection ? "https://www.mta.info/" : returnUrl.href;
        if (walk.collection) returnLink.textContent = "Check MTA trip planning ↗";
        returnLink.target = "_blank";
        returnLink.rel = "noopener noreferrer";
        actions.append(returnPlan, returnLink);
    }
    const sources = document.createElement("p");
    sources.className = "walk-sources";
    sources.append(walk.shortVersion || walk.collection ? "Official visitor and transit references: " : "Route references checked December 13, 2026: ");
    walk.sources.forEach(([label, url], index) => {
        if (index) sources.append(" · ");
        const link = textNode("a", "", label);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        sources.append(link);
    });
    article.append(meta, mode, heading, duration);
    const related = walk.shortVersion
        ? window.NYC_WALKS.find(item => item.id === walk.fullWalkId)
        : window.NYC_SHORT_WALKS.find(item => item.fullWalkId === walk.id);
    if (related) {
        const link = textNode("a", "walk-version-link", walk.shortVersion
            ? "See the full outing →" : "See the short version →");
        link.href = window.NYC_WALK_URL(related.id);
        article.append(link);
    }
    if (!outingSummary) article.append(summary);
    article.append(start);
    if (walk.finish) article.append(textNode("p", "walk-start", "Finish: " + walk.finish));
    if (walk.costNote) article.append(textNode("p", "walk-cost-note", "Costs: " + walk.costNote));
    if (walk.weatherNote) article.append(textNode("p", "walk-cost-note", "Weather: " + walk.weatherNote));
    article.append(routeLayout);
    if (nearby) article.append(nearby);
    article.append(budget, timing, transit, access, fallback, actions, sources);
    walkGrid.append(article);
    if (map) {
        map.textContent = "Loading the route map…";
        loadWalkMapLibrary()
            .then(() => requestAnimationFrame(() => {
                map.textContent = "";
                drawWalkMap(map, walk, controller);
            }))
            .catch(() => {
                map.textContent = "The map components could not load. Use the stop links and transit notes beside the route.";
            });
    }
}

if (!selectedWalk && !collectionDetail) {
    walkGrid.className = "outing-collection";
    const showCollection = () => {
        const sections = createCollectionBrowser();
        if (walkGrid.contains(sections[0])) walkGrid.append(...sections.slice(1));
        else walkGrid.replaceChildren(...sections);
    };
    if (window.NYC_OUTING_QUERY) {
        showCollection();
    } else {
        // Older cached HTML may not include the shared query script.
        const queryScript = document.createElement("script");
        queryScript.src = "outing-query.js";
        queryScript.onload = showCollection;
        queryScript.onerror = () => {
            walkGrid.textContent = "The outing filters could not load. Refresh the page to try again.";
        };
        document.head.append(queryScript);
    }
}
