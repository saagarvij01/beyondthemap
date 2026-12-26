const plannerPlaces = window.NYC_PLACES;
const plannerForm = document.getElementById("planner-form");
const plannerResults = document.getElementById("planner-results");
const plannerSettings = document.getElementById("planner-settings");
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
const paceStops = {easy: 2, balanced: 3, full: 4};
const editedRouteStatusText = "You’ve changed this route. The original directions and times haven’t been recalculated; check each leg and your return trip.";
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
    eventDateInput.value = selectedTripEvent.selectedDate || selectedTripEvent.start;
    tripStartInput.min = newYorkDay(new Date());
    tripStartInput.value = eventDateInput.value;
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
    return window.NYC_ALL_WALKS?.find(walk => walk.id === id) || null;
}

function createWalkRouteReference(walk, edited = false) {
    const disclosure = makeElement("details", "planner-original-route");
    const routeLabel = walk.shortVersion ? "Short version" : walk.collection ? "Curated outing" : walk.routeType === "ferry-bus" ? "Original ferry and bus route" : "Original walking route";
    disclosure.append(makeElement("summary", "", `${routeLabel} · route notes and time budget`));
    const section = makeElement("section", "planner-pinned-walk");
    section.append(
        makeElement("p", "planner-card-kicker", edited ? "Saved route reference · edited plan differs" : "Saved route reference"),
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
        if (walk.budgetRounding) section.append(makeElement("p", "", walk.budgetRounding));
    }
    if (walk.returnPlan) section.append(makeElement("p", "planner-walk-return", `Return: ${walk.returnPlan}`));
    const links = makeElement("div", "planner-walk-links");
    const fullRoute = makeElement("a", "", routeLabel + " →");
    fullRoute.href = window.NYC_WALK_URL(walk.id);
    const map = makeElement("a", "", "Map original outing →");
    const mapUrl = new URL("map.html", location.href);
    mapUrl.searchParams.set("ids", walk.steps.map(step => step.id).join(","));
    mapUrl.searchParams.set("start", walk.startPoint?.label || walk.start);
    mapUrl.searchParams.set("walk", walk.id);
    map.href = mapUrl.href;
    links.append(fullRoute, map);
    section.append(links);
    disclosure.append(section);
    return disclosure;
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

function getDailyBorough(visits, usedVisits, meals, usedMeals, interests, maxCost, preferredBorough, recentBoroughs, boroughMode, stopCount) {
    const available = visits.filter(place => !usedVisits.has(place.id));
    if (preferredBorough !== "any" && boroughMode === "stay") return preferredBorough;

    const boroughs = [...new Set(available.map(place => place.borough))];
    if (boroughs.length === 0) return preferredBorough === "any" ? "Manhattan" : preferredBorough;

    return boroughs
        .map(borough => {
            const localVisits = available.filter(place => place.borough === borough);
            const hasMeal = meals.some(meal => meal.borough === borough && !usedMeals.has(meal.id) &&
                localVisits.some(visit => distanceBetween(visit, meal) <= 8));
            const options = localVisits
                .map(place => scorePlace(place, interests, maxCost, "any"))
                .sort((a, b) => b - a)
                .slice(0, 4);
            const revisitPenalty = (recentBoroughs.filter(item => item === borough).length) * 5;
            return {
                borough,
                filledSlots: Math.min(stopCount, localVisits.length + Number(hasMeal)),
                score: options.reduce((total, item) => total + item, 0) - revisitPenalty
            };
        })
        .sort((a, b) => b.filledSlots - a.filledSlots ||
            Number(b.borough === preferredBorough) - Number(a.borough === preferredBorough) ||
            b.score - a.score)[0].borough;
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
            const rank = place => scorePlace(place, interests, maxCost, preferredBorough) -
                distanceBetween(anchor, place) * 0.65 - (eventAnchor ? distanceBetween(eventAnchor, place) * 2 : 0);
            const scoreA = rank(a);
            const scoreB = rank(b);
            return scoreB - scoreA;
        });
        selected.push(remaining.shift());
    }

    return selected;
}

function chooseMeal(meals, stops, usedMeals, eventAnchor = null) {
    const anchor = eventAnchor || stops[0];
    if (!anchor || meals.length === 0) return null;

    const choices = meals.filter(place => !usedMeals.has(place.id));
    if (!choices.length) return null;
    const nearest = choices.sort((a, b) => {
        const scoreA = distanceBetween(anchor, a) + (a.borough === anchor.borough ? 0 : 25);
        const scoreB = distanceBetween(anchor, b) + (b.borough === anchor.borough ? 0 : 25);
        return scoreA - scoreB;
    })[0];
    return distanceBetween(anchor, nearest) <= 8 ? nearest : null;
}

function chooseDayStops(candidates, meals, slots, interests, maxCost, preferredBorough, usedMeals, anchor = null) {
    if (slots <= 0) return {stops: [], meal: null};
    // A meal occupies a slot when available; otherwise fill it with a visit.
    const stops = chooseStops(candidates, Math.max(0, slots - 1), interests, maxCost, preferredBorough, anchor);
    const meal = chooseMeal(meals, stops, usedMeals, anchor);
    if (!meal && stops.length < slots) {
        const selectedIds = new Set(stops.map(place => place.id));
        stops.push(...chooseStops(candidates.filter(place => !selectedIds.has(place.id)), slots - stops.length,
            interests, maxCost, preferredBorough, stops.at(-1) || anchor));
    }
    return {stops, meal};
}

function getLink(place, label) {
    const link = makeElement("a", "planner-place-link", label);
    link.href = "map.html?place=" + encodeURIComponent(place.id);
    return link;
}

function createStop(place, index, flexibleTime) {
    const item = makeElement("li", "planner-stop");
    item.append(
        makeElement("span", "planner-stop-number", flexibleTime ? "•" : String(index + 1).padStart(2, "0")),
        makeElement("div", "planner-stop-copy"),
    );
    const copy = item.querySelector(".planner-stop-copy");
    const timeLabel = index === 0 ? "Start here" : "Next stop";
    copy.append(
        makeElement("span", "planner-stop-time", flexibleTime ? "Suggested place" : timeLabel),
        makeElement("h4", "", place.name),
        makeElement("p", "", place.neighborhood + " · " + place.description),
        window.createNYCPlacePhoto(place, "planner-stop-photo"),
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
        window.createNYCPlacePhoto(place, "planner-stop-photo"),
        getLink(place, "Find it on the map →")
    );
    if (place.status === "seasonal") {
        card.append(makeElement("p", "planner-progress-note", place.visitTip || "Seasonal service. Confirm the schedule before visiting."));
    }
    return card;
}

