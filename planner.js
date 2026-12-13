const plannerPlaces = window.NYC_PLACES;
const plannerForm = document.getElementById("planner-form");
const plannerResults = document.getElementById("planner-results");
const dayOutput = document.getElementById("planner-days-output");
const stayOutput = document.getElementById("planner-stays-output");
const selectedTripEvent = readTripEvent(window.location.search);
const eventFields = document.getElementById("planner-event-fields");
const eventDateInput = document.getElementById("planner-event-date");
const tripStartInput = document.getElementById("planner-trip-start");
const interestNames = {
    art: "art and culture",
    history: "history",
    outdoors: "parks and outdoors",
    food: "food",
    shopping: "shopping",
    views: "views",
    family: "family-friendly stops",
    architecture: "architecture",
    science: "science",
    nightlife: "nightlife",
    culture: "culture"
};
const budgetLimits = {value:1, moderate:2, premium:3};
let currentTrip = null;
let dayMaps = [];

if (!Array.isArray(plannerPlaces)) {
    throw new Error("NYC place data did not load. Check that places.js is available before planner.js.");
}

document.getElementById("year").textContent = new Date().getFullYear();

if (selectedTripEvent) {
    eventFields.hidden = false;
    eventFields.disabled = false;
    document.getElementById("planner-event-name").textContent = selectedTripEvent.name;
    document.getElementById("planner-event-availability").textContent = selectedTripEvent.permitted
        ? "Choose a date within the permit period and confirm public hours before going."
        : "Pick a date during the event and confirm tickets or registration with the organizer.";
    eventDateInput.min = selectedTripEvent.start;
    eventDateInput.max = selectedTripEvent.end;
    eventDateInput.value = selectedTripEvent.start;
    tripStartInput.min = newYorkDay(new Date());
    tripStartInput.value = selectedTripEvent.start;
    let previousEventDate = eventDateInput.value;
    eventDateInput.addEventListener("change", () => {
        if (tripStartInput.value === previousEventDate) tripStartInput.value = eventDateInput.value;
        previousEventDate = eventDateInput.value;
    });
    plannerForm.addEventListener("input", () => tripStartInput.setCustomValidity(""));
}

for (const eventName of ["input", "change"]) {
    plannerForm.addEventListener(eventName, () => {
        document.getElementById("planner-capacity-choice").hidden = true;
    });
}

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function getWalkRoute(id) {
    return window.NYC_WALKS?.find(walk => walk.id === id) || null;
}

function createWalkRouteReference(walk) {
    const section = makeElement("section", "planner-pinned-walk");
    section.append(
        makeElement("p", "planner-card-kicker", "Original outing · kept as a route reference"),
        makeElement("h4", "", walk.title),
        makeElement("p", "", `${walk.routeLabel} · Time on outing: ${walk.duration}. Return travel: ${walk.returnTravel}.`),
        makeElement("p", "", `Start: ${walk.start}`),
        makeElement("p", "", `Getting around: ${walk.transit}`)
    );
    const legs = makeElement("ol", "planner-walk-legs");
    walk.steps.forEach(step => {
        const place = plannerPlaces.find(item => item.id === step.id);
        const item = document.createElement("li");
        item.append(
            makeElement("strong", "", place?.name || step.id),
            makeElement("p", "", `${step.leg.from} → ${place?.name || step.id} · ${step.leg.mode} · ${step.leg.time}`),
            makeElement("p", "", step.leg.instruction)
        );
        legs.append(item);
    });
    section.append(legs);
    if (walk.timeBudget?.length) {
        section.append(makeElement("h5", "", "Estimated time budget"));
        const budget = makeElement("ul", "planner-walk-budget");
        walk.timeBudget.forEach(segment => {
            const item = document.createElement("li");
            item.append(makeElement("span", "", segment.label), makeElement("strong", "", segment.time));
            budget.append(item);
        });
        section.append(budget, makeElement("p", "", walk.durationScope));
    }
    if (walk.returnPlan) section.append(makeElement("p", "planner-walk-return", `Return: ${walk.returnPlan}`));
    const links = makeElement("div", "planner-walk-links");
    const fullRoute = makeElement("a", "", "Open full route and directions →");
    fullRoute.href = `walk-${encodeURIComponent(walk.id)}.html`;
    const map = makeElement("a", "", "Map original outing →");
    const mapUrl = new URL("map.html", location.href);
    mapUrl.searchParams.set("ids", walk.steps.map(step => step.id).join(","));
    mapUrl.searchParams.set("start", walk.startPoint?.label || walk.start);
    map.href = mapUrl.href;
    links.append(fullRoute, map);
    section.append(links);
    return section;
}

