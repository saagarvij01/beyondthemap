// Shared rules for the collection and the outing matcher.
(function () {
    const interestGroups = {
        "art-culture": ["art", "culture"], history: ["history"], outdoors: ["outdoors"],
        food: ["food"], shopping: ["shopping"], views: ["views"], family: ["family"],
        architecture: ["architecture"], indoors: ["indoors"]
    };
    function modes(walk) {
        const result = new Set();
        if (walk.steps.some(step => step.leg.mode === "Trail")) result.add("trail");
        if (walk.routeType === "ferry-bus") result.add("ferry");
        if (walk.routeType === "mixed" || walk.routeType === "ferry-bus" ||
            walk.steps.some(step => step.leg.travelMode === "transit") ||
            /inbound .*included/i.test(walk.timing.cardTravel || "")) result.add("transit");
        if (walk.routeType === "walking" && !result.has("transit") && !result.has("trail")) result.add("walk");
        return result;
    }
    function matches(walk, filters = {}) {
        const tags = new Set(walk.interests || []);
        // Indoor is a route-level claim; an indoor stop alone does not make a route mostly indoors.
        for (const step of walk.steps) {
            const place = window.NYC_PLACES.find(p => p.id === step.id);
            for (const tag of place?.interests || []) if (tag !== "indoors") tags.add(tag);
        }
        if (filters.borough && walk.borough !== filters.borough) return false;
        if (filters.minutes && walk.timing.maxMinutes > Number(filters.minutes)) return false;
        if (filters.cost && walk.costBand !== filters.cost) return false;
        if (filters.mode && !modes(walk).has(filters.mode)) return false;
        const interests = (filters.interests || []).flatMap(tag => interestGroups[tag] || [tag]);
        return !interests.length || interests.some(tag => tags.has(tag));
    }
    window.NYC_OUTING_QUERY = {matches, modes};
})();