function dayPlaces(plan) {
    return [...plan.stops, ...(plan.meal ? [plan.meal] : [])];
}

function isWalkPlanEdited(plan, walk) {
    if (!walk) return false;
    if (walk.collection) {
        return Boolean(plan.meal) || walk.steps.length !== plan.stops.length ||
            walk.steps.some((step, index) => step.id !== plan.stops[index]?.id);
    }
    const originalStops = walk.steps
        .map(step => plannerPlaces.find(place => place.id === step.id))
        .filter(place => place?.type === "visit");
    const originalMeal = walk.steps
        .map(step => plannerPlaces.find(place => place.id === step.id))
        .find(place => place?.type === "eat") || null;
    return originalStops.length !== plan.stops.length ||
        originalStops.some((place, index) => place.id !== plan.stops[index]?.id) ||
        (originalMeal?.id || null) !== (plan.meal?.id || null);
}

function syncPlannerRouteStatus() {
    const status = document.getElementById("planner-route-status");
    const hasEditedRoute = currentTrip?.plans.some(plan => isWalkPlanEdited(plan, getWalkRoute(plan.walkId)));
    status.hidden = !hasEditedRoute;
    status.textContent = hasEditedRoute ? editedRouteStatusText : "";
}

function createEditedRouteStatus() {
    return makeElement("p", "planner-route-status", editedRouteStatusText);
}

function directionsToStop(plan, places, index, walk, edited) {
    const destination = places[index];
    if (!destination) return null;
    const url = new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api", "1");
    url.searchParams.set("destination", `${destination.lat},${destination.lng}`);

    const previous = places[index - 1];
    const originalStep = !edited && walk?.steps.find(step => step.id === destination.id);
    if (originalStep?.leg?.url) return originalStep.leg.url;
    if (walk?.shortVersion && originalStep?.leg?.destination) url.searchParams.set("destination", originalStep.leg.destination);
    const routePosition = originalStep ? walk.steps.indexOf(originalStep) : -1;
    if (originalStep?.leg?.origin) {
        url.searchParams.set("origin", originalStep.leg.origin);
    } else if (previous) {
        url.searchParams.set("origin", `${previous.lat},${previous.lng}`);
    } else if (["ferry-bus", "mixed"].includes(walk?.routeType) && walk.startPoint) {
        url.searchParams.set("origin", `${walk.startPoint.lat},${walk.startPoint.lng}`);
    } else if (routePosition > 0) {
        const previousStep = walk.steps[routePosition - 1];
        const previousPlace = plannerPlaces.find(place => place.id === previousStep.id);
        if (previousPlace) url.searchParams.set("origin", `${previousPlace.lat},${previousPlace.lng}`);
    }

    const mode = originalStep?.leg?.travelMode ||
        (walk?.routeType === "ferry-bus" ? "transit" : "walking");
    url.searchParams.set("travelmode", mode);
    return url.href;
}

function createDayQuickView(plan, index, places, walk, edited, requestedStops) {
    const quick = makeElement("section", "planner-day-quick");
    quick.setAttribute("aria-label", `Day ${index + 1} at a glance`);
    quick.append(makeElement("p", "planner-card-kicker", "At a glance"));
    const total = places.length + Number(Boolean(plan.event));
    quick.append(makeElement("p", "planner-stop-count", `${total} stop${total === 1 ? "" : "s"} listed${requestedStops ? ` · ${requestedStops} requested` : ""}. Meals and events count as stops.`));
    if (plan.event) {
        const event = plan.event;
        const pinned = makeElement("section", "planner-pinned-event");
        const details = makeElement("a", "planner-place-link", "Organizer details");
        details.href = event.source;
        pinned.append(
            makeElement("p", "planner-card-kicker", "Event · selected date"),
            makeElement("h4", "", event.name),
            makeElement("p", "", event.location || "Check the organizer for the location."),
            makeElement("p", "", plan.date ? tripEventDateLabel.format(plan.date) : "Confirm your selected date."),
            makeElement("p", "", "Check the organizer’s hours and admission before going."),
            details
        );
        const reference = plannerPlaces.find(place => place.id === event.anchorId &&
            (!event.borough || place.borough === event.borough));
        if (reference) pinned.append(getLink(reference, "Map the reference location →"));
        quick.append(pinned);
        if (places.length) {
            quick.append(makeElement("p", "", "Other stops are unsequenced suggestions. Check their locations and fit them around the event; no route has been calculated."));
        }
    } else {
        const start = walk?.start || places[0]?.name || "Choose a start point";
        quick.append(makeElement("p", "", `Start: ${start}`));
    }
    if (walk) {
        quick.append(
            makeElement("p", "", `${edited ? "Original transport (not recalculated)" : "Getting around"}: ${walk.routeLabel}`),
            makeElement("p", "", edited
                ? `Original time budget (${walk.duration}) is provisional. Return travel: ${walk.returnTravel}.`
                : `Time on outing: ${walk.duration}. Return travel: ${walk.returnTravel}.`)
        );
        if (walk.routeType === "ferry-bus" && walk.startPoint?.label) {
            quick.append(makeElement("p", "", `${edited ? "Original return point (recheck)" : "Return point"}: ${walk.startPoint.label}`));
        }
    }
    if (places.length) {
        const ordered = makeElement(plan.event ? "ul" : "ol", "planner-quick-stops");
        places.forEach(place => {
            const item = makeElement("li");
            if (plan.event) item.append(getLink(place, place.name));
            else item.textContent = place.name;
            ordered.append(item);
        });
        quick.append(ordered);
    } else {
        quick.append(makeElement("p", "", "No other stops listed. Open the day controls to add one."));
    }
    return quick;
}