function distanceBetween(first, second) {
    const radians = value => value * Math.PI / 180;
    const latitudeDelta = radians(second.lat - first.lat);
    const longitudeDelta = radians(second.lng - first.lng);
    const latitude1 = radians(first.lat);
    const latitude2 = radians(second.lat);
    const haversine = Math.sin(latitudeDelta / 2) ** 2 +
        Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(longitudeDelta / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function scorePlace(place, interests, maxCost, preferredBorough) {
    const interestScore = place.interests.reduce((score, interest) => {
        return score + (interests.includes(interest) ? 4 : 0);
    }, 0);
    const costScore = (maxCost - place.costLevel) * 0.7;
    const boroughScore = preferredBorough !== "any" && place.borough === preferredBorough ? 8 : 0;
    return interestScore + costScore + boroughScore;
}

function getDailyBorough(visits, usedVisits, interests, maxCost, preferredBorough, recentBoroughs, boroughMode) {
    const available = visits.filter(place => !usedVisits.has(place.id));
    if (preferredBorough !== "any" && (boroughMode === "stay" || available.some(place => place.borough === preferredBorough))) {
        return preferredBorough;
    }

    const boroughs = [...new Set(available.map(place => place.borough))];
    if (boroughs.length === 0) return "Manhattan";

    return boroughs
        .map(borough => {
            const options = available
                .filter(place => place.borough === borough)
                .map(place => scorePlace(place, interests, maxCost, "any"))
                .sort((a, b) => b - a)
                .slice(0, 4);
            const revisitPenalty = (recentBoroughs.filter(item => item === borough).length) * 5;
            return {
                borough,
                score: options.reduce((total, item) => total + item, 0) - revisitPenalty
            };
        })
        .sort((a, b) => b.score - a.score)[0].borough;
}

function chooseStops(candidates, count, interests, maxCost, preferredBorough, eventAnchor = null) {
    const selected = [];
    let remaining = [...candidates];

    while (selected.length < count && remaining.length > 0) {
        const anchor = selected[selected.length - 1] || eventAnchor;
        if (!anchor) {
            remaining.sort((a, b) =>
                scorePlace(b, interests, maxCost, preferredBorough) -
                scorePlace(a, interests, maxCost, preferredBorough)
            );
            selected.push(remaining.shift());
            continue;
        }

        remaining.sort((a, b) => {
            const scoreA = scorePlace(a, interests, maxCost, preferredBorough) - distanceBetween(anchor, a) * 0.65;
            const scoreB = scorePlace(b, interests, maxCost, preferredBorough) - distanceBetween(anchor, b) * 0.65;
            return scoreB - scoreA;
        });
        selected.push(remaining.shift());
    }

    return selected;
}

function chooseMeal(meals, stops, usedMeals, eventAnchor = null) {
    const anchor = eventAnchor || stops[0];
    if (!anchor || meals.length === 0) return null;

    const freshCandidates = meals.filter(place => !usedMeals.has(place.id));
    const choices = freshCandidates.length > 0 ? freshCandidates : [...meals];
    const nearest = choices.sort((a, b) => {
        const scoreA = distanceBetween(anchor, a) + (a.borough === anchor.borough ? 0 : 25);
        const scoreB = distanceBetween(anchor, b) + (b.borough === anchor.borough ? 0 : 25);
        return scoreA - scoreB;
    })[0];
    return distanceBetween(anchor, nearest) <= 8 ? nearest : null;
}

function getLink(place, label) {
    const link = makeElement("a", "planner-place-link", label);
    link.href = "map.html?place=" + encodeURIComponent(place.id);
    return link;
}

function createStop(place, index, stopCount, flexibleTime) {
    const item = makeElement("li", "planner-stop");
    item.append(
        makeElement("span", "planner-stop-number", String(index + 1).padStart(2, "0")),
        makeElement("div", "planner-stop-copy"),
    );
    const copy = item.querySelector(".planner-stop-copy");
    const timeLabel = stopCount === 2
        ? (index === 0 ? "Start here" : "Then wander")
        : stopCount === 3
            ? ["Morning", "Midday", "Afternoon"][index]
            : ["Morning", "Late morning", "Afternoon", "Later"][index];
    copy.append(
        makeElement("span", "planner-stop-time", flexibleTime ? "Flexible stop" : timeLabel),
        makeElement("h4", "", place.name),
        makeElement("p", "", place.neighborhood + " · " + place.description),
        getLink(place, "See it on the map →")
    );
    return item;
}

function createMealCard(place) {
    const card = makeElement("article", "planner-meal-card");
    if (!place) {
        card.append(
            makeElement("span", "planner-card-kicker", "Eat / nearby idea"),
            makeElement("h4", "", "No close match for this budget"),
            makeElement("p", "", "There isn’t a food listing within a practical distance at this budget setting. Browse the map or adjust your budget to see more options.")
        );
        const link = makeElement("a", "planner-place-link", "Browse food on the map →");
        link.href = "map.html?category=eat";
        card.append(link);
        return card;
    }

    card.append(
        makeElement("span", "planner-card-kicker", "Eat / nearby idea"),
        makeElement("h4", "", place.name),
        makeElement("p", "", place.neighborhood + " · " + place.description),
        getLink(place, "Find it on the map →")
    );
    return card;
}

function createDayCard(plan, index, stopCount, meal) {
    const card = makeElement("article", "planner-day-card");
    const heading = makeElement("div", "planner-day-heading");
    heading.append(
        makeElement("span", "planner-day-number", "DAY " + String(index + 1).padStart(2, "0")),
        makeElement("h3", "", plan.custom && !plan.stops.length ? "Build this day yourself" : plan.borough),
        makeElement("p", "", plan.date ? tripEventDateLabel.format(plan.date) :
            "A loose route through " + plan.borough + ". Leave time for the in-between.")
    );
    if (plan.custom && !plan.stops.length) heading.append(makeElement("p", "planner-custom-day-note", "Choose a borough and add your own sightseeing stops."));
    if (plan.expanded) heading.append(makeElement("p", "planner-area-note", "Expanded beyond your preferred borough to fill this day."));

    const body = makeElement("div", "planner-day-body");
    if (plan.event) {
        const event = plan.event;
        const pinned = makeElement("section", "planner-pinned-event");
        const details = makeElement("a", "planner-place-link", event.permitted ? "Search city permit listings" : "Organizer details");
        details.href = event.source;
        pinned.append(
            makeElement("p", "planner-card-kicker", "Event"),
            makeElement("h4", "", event.name),
            makeElement("p", "", event.location || "Check the organizer for the location."),
            makeElement("p", "", event.permitted
                ? "Confirm public hours and admission. The permit can include setup and cleanup."
                : "Check the organizer’s schedule and admission before you go."),
            details
        );
        body.append(pinned);
    }
    const walk = getWalkRoute(plan.walkId);
    if (walk) body.append(createWalkRouteReference(walk));
    const stopList = makeElement("ol", "planner-stops");
    plan.stops.forEach((place, stopIndex) => {
        stopList.append(createStop(place, stopIndex, stopCount, Boolean(plan.event)));
    });
    if (plan.stops.length) body.append(stopList);
    if (!plan.stops.length && plan.custom) {
        body.append(makeElement("p", "planner-custom-day-empty", "No stops selected yet. Use the controls below to choose a borough and add a place."));
    }
    if (!plan.custom || meal) body.append(createMealCard(meal));
    card.append(heading, body);
    return card;
}

function createStayCard(place, index) {
    const card = makeElement("article", "planner-stay-card");
    card.append(
        makeElement("span", "planner-card-kicker", "STAY OPTION 0" + (index + 1)),
        makeElement("h4", "", place.name),
        makeElement("p", "", place.neighborhood + " · " + place.description),
        getLink(place, "Open on the map →")
    );
    const websiteLink = makeElement("a", "planner-website-link", "Check hotel details ↗");
    websiteLink.href = place.website;
    websiteLink.target = "_blank";
    websiteLink.rel = "noopener noreferrer";
    card.append(websiteLink);
    return card;
}

function buildTrip(formData, tripEvent = null, customDays = false) {
    const days = Number(formData.get("days"));
    const budget = formData.get("budget");
    const maxCost = budgetLimits[budget] || budgetLimits.moderate;
    const eligiblePlaces = plannerPlaces.filter(place => place.status !== "closed" && place.costLevel <= maxCost);
    const firstDay = tripDateValue(formData.get("tripStart") || "");
    const eventDay = tripDateValue(formData.get("eventDate") || "");
    const eventIndex = tripEvent ? (eventDay - firstDay) / millisecondsPerDay : -1;
    const eventAnchor = tripEvent ? plannerPlaces.find(place => place.id === tripEvent.anchorId) : null;
    const visits = eligiblePlaces.filter(place => place.type === "visit" && !["shopping", "markets"].includes(place.category) && place.id !== eventAnchor?.id);
    const meals = eligiblePlaces.filter(place => place.type === "eat");
    const hotels = eligiblePlaces.filter(place => place.type === "stay");
    const preferredBorough = formData.get("borough");
    const boroughMode = formData.get("boroughMode") === "prefer" ? "prefer" : "stay";
    const pace = formData.get("pace");
    const stopCount = pace === "easy" ? 2 : pace === "full" ? 4 : 3;
    const interests = formData.getAll("interest");
    const usedVisits = new Set();
    const usedMeals = new Set();
    const recentBoroughs = [];
    const plans = [];

    for (let day = 0; day < days; day += 1) {
        const pinnedEvent = day === eventIndex ? tripEvent : null;
        const anchor = pinnedEvent ? eventAnchor : null;
        const borough = pinnedEvent?.borough || getDailyBorough(
            visits,
            usedVisits,
            interests,
            maxCost,
            preferredBorough,
            recentBoroughs,
            boroughMode
        );
        let candidates = visits.filter(place =>
            place.borough === borough && !usedVisits.has(place.id)
        );

        const stops = chooseStops(candidates, pinnedEvent ? stopCount - 1 : stopCount, interests, maxCost, preferredBorough, anchor);
        stops.forEach(place => usedVisits.add(place.id));
        const dayMeals = meals.filter(place => place.borough === borough);
        const meal = chooseMeal(dayMeals, stops, usedMeals, anchor);
        if (meal) usedMeals.add(meal.id);
        plans.push({
            borough, stops, meal, event: pinnedEvent,
            expanded: preferredBorough !== "any" && borough !== preferredBorough,
            custom: customDays && !stops.length && !pinnedEvent,
            date: Number.isFinite(firstDay) ? firstDay + day * millisecondsPerDay : null
        });
        recentBoroughs.push(borough);
    }

    const itineraryAreas = [...new Set(plans.filter(plan => plan.stops.length || plan.event).map(plan => plan.borough))];
    const stayOptions = hotels
        .sort((a, b) => {
            const areaIndexA = itineraryAreas.indexOf(a.borough);
            const areaIndexB = itineraryAreas.indexOf(b.borough);
            const areaScoreA = areaIndexA < 0 ? 20 : areaIndexA * 4;
            const areaScoreB = areaIndexB < 0 ? 20 : areaIndexB * 4;
            return areaScoreA + a.costLevel - (areaScoreB + b.costLevel);
        })
        .slice(0, 3);

    return {plans, stayOptions, interests, days, pace, requestedStops: stopCount, preferredBorough, customDays};
}

function capacityShortfall(formData) {
    if (selectedTripEvent || formData.get("borough") === "any" || formData.get("boroughMode") === "prefer") return null;
    const days = Number(formData.get("days"));
    const pace = formData.get("pace");
    const stopsPerDay = pace === "easy" ? 2 : pace === "full" ? 4 : 3;
    const maxCost = budgetLimits[formData.get("budget")] || budgetLimits.moderate;
    const borough = formData.get("borough");
    const availableStops = plannerPlaces.filter(place =>
        place.status !== "closed" &&
        place.type === "visit" &&
        !["shopping", "markets"].includes(place.category) &&
        place.costLevel <= maxCost &&
        place.borough === borough
    ).length;
    return availableStops < days * stopsPerDay
        ? {borough, days, stopsPerDay, availableStops}
        : null;
}

function buildAndRender(data, customDays = false) {
    const trip = buildTrip(data, selectedTripEvent, customDays);
    currentTrip = trip;
    dayMaps.forEach(map=>map.remove()); dayMaps=[];
    dayOutput.replaceChildren();
    stayOutput.replaceChildren();
    trip.plans.forEach((plan, index) => {
        dayOutput.append(createDayCard(plan, index, trip.pace === "easy" ? 2 : trip.pace === "full" ? 4 : 3, plan.meal));
    });
    trip.stayOptions.forEach((place, index) => stayOutput.append(createStayCard(place, index)));
    if (!trip.stayOptions.length) {
        stayOutput.append(makeElement("p", "planner-stays-empty", "No hotels in this guide match your budget tier. Try a higher tier to compare more options."));
    }

    const interestSummary = trip.interests.length
        ? "It’s tuned for " + trip.interests.map(interest => interestNames[interest] || interest).join(", ") + "."
        : "No interests selected, so the outline leans on a mix of well-known stops and easy-to-reach neighborhoods.";
    const paceSummary = trip.pace === "easy" ? "an easygoing pace" : trip.pace === "full" ? "a full-day pace" : "a balanced pace";
    const eventSummary = selectedTripEvent
        ? " Your event is included. The other stops are flexible, so fit them around its confirmed hours."
        : "";
    const shortDays = trip.plans.map((plan, index) => ({plan, day: index + 1}))
        .filter(({plan}) => plan.stops.length + Number(Boolean(plan.event)) < trip.requestedStops)
        .map(({plan, day}) => `Day ${day}: ${plan.stops.length + Number(Boolean(plan.event))} of ${trip.requestedStops} stops`);
    const expandedDays = trip.plans.filter(plan => trip.preferredBorough !== "any" && plan.borough !== trip.preferredBorough);
    const areaNote = trip.preferredBorough !== "any"
        ? expandedDays.length ? ` The labeled days expand beyond ${trip.preferredBorough} to ${[...new Set(expandedDays.map(plan => plan.borough))].join(", ")}.` : ` The plan stays in ${trip.preferredBorough}.`
        : "";
    const capacityNote = shortDays.length ? ` This guide has fewer matching stops at your chosen pace (${shortDays.join("; ")}). Try fewer days, a slower pace, a higher budget, or Everything for borough.` : "";
    const customDayCount = trip.plans.filter(plan => plan.custom).length;
    const customNote = customDayCount
        ? ` ${customDayCount} remaining day${customDayCount === 1 ? " is" : "s are"} ready for you to build: choose a borough, then add stops.`
        : "";
    trip.summaryBase = trip.days + (trip.days === 1 ? " day" : " days") + " at " + paceSummary + ". " + interestSummary + eventSummary + areaNote;
    document.getElementById("planner-summary").textContent = trip.summaryBase + (customDays ? customNote : capacityNote);
    plannerResults.hidden = false;
    document.getElementById("planner-capacity-choice").hidden = true;
    decorateEditableDays();
    plannerResults.focus();
    plannerResults.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
    });
}

plannerForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(plannerForm);
    if (selectedTripEvent) {
        const dayIndex = (tripDateValue(eventDateInput.value) - tripDateValue(tripStartInput.value)) / millisecondsPerDay;
        if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex >= Number(data.get("days"))) {
            tripStartInput.setCustomValidity("Choose a trip start and length that include the day you plan to attend.");
            tripStartInput.reportValidity();
            return;
        }
    }
    const shortfall = capacityShortfall(data);
    if (shortfall) {
        const panel = document.getElementById("planner-capacity-choice");
        document.getElementById("planner-capacity-message").textContent =
            `${shortfall.borough} has ${shortfall.availableStops} matching sightseeing stops for the current budget and pace; ${shortfall.days} days would request up to ${shortfall.days * shortfall.stopsPerDay}. Choose how to continue. The planner will not silently switch boroughs or present unfilled days as a finished itinerary.`;
        document.getElementById("planner-capacity-one-day").textContent = `Make this a one-day ${shortfall.borough} outing`;
        document.getElementById("planner-capacity-expand").textContent = `Keep ${shortfall.days} days and include other boroughs`;
        document.getElementById("planner-capacity-one-day").hidden = shortfall.availableStops === 0;
        document.getElementById("planner-capacity-custom").hidden = shortfall.days === 1 && shortfall.availableStops > 0;
        panel.hidden = false;
        panel.focus?.();
        panel.scrollIntoView({behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"});
        return;
    }
    buildAndRender(data);
});

