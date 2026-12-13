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

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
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
        makeElement("h3", "", plan.borough),
        makeElement("p", "", plan.date ? tripEventDateLabel.format(plan.date) :
            "A loose route through " + plan.borough + ". Leave time for the in-between.")
    );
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
    const stopList = makeElement("ol", "planner-stops");
    plan.stops.forEach((place, stopIndex) => {
        stopList.append(createStop(place, stopIndex, stopCount, Boolean(plan.event)));
    });
    body.append(stopList);
    body.append(createMealCard(meal));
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

function buildTrip(formData, tripEvent = null) {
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

    return {plans, stayOptions, interests, days, pace, requestedStops: stopCount, preferredBorough};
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
    const trip = buildTrip(data, selectedTripEvent);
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
    document.getElementById("planner-summary").textContent =
        trip.days + (trip.days === 1 ? " day" : " days") + " at " + paceSummary + ". " + interestSummary + eventSummary + areaNote + capacityNote;
    plannerResults.hidden = false;
    plannerResults.focus();
    plannerResults.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
    });
});

document.getElementById("planner-print").addEventListener("click", () => window.print());