function createNextStop(plan, places, walk, edited, dayIndex) {
    const next = makeElement("section", "planner-next-stop");
    next.setAttribute("aria-label", "Next stop");
    next.tabIndex = -1;
    next.append(makeElement("p", "planner-card-kicker", "Next stop"));
    const index = Math.max(0, Math.min(Number(plan.nextStopIndex) || 0, places.length));
    if (!places.length || index >= places.length) {
        next.append(makeElement("h4", "", places.length ? "You’ve reached the end of this day" : "Add a stop to begin"));
        if (places.length) {
            if (walk?.startPoint) {
                const back = makeElement("a", "planner-next-directions", `Directions back to ${walk.startPoint.label} ↗`);
                const url = new URL("https://www.google.com/maps/dir/");
                url.searchParams.set("api", "1");
                url.searchParams.set("origin", `${places.at(-1).lat},${places.at(-1).lng}`);
                url.searchParams.set("destination", `${walk.startPoint.lat},${walk.startPoint.lng}`);
                url.searchParams.set("travelmode", "transit");
                back.href = url.href;
                back.target = "_blank";
                back.rel = "noopener noreferrer";
                next.append(back);
                if (walk.returnPlan) {
                    next.append(makeElement("p", "planner-next-instruction", edited
                        ? `Original return notes (recheck from your edited final stop): ${walk.returnPlan}`
                        : walk.returnPlan));
                }
            }
            const restart = makeElement("button", "planner-next-action", "Start this day again");
            restart.type = "button";
            restart.addEventListener("click", () => {
                plan.nextStopIndex = 0;
                renderCurrentTrip(dayIndex);
            });
            next.append(restart, makeElement("p", "planner-progress-note", "Progress is temporary on this page. Copy plan link saves your current next stop."));
        }
        return next;
    }

    const place = places[index];
    next.append(
        makeElement("p", "planner-next-progress", `${index + 1} of ${places.length}`),
        makeElement("h4", "", place.name),
        makeElement("p", "planner-next-location", `${place.neighborhood} · ${place.borough}`)
    );
    const originalStep = !edited && walk?.steps.find(step => step.id === place.id);
    if (originalStep?.leg?.instruction) {
        next.append(makeElement("p", "planner-next-instruction", originalStep.leg.instruction));
    } else if (edited && walk) {
        next.append(makeElement("p", "planner-next-instruction", "The stop order changed; check the directions for this edited leg before setting out."));
    }
    if (walk?.routeType === "ferry-bus") {
        next.append(makeElement("p", "planner-directions-note", "Google Maps is a cross-check; follow the named ferry or bus instruction above and confirm service and fares."));
    }
    const isFerryLeg = String(originalStep?.leg?.mode || "").toLowerCase().includes("ferry");
    const isTrailMap = Boolean(originalStep?.leg?.url);
    const directionsLabel = isTrailMap ? "Open official trail map ↗" : isFerryLeg ? "Staten Island Ferry directions ↗" : "Directions to next stop ↗";
    const directions = makeElement("a", "planner-next-directions", directionsLabel);
    directions.href = directionsToStop(plan, places, index, walk, edited);
    directions.target = "_blank";
    directions.rel = "noopener noreferrer";
    next.append(directions);
    const advance = makeElement("button", "planner-next-action", "Continue to next stop");
    advance.type = "button";
    advance.addEventListener("click", () => {
        plan.nextStopIndex = index + 1;
        renderCurrentTrip(dayIndex);
    });
    next.append(advance, makeElement("p", "planner-progress-note", "Progress is temporary on this page. Copy plan link saves your current next stop."));
    return next;
}