document.getElementById("planner-capacity-one-day").addEventListener("click", () => {
    document.getElementById("planner-days").value = "1";
    buildAndRender(new FormData(plannerForm));
});
document.getElementById("planner-capacity-expand").addEventListener("click", () => {
    document.getElementById("planner-borough-mode").value = "prefer";
    buildAndRender(new FormData(plannerForm));
});
document.getElementById("planner-capacity-custom").addEventListener("click", () => {
    buildAndRender(new FormData(plannerForm), true);
});

document.getElementById("planner-print").addEventListener("click", () => window.print());

function directionsFor(stops, mode = 'walking') {
    const coordinates = stops.map(place => `${place.lat},${place.lng}`);
    if (coordinates.length < 2) return null;
    const url = new URL('https://www.google.com/maps/dir/');
    url.searchParams.set('api','1');
    url.searchParams.set('origin',coordinates[0]);
    url.searchParams.set('destination',coordinates.at(-1));
    url.searchParams.set('travelmode',mode);
    if (mode === 'walking' && coordinates.length > 2) url.searchParams.set('waypoints',coordinates.slice(1,-1).join('|'));
    return url.href;
}
function renderCurrentTrip() {
    dayMaps.forEach(map=>map.remove()); dayMaps=[];
    dayOutput.replaceChildren();
    stayOutput.replaceChildren();
    currentTrip.plans.forEach((plan,index) => dayOutput.append(createDayCard(plan,index,currentTrip.requestedStops,plan.meal)));
    currentTrip.stayOptions.forEach((place,index) => stayOutput.append(createStayCard(place,index)));
    if (currentTrip.customDays) {
        const remainingDays=currentTrip.plans.filter(plan=>plan.custom&&!plan.stops.length).length;
        const remainingNote=remainingDays
            ? ` ${remainingDays} remaining day${remainingDays===1?" is":"s are"} ready for you to build: choose a borough, then add stops.`
            : " Your custom days now contain the stops you selected.";
        document.getElementById("planner-summary").textContent=(currentTrip.summaryBase||"Shared trip outline.")+remainingNote;
    }
    decorateEditableDays();
    plannerResults.hidden=false;
}
function decorateEditableDays() {
    if (!currentTrip) return;
    [...dayOutput.children].forEach((dayCard,dayIndex) => {
        const plan=currentTrip.plans[dayIndex];
        const links=makeElement('div','planner-day-links');
        if (plan.stops.length) {
            const map=makeElement('a','',plan.walkId ? 'Map my edited day →' : 'Map day →');
            map.href='map.html?ids='+plan.stops.map(place=>encodeURIComponent(place.id)).join(',');
            links.append(map);
        }
        if (plan.walkId) {
            const walk = getWalkRoute(plan.walkId);
            if (walk) {
                const originalMap = makeElement("a", "", "Map original outing →");
                const url = new URL("map.html", location.href);
                url.searchParams.set("ids", walk.steps.map(step => step.id).join(","));
                url.searchParams.set("start", walk.startPoint?.label || walk.start);
                originalMap.href = url.href;
                links.append(originalMap);
            }
        }
        if (plan.custom) {
            const boroughChoice=makeElement('select','');
            boroughChoice.setAttribute('aria-label',`Choose a borough for day ${dayIndex+1}`);
            boroughChoice.append(new Option('Choose a borough…',''));
            ["Manhattan","Brooklyn","Queens","The Bronx","Staten Island"].forEach(borough => {
                boroughChoice.append(new Option(borough, borough, false, borough === plan.borough));
            });
            boroughChoice.addEventListener('change', () => {
                if (!boroughChoice.value) return;
                plan.borough=boroughChoice.value;
                plan.stops=[];
                plan.meal=null;
                plan.custom=true;
                plan.expanded=false;
                renderCurrentTrip();
            });
            links.append(boroughChoice);
        }
        for (const [label, mode] of [['Walking route ↗', 'walking'], ['Transit options ↗', 'transit']]) {
            const directions = directionsFor(plan.stops, mode);
            if (!directions) continue;
            const link = makeElement('a', '', label);
            link.href = directions;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            if (mode === 'transit') link.title = 'Compare transit between the first and last stops, then check each leg';
            links.append(link);
        }
        const addStop=makeElement('select','');
        addStop.setAttribute('aria-label',`Add a stop to day ${dayIndex+1}`);
        addStop.append(new Option('Add a stop…',''));
        const usedIds=new Set(currentTrip.plans.flatMap(day=>day.stops.map(place=>place.id)));
        plannerPlaces.filter(place=>place.type==='visit'&&place.status!=='closed'&&place.borough===plan.borough&&!usedIds.has(place.id)).forEach(place=>addStop.append(new Option(place.name,place.id)));
        addStop.onchange=()=>{const place=plannerPlaces.find(p=>p.id===addStop.value);if(place){plan.stops.push(place);renderCurrentTrip();}};
        links.append(addStop);
        dayCard.querySelector('.planner-day-body').append(links);
        const routingNote = makeElement('p', 'planner-routing-note', 'Stop order uses straight-line proximity. Check the walking or transit route before traveling, especially across water.');
        dayCard.querySelector('.planner-day-body').append(routingNote);
        const mapBox=makeElement('div','planner-mini-map');
        mapBox.setAttribute('role','region');
        mapBox.setAttribute('aria-label',`Map of day ${dayIndex+1} stops in order`);
        dayCard.querySelector('.planner-day-body').append(mapBox);
        if (typeof L !== 'undefined' && plan.stops.length) {
            requestAnimationFrame(()=>{
                if (!mapBox.isConnected) return;
                const dayMap=L.map(mapBox,{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false}).setView([plan.stops[0].lat,plan.stops[0].lng],13);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:19}).addTo(dayMap);
                plan.stops.forEach((place,i)=>L.marker([place.lat,place.lng]).addTo(dayMap).bindPopup(`${i+1}. ${place.name}`));
                dayMap.fitBounds(L.latLngBounds(plan.stops.map(place=>[place.lat,place.lng])),{padding:[28,28],maxZoom:14,animate:false});
                dayMaps.push(dayMap);
            });
        } else mapBox.textContent=plan.stops.length
            ? 'The map needs an internet connection. Use the stop links and directions above.'
            : plan.custom
                ? 'Choose a borough and add a stop to begin this day.'
                : 'No stops yet. Use Add a stop above.';
        [...dayCard.querySelectorAll('.planner-stop')].forEach((stop,stopIndex)=>{
            const controls=makeElement('div','planner-stop-actions');
            const remove=makeElement('button','','Remove');remove.type='button';remove.setAttribute('aria-label',`Remove ${plan.stops[stopIndex].name}`);remove.onclick=()=>{plan.stops.splice(stopIndex,1);renderCurrentTrip();};controls.append(remove);
            for (const [label,shift] of [['Earlier',-1],['Later',1]]) {const next=stopIndex+shift;if(next<0||next>=plan.stops.length) continue;const button=makeElement('button','',label);button.type='button';button.setAttribute('aria-label',`Move ${plan.stops[stopIndex].name} ${label.toLowerCase()}`);button.onclick=()=>{[plan.stops[stopIndex],plan.stops[next]]=[plan.stops[next],plan.stops[stopIndex]];renderCurrentTrip();};controls.append(button);}
            const select=makeElement('select','','');select.setAttribute('aria-label',`Replace ${plan.stops[stopIndex].name}`);
            select.append(new Option('Replace with…',''));
            const used=new Set(currentTrip.plans.flatMap(day=>day.stops.map(place=>place.id)));
            plannerPlaces.filter(place=>place.status!=='closed'&&place.type==='visit'&&place.borough===plan.borough&&!used.has(place.id)).forEach(place=>select.append(new Option(place.name,place.id)));
            select.onchange=()=>{const choice=plannerPlaces.find(place=>place.id===select.value);if(choice){plan.stops[stopIndex]=choice;renderCurrentTrip();}};
            controls.append(select);stop.querySelector('.planner-stop-copy').append(controls);
        });
    });
}
function planPayload() {
    return {v:1,plans:currentTrip.plans.map(day=>({borough:day.borough,stops:day.stops.map(p=>p.id),meal:day.meal?.id||null,date:day.date,event:day.event||null,expanded:day.expanded,custom:day.custom,walkId:getWalkRoute(day.walkId)?.id||null})),stays:currentTrip.stayOptions.map(p=>p.id),requestedStops:currentTrip.requestedStops,customDays:currentTrip.customDays===true};
}
function sharedPlanUrl() {
    const url=new URL(location.href);url.search='';url.searchParams.set('plan',JSON.stringify(planPayload()));return url.href;
}
document.getElementById('planner-share').addEventListener('click',async()=>{
    const button=document.getElementById('planner-share');
    try {await navigator.clipboard.writeText(sharedPlanUrl());button.textContent='Link copied';}
    catch {window.prompt('Copy this plan link:',sharedPlanUrl());}
});
const incomingParams=new URLSearchParams(location.search);
const incomingWalk=window.NYC_WALKS?.find(w=>w.id===incomingParams.get('walk'));
if (incomingWalk) {
    const entries=incomingWalk.steps.map(step=>plannerPlaces.find(p=>p.id===step.id)).filter(Boolean);
    const stops=entries.filter(p=>p.type==='visit');
    currentTrip={plans:[{borough:incomingWalk.borough,stops,meal:entries.find(p=>p.type==='eat')||null,date:null,event:null,expanded:false,walkId:incomingWalk.id}],stayOptions:[],requestedStops:stops.length};
    document.getElementById('planner-summary').textContent=`${incomingWalk.title}: ${incomingWalk.transit}`;
    renderCurrentTrip();plannerResults.scrollIntoView({block:'start'});
} else if (incomingParams.has('place')) {
    const place=plannerPlaces.find(p=>p.id===incomingParams.get('place')&&p.status!=='closed');
    if(place){currentTrip={plans:[{borough:place.borough,stops:place.type==='visit'?[place]:[],meal:place.type==='eat'?place:null,date:null,event:null,expanded:false}],stayOptions:[],requestedStops:1};document.getElementById('planner-summary').textContent='Start with this place. Add or replace stops using the controls below.';renderCurrentTrip();}
} else if (incomingParams.has('plan')) {
    try {
        const saved=JSON.parse(incomingParams.get('plan'));
        if(saved.v!==1||!Array.isArray(saved.plans)||saved.plans.length>14) throw Error('Invalid plan');
        const lookup=id=>plannerPlaces.find(p=>p.id===id&&p.status!=='closed');
        currentTrip={plans:saved.plans.map(day=>({borough:String(day.borough),stops:day.stops.slice(0,8).map(lookup).filter(Boolean),meal:lookup(day.meal),date:day.date,event:day.event && /^https:\/\//.test(day.event.source||'') ? day.event : null,expanded:day.expanded,custom:day.custom===true,walkId:getWalkRoute(day.walkId)?.id||null})),stayOptions:(saved.stays||[]).map(lookup).filter(Boolean),requestedStops:saved.requestedStops||3,customDays:saved.customDays===true,summaryBase:"Shared trip outline. Edit any stop, then copy a new link."};
        document.getElementById('planner-summary').textContent=currentTrip.summaryBase;
        renderCurrentTrip();
    } catch {document.getElementById('planner-summary').textContent='This shared plan could not be opened.';plannerResults.hidden=false;}
}