function createDayCard(plan, index, stopCount, meal) {
    const walk = getWalkRoute(plan.walkId);
    const card = makeElement("article", "planner-day-card");
    card.id = `planner-day-${index + 1}`;
    const heading = makeElement("div", "planner-day-heading");
    heading.append(
        makeElement("span", "planner-day-number", "DAY " + String(index + 1).padStart(2, "0")),
        makeElement("h3", "", plan.event ? (plan.event.borough || "Event day") : plan.custom && !plan.stops.length ? "Build this day yourself" : plan.borough),
        makeElement("p", "", plan.date ? tripEventDateLabel.format(plan.date) :
            plan.event ? "Confirm the event date." : walk ? "Follow the listed stops in order and check the travel notes." : "A loose route through " + plan.borough + ". Leave time for the in-between.")
    );
    if (plan.custom && !plan.stops.length) heading.append(makeElement("p", "planner-custom-day-note", "Choose a borough and add your own sightseeing stops."));
    if (plan.expanded) heading.append(makeElement("p", "planner-area-note", plan.event
        ? "The selected event is outside your preferred borough."
        : "Expanded beyond your preferred borough to fill this day."));

    const body = makeElement("div", "planner-day-body");
    const edited = isWalkPlanEdited(plan, walk);
    const places = dayPlaces(plan);
    body.append(createDayQuickView(plan, index, places, walk, edited, stopCount));
    if (edited) body.append(createEditedRouteStatus());
    if (!plan.event) body.append(createNextStop(plan, places, walk, edited, index));
    if (walk) body.append(createWalkRouteReference(walk, edited));
    if (plan.undoStop) {
        const undo = makeElement("div", "planner-undo-banner");
        undo.append(makeElement("span", "", `Removed ${plan.undoStop.place.name}.`));
        const undoButton = makeElement("button", "", "Undo");
        undoButton.type = "button";
        undoButton.id = `planner-undo-${index}`;
        undoButton.setAttribute("aria-label", `Undo removing ${plan.undoStop.place.name}`);
        undoButton.addEventListener("click", () => {
            const insertionIndex = Math.min(plan.undoStop.index, plan.stops.length);
            const restoredPlace = plan.undoStop.place;
            if ((Number(plan.nextStopIndex) || 0) > insertionIndex) plan.nextStopIndex += 1;
            plan.stops.splice(insertionIndex, 0, restoredPlace);
            plan.undoStop = null;
            renderCurrentTrip(index, `planner-stop-edit-${index}-${restoredPlace.id}`);
        });
        undo.append(undoButton);
        body.append(undo);
    }
    const stopList = makeElement(plan.event ? "ul" : "ol", "planner-stops");
    plan.stops.forEach((place, stopIndex) => {
        stopList.append(createStop(place, stopIndex, Boolean(plan.event)));
    });
    const stopDetails = makeElement("details", "planner-stop-details");
    stopDetails.append(makeElement("summary", "", "Stop details and editing"));
    if (plan.stops.length) stopDetails.append(stopList);
    if (!plan.stops.length && plan.custom) {
        stopDetails.append(makeElement("p", "planner-custom-day-empty", "No stops selected yet. Use the day controls to choose a borough and add a place."));
    }
    if (!walk?.collection && (!plan.custom || meal)) stopDetails.append(createMealCard(meal));
    body.append(stopDetails);
    const tools = makeElement("details", "planner-day-tools");
    tools.append(makeElement("summary", "", plan.event ? "Map and suggestion controls" : "Directions, map, and day controls"));
    tools.append(makeElement("div", "planner-day-tools-content"));
    body.append(tools);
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

function createTripOverview(trip) {
    if (trip.plans.length < 2) return null;
    const overview = makeElement("section", "planner-trip-overview");
    overview.setAttribute("aria-labelledby", "planner-trip-overview-title");
    const heading = makeElement("h3", "", "Trip at a glance");
    heading.id = "planner-trip-overview-title";
    overview.append(heading,
        makeElement("p", "planner-trip-overview-note", "A quick index of your draft. Stop totals include meals and selected events; directions, costs, and travel time still need checking.")
    );
    const list = makeElement("ol", "planner-trip-overview-list");
    trip.plans.forEach((plan, index) => {
        const places = dayPlaces(plan);
        const count = places.length + Number(Boolean(plan.event));
        const item = makeElement("li", "planner-trip-overview-item");
        const link = makeElement("a", "planner-trip-overview-link");
        link.href = `#planner-day-${index + 1}`;
        link.setAttribute("aria-label", `Go to day ${index + 1}, ${plan.borough || "event day"}, ${count} listed stop${count === 1 ? "" : "s"}`);
        link.append(
            makeElement("span", "planner-trip-overview-day", `Day ${index + 1}`),
            makeElement("strong", "", plan.event ? `${plan.borough || "Event day"} · ${plan.event.name}` : plan.borough || "Choose a borough"),
            makeElement("span", "planner-trip-overview-count", `${count} listed stop${count === 1 ? "" : "s"}${plan.meal ? " · meal included" : ""}${plan.event ? " · event included" : ""}`)
        );
        if (plan.date) link.append(makeElement("span", "planner-trip-overview-date", tripEventDateLabel.format(plan.date)));
        item.append(link);
        list.append(item);
    });
    overview.append(list);
    return overview;
}

function buildTrip(formData, tripEvent = null, customDays = false) {
    const days = Number(formData.get("days"));
    const budget = formData.get("budget");
    const maxCost = budgetLimits[budget] || budgetLimits.moderate;
    const includeSeasonal = formData.get("includeSeasonal") === "yes";
    const eligiblePlaces = plannerPlaces.filter(place => place.status !== "closed" &&
        (includeSeasonal || place.status !== "seasonal") && place.costLevel <= maxCost);
    const firstDay = tripDateValue(formData.get("tripStart") || "");
    const eventDay = tripDateValue(formData.get("eventDate") || "");
    const eventIndex = tripEvent ? (eventDay - firstDay) / millisecondsPerDay : -1;
    const eventAnchor = tripEvent ? plannerPlaces.find(place => place.id === tripEvent.anchorId &&
        (!tripEvent.borough || place.borough === tripEvent.borough)) : null;
    const visits = eligiblePlaces.filter(place => place.type === "visit" && !["shopping", "markets"].includes(place.category) && place.id !== eventAnchor?.id);
    const meals = eligiblePlaces.filter(place => place.type === "eat");
    const hotels = eligiblePlaces.filter(place => place.type === "stay");
    const preferredBorough = formData.get("borough");
    const boroughMode = formData.get("boroughMode") === "prefer" ? "prefer" : "stay";
    const pace = formData.get("pace");
    const stopCount = paceStops[pace] || paceStops.balanced;
    const interests = formData.getAll("interest");
    const usedVisits = new Set();
    const usedMeals = new Set();
    const recentBoroughs = [];
    const plans = [];

    // Reserve event suggestions before filling earlier days.
    const eventBorough = tripEvent?.borough || eventAnchor?.borough;
    let eventSelection = null;
    if (tripEvent && Number.isInteger(eventIndex) && eventIndex >= 0 && eventIndex < days) {
        // The mapped point is a reference, not a travel-time estimate.
        const nearby = place => !eventAnchor || distanceBetween(eventAnchor, place) <= 2;
        const eventVisits = eligiblePlaces.filter(place => eventBorough && place.type === "visit" && place.category !== "shopping" &&
            place.id !== eventAnchor?.id && place.borough === eventBorough && nearby(place));
        const eventMeals = meals.filter(place => eventBorough && place.borough === eventBorough && nearby(place));
        eventSelection = chooseDayStops(eventVisits, eventMeals, stopCount - 1, interests, maxCost,
            preferredBorough, usedMeals, eventAnchor);
        eventSelection.stops.forEach(place => usedVisits.add(place.id));
        if (eventSelection.meal) usedMeals.add(eventSelection.meal.id);
    }

    for (let day = 0; day < days; day += 1) {
        const pinnedEvent = day === eventIndex ? tripEvent : null;
        const anchor = pinnedEvent ? eventAnchor : null;
        const borough = pinnedEvent?.borough || anchor?.borough || getDailyBorough(
            visits,
            usedVisits,
            meals,
            usedMeals,
            interests,
            maxCost,
            preferredBorough,
            recentBoroughs,
            boroughMode,
            stopCount
        );
        const candidates = visits.filter(place => place.borough === borough && !usedVisits.has(place.id));
        const dayMeals = meals.filter(place => place.borough === borough);
        const {stops, meal} = pinnedEvent
            ? eventSelection || {stops: [], meal: null}
            : chooseDayStops(candidates, dayMeals, stopCount, interests, maxCost, preferredBorough, usedMeals);
        stops.forEach(place => usedVisits.add(place.id));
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
    const trip = buildTrip(formData);
    const days = trip.days;
    const stopsPerDay = trip.requestedStops;
    const borough = formData.get("borough");
    const availableStops = trip.plans.reduce((total, plan) => total + dayPlaces(plan).length, 0);
    return availableStops < days * stopsPerDay
        ? {borough, days, stopsPerDay, availableStops}
        : null;
}

function buildAndRender(data, customDays = false) {
    const trip = buildTrip(data, selectedTripEvent, customDays);
    currentTrip = trip;
    plannerSettings.open = false;
    dayMaps.forEach(map=>map.remove()); dayMaps=[];
    dayOutput.replaceChildren();
    stayOutput.replaceChildren();
    document.getElementById("planner-trip-overview")?.remove();
    const overview = createTripOverview(trip);
    if (overview) {
        overview.id = "planner-trip-overview";
        dayOutput.before(overview);
    }
    trip.plans.forEach((plan, index) => {
        dayOutput.append(createDayCard(plan, index, trip.requestedStops, plan.meal));
    });
    trip.stayOptions.forEach((place, index) => stayOutput.append(createStayCard(place, index)));
    if (!trip.stayOptions.length) {
        stayOutput.append(makeElement("p", "planner-stays-empty", "No hotels in this guide match your budget tier. Try a higher tier to compare more options."));
    }

    const interestSummary = trip.interests.length
        ? "Interests: " + trip.interests.map(interest => interestNames[interest] || interest).join(", ") + "."
        : "No interests selected. The outline includes a mix of well-known stops.";
    const paceSummary = trip.pace === "easy" ? "an easygoing pace" : trip.pace === "full" ? "a full-day pace" : "a balanced pace";
    const eventSummary = selectedTripEvent
        ? " Your event is included. The other stops are flexible, so fit them around its confirmed hours."
        : "";
    const shortDays = trip.plans.map((plan, index) => ({plan, day: index + 1}))
        .filter(({plan}) => dayPlaces(plan).length + Number(Boolean(plan.event)) < trip.requestedStops)
        .map(({plan, day}) => `Day ${day}: ${dayPlaces(plan).length + Number(Boolean(plan.event))} of ${trip.requestedStops} stops`);
    const expandedDays = trip.plans.filter(plan => trip.preferredBorough !== "any" && plan.borough !== trip.preferredBorough);
    const areaNote = trip.preferredBorough !== "any"
        ? expandedDays.length ? ` The labeled days expand beyond ${trip.preferredBorough} to ${[...new Set(expandedDays.map(plan => plan.borough))].join(", ")}.` : ` The plan stays in ${trip.preferredBorough}.`
        : "";
    const capacityNote = shortDays.length ? ` Some days have fewer suggestions than requested (${shortDays.join("; ")}). Try fewer days, a slower pace, a higher budget, or include other boroughs.` : "";
    const customDayCount = trip.plans.filter(plan => plan.custom).length;
    const customNote = customDayCount
        ? ` ${customDayCount} remaining day${customDayCount === 1 ? " is" : "s are"} ready for you to build: choose a borough, then add stops.`
        : "";
    trip.summaryBase = trip.days + (trip.days === 1 ? " day" : " days") + " at " + paceSummary + ". " + interestSummary + eventSummary + areaNote;
    document.getElementById("planner-summary").textContent = trip.summaryBase + capacityNote + customNote;
    plannerResults.hidden = false;
    document.getElementById("planner-capacity-choice").hidden = true;
    decorateEditableDays();
    syncPlannerRouteStatus();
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
            `The planner can suggest ${shortfall.availableStops} stops in ${shortfall.borough}, including meals, for ${shortfall.days * shortfall.stopsPerDay} requested slots. Choose how to continue.`;
        document.getElementById("planner-capacity-one-day").textContent = `Make this a one-day ${shortfall.borough} outing`;
        document.getElementById("planner-capacity-expand").textContent = `Keep ${shortfall.days} days and include other boroughs`;
        document.getElementById("planner-capacity-one-day").hidden = shortfall.days === 1 || shortfall.availableStops === 0;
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
// The itinerary's stop list is normally collapsed. Expand it for printing,
// then restore the reader's view when the print dialog closes.
let printOpenedStops = [];
window.addEventListener('beforeprint', () => {
    if (printOpenedStops.length) return;
    printOpenedStops = [...document.querySelectorAll('.planner-stop-details:not([open])')];
    printOpenedStops.forEach(details => { details.open = true; });
});
window.addEventListener('afterprint', () => {
    printOpenedStops.forEach(details => { details.open = false; });
    printOpenedStops = [];
});

function directionsFor(stops, mode = "walking") {
    const coordinates = stops.map(place => `${place.lat},${place.lng}`);
    if (coordinates.length < 2) return null;
    const url = new URL("https://www.google.com/maps/dir/");
    url.searchParams.set("api", "1");
    url.searchParams.set("origin", coordinates[0]);
    url.searchParams.set("destination", coordinates.at(-1));
    url.searchParams.set("travelmode", mode);
    if (coordinates.length > 2) url.searchParams.set("waypoints", coordinates.slice(1, -1).join("|"));
    return url.href;
}
function renderCurrentTrip(focusDayIndex = null, focusTargetId = null) {
    document.getElementById('planner-input-error').hidden = true;
    dayMaps.forEach(map=>map.remove()); dayMaps=[];
    dayOutput.replaceChildren();
    stayOutput.replaceChildren();
    document.getElementById("planner-trip-overview")?.remove();
    const overview = createTripOverview(currentTrip);
    if (overview) {
        overview.id = "planner-trip-overview";
        dayOutput.before(overview);
    }
    currentTrip.plans.forEach((plan,index) => dayOutput.append(createDayCard(plan,index,currentTrip.requestedStops,plan.meal)));
    currentTrip.stayOptions.forEach((place,index) => stayOutput.append(createStayCard(place,index)));
    if (!currentTrip.stayOptions.length) {
        stayOutput.append(makeElement("p", "planner-stays-empty", "No hotel suggestions are saved with this plan. Build a new plan to compare options."));
    }
    if (currentTrip.customDays) {
        const remainingDays=currentTrip.plans.filter(plan=>plan.custom&&!plan.stops.length).length;
        const remainingNote=remainingDays
            ? ` ${remainingDays} remaining day${remainingDays===1?" is":"s are"} ready for you to build: choose a borough, then add stops.`
            : " Your custom days now contain the stops you selected.";
        document.getElementById("planner-summary").textContent=(currentTrip.summaryBase||"Shared trip outline.")+remainingNote;
    }
    decorateEditableDays();
    plannerResults.hidden=false;
    syncPlannerRouteStatus();
    const focusTarget = focusTargetId ? document.getElementById(focusTargetId) : null;
    if (focusTarget) {
        let disclosure = focusTarget.closest("details");
        while (disclosure) {
            disclosure.open = true;
            disclosure = disclosure.parentElement?.closest("details") || null;
        }
        focusTarget.focus();
    } else if (Number.isInteger(focusDayIndex)) {
        dayOutput.querySelectorAll(".planner-next-stop")[focusDayIndex]?.focus();
    }
}
function decorateEditableDays() {
    if (!currentTrip) return;
    renderSavedTripPanel();
    [...dayOutput.children].forEach((dayCard,dayIndex) => {
        const plan=currentTrip.plans[dayIndex];
        const tools=dayCard.querySelector(".planner-day-tools-content");
        const links=makeElement("div","planner-day-links");
        const walk=getWalkRoute(plan.walkId);
        const edited=isWalkPlanEdited(plan,walk);
        const places=dayPlaces(plan);
        if (places.length && !plan.event) {
            const mapLabel=walk ? edited ? "Map my edited stops →" : "Map original outing stops →" : "Map day stops →";
            const map=makeElement("a","",mapLabel);
            const url=new URL("map.html",location.href);
            url.searchParams.set("ids",places.map(place=>place.id).join(","));
            if (walk?.startPoint?.label) url.searchParams.set("start",walk.startPoint.label);
            map.href=url.href;
            links.append(map);
        }
        if (plan.custom) {
            const boroughChoice=makeElement("select","");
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
                plan.nextStopIndex=0;
                plan.undoStop=null;
                plan.custom=true;
                plan.expanded=false;
                renderCurrentTrip(dayIndex, `planner-add-stop-${dayIndex}`);
            });
            links.append(boroughChoice);
        }
        if (!plan.event && places.length > 1) {
            // Generic street directions cannot describe a woodland trail or a named ferry leg.
            const hasSpecialLeg = walk?.steps.some(step => step.leg?.url || /ferry|bus|trail|transit|train/i.test(step.leg?.mode || ""));
            const modes = hasSpecialLeg ? [] : [
                ["Walking directions between these stops ↗", "walking"],
                ["Transit directions between these stops ↗", "transit"]
            ];
            for (const [label, mode] of modes) {
                const directions=directionsFor(places,mode);
                if (!directions) continue;
                const link=makeElement("a","",label);
                link.href=directions;
                link.target="_blank";
                link.rel="noopener noreferrer";
                links.append(link);
            }
        }
        const addStop=makeElement("select","");
        addStop.id=`planner-add-stop-${dayIndex}`;
        addStop.setAttribute("aria-label",`Add a stop to day ${dayIndex+1}`);
        addStop.append(new Option("Add a stop…",""));
        const usedIds=new Set(currentTrip.plans.flatMap(day=>day.stops.map(place=>place.id)));
        plannerPlaces.filter(place=>place.type==="visit"&&place.status!=="closed"&&place.borough===plan.borough&&!usedIds.has(place.id)).forEach(place=>addStop.append(new Option(place.name,place.id)));
        addStop.onchange=()=>{
            const place=plannerPlaces.find(item=>item.id===addStop.value);
            if(place){
                if ((Number(plan.nextStopIndex)||0) >= dayPlaces(plan).length) plan.nextStopIndex=plan.stops.length;
                plan.stops.push(place);
                plan.undoStop=null;
                renderCurrentTrip(dayIndex, `planner-stop-edit-${dayIndex}-${place.id}`);
            }
        };
        links.append(addStop);
        tools.append(links);
        tools.append(makeElement("p","planner-routing-note",plan.event
            ? "These map pins show suggestions, not a route. Check travel between places and the event venue separately."
            : "This is a suggested stop order. Check directions and current service before traveling."));
        const mapBox=makeElement("div","planner-mini-map");
        mapBox.setAttribute("role","region");
        mapBox.setAttribute("aria-label",plan.event ? `Map of day ${dayIndex+1} suggested places` : `Map of day ${dayIndex+1} stops in order`);
        tools.append(mapBox);
        let dayMap=null;
        dayCard.querySelector(".planner-day-tools").addEventListener("toggle",()=>{
            if(dayCard.querySelector(".planner-day-tools").open) requestAnimationFrame(()=>{
                if(mapBox.isConnected) dayMap?.invalidateSize();
            });
        });
        if (typeof L !== "undefined" && places.length) {
            requestAnimationFrame(()=>{
                if (!mapBox.isConnected) return;
                dayMap=L.map(mapBox,{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false}).setView([places[0].lat,places[0].lng],13);
                window.attachNYCMapTiles(dayMap);
                places.forEach((place,i)=>L.marker([place.lat,place.lng]).addTo(dayMap).bindPopup(plan.event ? place.name : `${i+1}. ${place.name}`));
                dayMap.fitBounds(L.latLngBounds(places.map(place=>[place.lat,place.lng])),{padding:[28,28],maxZoom:14,animate:false});
                dayMaps.push(dayMap);
                if(dayCard.querySelector(".planner-day-tools").open) dayMap.invalidateSize();
            });
        } else mapBox.textContent=places.length
            ? "The map components could not load. Use the stop links and directions above."
            : plan.custom
                ? "Choose a borough and add a stop to begin this day."
                : "No stops yet. Use Add a stop above.";

        [...dayCard.querySelectorAll(".planner-stop")].forEach((stop,stopIndex)=>{
            const controls=makeElement("div","planner-stop-actions");
            const edit=makeElement("details","planner-stop-edit");
            const editSummary=makeElement("summary","","Edit stop");
            editSummary.id=`planner-stop-edit-${dayIndex}-${plan.stops[stopIndex].id}`;
            editSummary.setAttribute("aria-label",`Edit stop at ${plan.stops[stopIndex].name}`);
            edit.append(editSummary);
            const actions=makeElement("div","planner-stop-edit-actions");
            const remove=makeElement("button","","Remove");
            remove.type="button";
            remove.setAttribute("aria-label",`Remove ${plan.stops[stopIndex].name}`);
            remove.onclick=()=>{
                const place=plan.stops[stopIndex];
                plan.undoStop={place,index:stopIndex};
                if((Number(plan.nextStopIndex)||0)>stopIndex) plan.nextStopIndex-=1;
                plan.stops.splice(stopIndex,1);
                plan.nextStopIndex=Math.min(Number(plan.nextStopIndex)||0,dayPlaces(plan).length);
                renderCurrentTrip(dayIndex, `planner-undo-${dayIndex}`);
            };
            actions.append(remove);
            for (const [label,shift] of [["Move earlier",-1],["Move later",1]]) {
                const next=stopIndex+shift;
                if(next<0||next>=plan.stops.length) continue;
                const button=makeElement("button","",label);
                button.type="button";
                button.setAttribute("aria-label",`${label} ${plan.stops[stopIndex].name}`);
                button.onclick=()=>{
                    const targetId=dayPlaces(plan)[Number(plan.nextStopIndex)||0]?.id;
                    const movedPlace=plan.stops[stopIndex];
                    [plan.stops[stopIndex],plan.stops[next]]=[plan.stops[next],plan.stops[stopIndex]];
                    const targetIndex=targetId ? dayPlaces(plan).findIndex(place=>place.id===targetId) : -1;
                    if(targetIndex>=0) plan.nextStopIndex=targetIndex;
                    renderCurrentTrip(dayIndex, `planner-stop-edit-${dayIndex}-${movedPlace.id}`);
                };
                actions.append(button);
            }
            const select=makeElement("select","");
            select.setAttribute("aria-label",`Replace ${plan.stops[stopIndex].name}`);
            select.append(new Option("Replace with…",""));
            const used=new Set(currentTrip.plans.flatMap(day=>day.stops.map(place=>place.id)));
            plannerPlaces.filter(place=>place.status!=="closed"&&place.type==="visit"&&place.borough===plan.borough&&!used.has(place.id)).forEach(place=>select.append(new Option(place.name,place.id)));
            select.onchange=()=>{
                const choice=plannerPlaces.find(place=>place.id===select.value);
                if(choice){
                    plan.stops[stopIndex]=choice;
                    plan.undoStop=null;
                    renderCurrentTrip(dayIndex, `planner-stop-edit-${dayIndex}-${choice.id}`);
                }
            };
            actions.append(select);
            edit.append(actions);
            controls.append(edit);
            stop.querySelector(".planner-stop-copy").append(controls);
        });
    });
}

function renderSavedTripPanel() {
    const list = document.getElementById('planner-saved-list');
    const status = document.getElementById('planner-saved-status');
    const places = plannerPlaces.filter(p => BTMSaved.has(p.id) && p.status !== 'closed');
    list.replaceChildren();
    if (!places.length) {
        const link = makeElement('a', '', 'Review saved places →'); link.href = 'saved.html'; list.append(link); return;
    }
    for (const borough of tripEventBoroughs) {
        const group = places.filter(p => p.borough === borough);
        if (!group.length) continue;
        list.append(makeElement('h3', '', borough));
        for (const place of group) {
            const row = makeElement('div', 'saved-trip-row');
            if (place.type === 'stay') {
                row.append(makeElement('p', '', `${place.name} is saved for reference. Hotels cannot be added as day stops.`), BTMSaved.button(place, status));
                list.append(row);
                continue;
            }
            const label = makeElement('label', '', `Day for ${place.name}`);
            const select = makeElement('select', '');
            select.id = `saved-day-${place.id}`; label.htmlFor = select.id;
            select.append(new Option('Choose a day…', ''));
            currentTrip.plans.forEach((day, i) => {
                const reason = BTMSaved.canAdd(place, day, currentTrip.requestedStops, currentTrip.plans);
                const option = new Option(`Day ${i+1} · ${day.borough}${reason ? ' · '+reason : ''}`, String(i));
                option.disabled = Boolean(reason); select.append(option);
            });
            const add = makeElement('button', 'filter', 'Add to day'); add.type = 'button'; add.disabled = true;
            select.addEventListener('change', () => { add.disabled = select.value === ''; });
            add.addEventListener('click', () => {
                const i = Number(select.value), day = currentTrip.plans[i];
                if (!day || BTMSaved.canAdd(place, day, currentTrip.requestedStops, currentTrip.plans)) return;
                if (place.type === 'eat') day.meal = place; else day.stops.push(place);
                renderCurrentTrip(); status.textContent = `${place.name} added to day ${i+1}. Check the new stop order and directions.`;
                document.getElementById('planner-saved-panel').querySelector('summary').focus();
            });
            row.append(label, select, add, BTMSaved.button(place, status)); list.append(row);
            const reasons = [...new Set(currentTrip.plans.map(day => BTMSaved.canAdd(place, day, currentTrip.requestedStops, currentTrip.plans)).filter(Boolean))];
            if (reasons.length === currentTrip.plans.length && reasons.length) {
                row.append(makeElement('p', '', `No available day: ${reasons.join('; ')}.`));
            }
        }
    }
}
window.addEventListener('btm-saved-change', () => {
    if (!currentTrip) return;
    const panel = document.getElementById('planner-saved-panel');
    const list = document.getElementById('planner-saved-list');
    const restoreFocus = list.contains(document.activeElement);
    renderSavedTripPanel();
    if (restoreFocus) panel.querySelector('summary').focus({preventScroll:true});
});
function planPayload() {
    return {v:2,plans:currentTrip.plans.map(day=>({borough:day.borough,stops:day.stops.map(p=>p.id),meal:day.meal?.id||null,date:day.date,event:day.event||null,expanded:day.expanded,custom:day.custom,walkId:getWalkRoute(day.walkId)?.id||null,nextStopIndex:Number(day.nextStopIndex)||0})),stays:currentTrip.stayOptions.map(p=>p.id),requestedStops:currentTrip.requestedStops||null,customDays:currentTrip.customDays===true};
}
function sharedPlanUrl() {
    const localCopy = location.protocol === "file:" ||
        ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
    const url = new URL(localCopy ? "https://beyondthemap.pages.dev/planner" : location.href);
    url.search = "";
    url.hash = "planner-results";
    url.searchParams.set("plan", JSON.stringify(planPayload()));
    return url.href;
}

function readSharedTrip(saved) {
    if (![1, 2].includes(saved?.v) || !Array.isArray(saved.plans) || !saved.plans.length ||
        saved.plans.length > 14 || (saved.stays !== undefined && !Array.isArray(saved.stays))) throw Error("Invalid plan");
    const lookup = id => plannerPlaces.find(place => place.id === id && place.status !== "closed");
    const seen = new Set();
    let omitted = false;
    const plans = saved.plans.map(day => {
        if (!day || !tripEventBoroughs.includes(day.borough) || !Array.isArray(day.stops)) {
            throw Error("Invalid day");
        }
        const savedWalk = getWalkRoute(day.walkId);
        const inWalk = place => Boolean(place && savedWalk?.steps.some(step => step.id === place.id));
        function accept(id, isMeal = false) {
            const place = lookup(id);
            const correctType = isMeal ? place?.type === 'eat' :
                place?.type === 'visit' || (savedWalk?.collection && inWalk(place));
            if (!place || !correctType || (place.borough !== day.borough && !inWalk(place)) || seen.has(place.id)) {
                omitted = true;
                return null;
            }
            seen.add(place.id);
            return place;
        }
        if (day.stops.length > 8) omitted = true;
        const stops = day.stops.slice(0, 8).map(id => accept(id)).filter(Boolean);
        const meal = day.meal ? accept(day.meal, true) : null;
        const date = typeof day.date === "number" && Number.isFinite(day.date) &&
            day.date % millisecondsPerDay === 0 && !Number.isNaN(new Date(day.date).getTime()) ? day.date : null;
        const event = readTripEvent(new URLSearchParams({event: JSON.stringify(day.event)}), "0001-01-01");
        return {
            borough: day.borough,
            stops,
            meal: meal?.type === "eat" ? meal : null,
            date,
            event,
            expanded: day.expanded === true,
            custom: day.custom === true,
            walkId: getWalkRoute(day.walkId)?.id || null,
            nextStopIndex: Number.isInteger(day.nextStopIndex) && day.nextStopIndex >= 0
                ? Math.min(day.nextStopIndex, stops.length + Number(meal?.type === "eat")) : 0
        };
    });
    const stayOptions = [...new Set(saved.stays || [])].map(lookup).filter(place => {
        if (place?.type === 'stay') return true;
        omitted = true;
        return false;
    }).slice(0, 3);
    return {
        plans,
        stayOptions,
        // Version 1 counted sightseeing separately from meals. Keep its stops intact
        // without presenting its old pace as a count of all stops.
        requestedStops: saved.v === 2 && Number.isInteger(saved.requestedStops) && saved.requestedStops >= 1 && saved.requestedStops <= 8
            ? saved.requestedStops : null,
        customDays: saved.customDays === true,
        summaryBase: "Shared trip outline. Edit any stop, then copy a new link." +
            (omitted ? " Some stops were missing, duplicated or outside the day’s borough and were left out. Review each day." : "")
    };
}
document.getElementById('planner-share').addEventListener('click',async()=>{
    const button=document.getElementById('planner-share');
    await BTMSaved.copyLink(sharedPlanUrl(), button);
});
const incomingParams=new URLSearchParams(location.search);
function showInputError(message) {
    const error = document.getElementById('planner-input-error');
    error.textContent = message;
    error.hidden = false;
    plannerResults.hidden = true;
    plannerSettings.open = true;
    error.focus();
}
if (incomingParams.has('saved')) {
    const preview = document.getElementById('saved-plan-preview');
    const description = document.getElementById('saved-plan-description');
    const confirm = document.getElementById('saved-plan-confirm');
    const story = incomingParams.get('story');
    if (incomingParams.get('from') === 'landmark' && ['manhattan','brooklyn','queens','bronx','staten'].includes(story)) {
        const back = preview.querySelector('a');
        back.href = `beyond-the-landmark.html#story-${story}`;
        back.textContent = 'Back to the landmark story';
    }
    const ids = [...new Set((incomingParams.get('saved') || '').split(',').filter(Boolean))];
    const places = ids.map(id => plannerPlaces.find(p => p.id === id && p.status !== 'closed'));
    const valid = places.length > 0 && places.length <= 4 && places.every(p => p && ['visit','eat'].includes(p.type) && p.borough === places[0]?.borough) && places.filter(p => p?.type === 'eat').length <= 1;
    preview.hidden = false; confirm.hidden = !valid;
    description.textContent = valid ? `${places.map(p => p.name).join(' · ')}. This creates one day in ${places[0].borough}; the order and directions need checking.` : 'These selections cannot fit one day. Choose up to four places in one borough, with at most one meal.';
    confirm.addEventListener('click', () => {
        if (!valid) return;
        currentTrip = {plans:[{borough:places[0].borough, stops:places.filter(p => p.type === 'visit'), meal:places.find(p => p.type === 'eat') || null, date:null, event:null, custom:true, nextStopIndex:0}], stayOptions:[], requestedStops:4, summaryBase:'Your selected places. Check the order and directions before leaving.'};
        preview.hidden = true; plannerSettings.open = false;
        document.getElementById('planner-summary').textContent = currentTrip.summaryBase;
        renderCurrentTrip(); plannerResults.focus();
    });
}
const incomingWalk=getWalkRoute(incomingParams.get('walk'));
if (incomingWalk) {
    plannerSettings.open=false;
    const entries=incomingWalk.steps.map(step=>plannerPlaces.find(p=>p.id===step.id)).filter(Boolean);
    const stops=incomingWalk.collection ? entries : entries.filter(p=>p.type==='visit');
    currentTrip={plans:[{borough:incomingWalk.borough,stops,meal:incomingWalk.collection ? null : entries.find(p=>p.type==='eat')||null,date:null,event:null,expanded:false,walkId:incomingWalk.id,nextStopIndex:0}],stayOptions:[],requestedStops:null};
    document.getElementById('planner-summary').textContent=`${incomingWalk.title}. ${incomingWalk.routeLabel}.`;
    renderCurrentTrip();plannerResults.focus();plannerResults.scrollIntoView({block:'start'});
} else if (incomingParams.has('place')) {
    plannerSettings.open=false;
    const place=plannerPlaces.find(p=>p.id===incomingParams.get('place')&&p.status!=='closed');
    if(place && ['visit','eat'].includes(place.type)){currentTrip={plans:[{borough:place.borough,stops:place.type==='visit'?[place]:[],meal:place.type==='eat'?place:null,date:null,event:null,expanded:false}],stayOptions:[],requestedStops:null};document.getElementById('planner-summary').textContent='Start with this place. Add or replace stops using the controls below.';renderCurrentTrip();}
    else showInputError(place ? 'This type of place cannot be added as a day stop. Use the trip settings below to start a new plan.' : 'That place was not found. Use the trip settings below to start a new plan.');
} else if (incomingParams.has('walk')) {
    showInputError('That outing was not found. Use the trip settings below to start a new plan.');
} else if (incomingParams.has('plan')) {
    plannerSettings.open=false;
    try {
        const rawPlan=incomingParams.get('plan');
        if (!rawPlan || rawPlan.length > 65536) throw Error("Plan too large");
        const saved=JSON.parse(rawPlan);
        currentTrip = readSharedTrip(saved);
        document.getElementById('planner-summary').textContent=currentTrip.summaryBase;
        renderCurrentTrip();
    } catch {showInputError('This shared plan could not be opened. Use the trip settings below to start a new plan.');}
}
