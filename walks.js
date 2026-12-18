window.NYC_WALKS = [
    {
        id: "staten-island",
        routeType: "ferry-bus",
        routeLabel: "Ferry, bus & walking outing",
        startPoint: {lat: 40.7019, lng: -74.0122, label: "Whitehall Terminal"},
        title: "Harbor to gardens",
        borough: "Staten Island",
        timing: {minMinutes: 240, maxMinutes: 330, cardTravel: "Return to Whitehall included"},
        returnTravel: "included to Whitehall Terminal",
        start: "Whitehall Terminal, 1 Whitehall Street at South Street, Manhattan",
        summary: "Cross the harbor, explore Snug Harbor’s historic grounds, then finish with a Staten Island pizza stop.",
        timeBudget: [
            {label: "Whitehall to St. George ferry, boarding and wait", time: "35–45 min"},
            {label: "St. George to Snug Harbor on the S40, including wait", time: "20–30 min"},
            {label: "Snug Harbor grounds and gardens", time: "60–90 min"},
            {label: "Snug Harbor to Port Richmond", time: "20–30 min"},
            {label: "Meal stop", time: "45–60 min"},
            {label: "Return to Whitehall by bus and ferry", time: "60–75 min"}
        ],
        durationScope: "Includes ferry and bus waits, stops, meal, and return to Whitehall; segment times are planning ranges and waits vary.",
        steps: [
            {
                id: "staten-island-ferry",
                tip: "Ride the free ferry to St. George. Check current service and allow time for boarding.",
                leg: {from: "Whitehall Terminal", mode: "Ferry", time: "Check current schedule", instruction: "Board the Staten Island Ferry at Whitehall and get off at St. George.", travelMode: "transit"}
            },
            {
                id: "snug-harbor",
                tip: "From St. George, board the S40 at Ramp D. Get off at Sailors’ Snug Harbor Gate for the North Gate.",
                leg: {from: "St. George Ferry Terminal", mode: "S40 bus", time: "About 10 minutes on the bus, plus waiting", instruction: "Follow the signs to Ramp D and take the S40 to Sailors’ Snug Harbor Gate.", travelMode: "transit"}
            },
            {
                id: "deninos-staten-island",
                tip: "Finish in Port Richmond. Check the restaurant’s current hours before setting out.",
                leg: {from: "Snug Harbor", mode: "Bus or taxi", time: "Allow about 20–30 minutes", instruction: "Check current local bus service from the Snug Harbor gate to Port Richmond; a taxi is a direct alternative.", travelMode: "transit"}
            }
        ],
        returnPlan: "Return from Port Richmond toward St. George by local bus, then take the ferry back to Whitehall. Check live bus and ferry service before leaving the restaurant.",
        timingFact: "NYC DOT provides current ferry information, and Snug Harbor lists the S40 ride from St. George at about 10 minutes. Ferry, bus, waiting, and full-outing times are planning estimates; check live service before traveling.",
        fallback: "If a Snug Harbor gallery is closed, explore the open campus gardens. If the food stop is closed, return toward St. George and choose a currently open restaurant there.",
        transit: "The ferry is free; the S40 bus has a separate fare. Check the return bus and ferry schedules. This is a ferry-and-bus outing, not a continuous walking route.",
        access: "Ferry boarding is accessible; confirm the bus and individual Snug Harbor buildings or gardens before traveling.",
        sources: [
            ["NYC DOT ferry information", "https://www.nyc.gov/html/dot/html/ferrybus/sif-traveler-info.shtml"],
            ["Snug Harbor directions and gates", "https://snug-harbor.org/visit/directions-parking/"]
        ]
    },
    {
        id: "queens",
        routeType: "walking",
        routeLabel: "Walking route",
        startPoint: {lat: 40.7505, lng: -73.845, label: "Mets–Willets Point station"},
        title: "World’s Fair to Flushing food",
        borough: "Queens",
        timing: {minMinutes: 240, maxMinutes: 330, cardTravel: "7 train to and from outing extra"},
        returnTravel: "extra; transit to/from the route is not included",
        start: "Mets–Willets Point station on the 7 train",
        summary: "See the Unisphere and the city in miniature, then continue toward Flushing for soup dumplings.",
        timeBudget: [
            {label: "Unisphere and park", time: "20–30 min"},
            {label: "Queens Museum and Panorama", time: "60–90 min"},
            {label: "Queens Botanical Garden", time: "45–60 min"},
            {label: "Walking between the stops", time: "60–90 min"},
            {label: "Meal in downtown Flushing", time: "45–60 min"}
        ],
        durationScope: "Includes the walk through the park and a meal; 7 train travel to and from the outing is extra.",
        steps: [
            {id: "flushing-meadows", tip: "Enter from the Mets–Willets Point boardwalk and find the Unisphere.", leg: {from: "Mets–Willets Point station", mode: "Walk", time: "About 10–15 minutes", instruction: "Follow park signs from the station toward the Unisphere."}},
            {id: "queens-museum", tip: "See the Panorama of the City of New York; check museum hours first.", leg: {from: "The Unisphere", mode: "Walk", time: "About 5–10 minutes", instruction: "Follow the signed paths west to the Queens Museum entrance."}},
            {id: "queens-botanical-garden", tip: "Continue east through the park toward the garden; admission varies by season.", leg: {from: "Queens Museum", mode: "Walk", time: "About 25–35 minutes", instruction: "Continue east through Flushing Meadows Corona Park; check the garden entrance and admission before you go."}},
            {id: "nan-xiang-flushing", tip: "Walk into downtown Flushing for a meal; confirm the current branch and menu.", leg: {from: "Queens Botanical Garden", mode: "Walk or transit", time: "Allow about 20–30 minutes", instruction: "Check the current route into downtown Flushing and confirm the restaurant branch before setting out.", travelMode: "transit"}}
        ],
        returnPlan: "Downtown Flushing has 7 train and Long Island Rail Road connections; check current service for your return.",
        timingFact: "Queens Museum advises allowing about 15 minutes to walk from Mets–Willets Point station. Leg and full outing times are planning estimates.",
        fallback: "If the museum is closed, keep the Unisphere and park walk, then continue to the garden or directly to Flushing for food.",
        transit: "Take the 7 train to Mets–Willets Point. This route crosses a large park; the full route is a longer walk.",
        access: "Park paths vary in surface and distance. Check museum and garden access pages for your needs.",
        sources: [
            ["Queens Museum visit and transit", "https://queensmuseum.org/visit/"],
            ["Queens Botanical Garden visit", "https://queensbotanical.org/visit/"]
        ]
    },
    {
        id: "bronx",
        routeType: "walking",
        routeLabel: "Walking route",
        startPoint: {lat: 40.8683, lng: -73.882, label: "Botanical Garden Station"},
        title: "Garden and Arthur Avenue",
        borough: "The Bronx",
        timing: {minMinutes: 240, maxMinutes: 330, cardTravel: "Inbound Metro-North included; return extra"},
        returnTravel: "extra; the inbound Metro-North trip from Grand Central is included",
        start: "Botanical Garden Station, Metro-North",
        summary: "Visit the garden, then head to Belmont’s market and food shops.",
        timeBudget: [
            {label: "Metro-North and walk to the garden entrance", time: "30–40 min"},
            {label: "New York Botanical Garden", time: "90–150 min"},
            {label: "Walk toward Belmont", time: "25–35 min"},
            {label: "Arthur Avenue market and nearby shops", time: "30–45 min"},
            {label: "Meal stop", time: "45–60 min"}
        ],
        durationScope: "Includes the inbound Metro-North trip from Grand Central, garden, meal, and walks between stops; return travel is extra.",
        steps: [
            {id: "new-york-botanical-garden", tip: "Start at the main visitor entrance and check admission and timed programs.", leg: {from: "Botanical Garden Station", mode: "Walk", time: "About 10–15 minutes", instruction: "Follow the garden’s current station-to-entrance directions."}},
            {id: "arthur-avenue-market", tip: "Browse the indoor market in Belmont; confirm vendor hours.", leg: {from: "New York Botanical Garden", mode: "Walk", time: "About 25–35 minutes", instruction: "Walk west toward Belmont using the garden’s recommended exit; a local bus can shorten this leg.", travelMode: "transit"}},
            {id: "arthur-avenue-eats", tip: "Choose a bakery or trattoria around Arthur Avenue rather than assuming one fixed menu.", leg: {from: "Arthur Avenue Retail Market", mode: "Walk", time: "About 5–10 minutes", instruction: "Explore the nearby Arthur Avenue food shops on foot."}}
        ],
        returnPlan: "Use the current MTA or Metro-North directions from Belmont or Botanical Garden Station for your return.",
        timingFact: "NYBG lists roughly 20 minutes by Metro-North from Grand Central to Botanical Garden Station. Leg and full outing times are planning estimates.",
        fallback: "If the Garden is closed, begin in Belmont with the market and food shops; check individual vendor hours.",
        transit: "Use NYBG’s current transit directions. The garden-to-Belmont leg is walkable but has street crossings; a local bus or rideshare can shorten it.",
        access: "NYBG is extensive; review its accessibility map. Market and individual restaurants have separate access conditions.",
        sources: [
            ["NYBG plan your visit", "https://www.nybg.org/visit/"],
            ["Arthur Avenue directory", "https://arthuravenuebronx.com/"]
        ]
    },
    {
        id: "brooklyn",
        routeType: "walking",
        routeLabel: "Walking route",
        startPoint: {lat: 40.7133, lng: -74.0046, label: "Manhattan bridge entrance"},
        title: "Bridge to the waterfront",
        borough: "Brooklyn",
        timing: {minMinutes: 120, maxMinutes: 180, qualifier: "on foot, without a museum or meal stop", cardTravel: "Subway to and from outing extra"},
        returnTravel: "extra; subway travel to/from the route is not included",
        start: "Manhattan bridge entrance at Centre Street and Park Row, by City Hall Park",
        summary: "Cross the bridge from Manhattan, then explore DUMBO and the Brooklyn waterfront.",
        timeBudget: [
            {label: "Approach and cross the Brooklyn Bridge", time: "35–45 min"},
            {label: "Brooklyn Bridge Park piers and paths", time: "45–75 min"},
            {label: "DUMBO streets and viewpoints", time: "30–45 min"}
        ],
        durationScope: "Includes walking from the Manhattan bridge entrance, park, and DUMBO; subway travel to and from the route is extra.",
        steps: [
            {id: "brooklyn-bridge", tip: "Cross from Manhattan to Brooklyn on the pedestrian promenade; use the signed Centre Street entrance.", leg: {from: "City Hall Park", mode: "Walk", time: "About 30–40 minutes", instruction: "Follow signs to the Centre Street entrance, then cross the bridge on its pedestrian promenade."}},
            {id: "brooklyn-bridge-park", tip: "Explore the waterfront paths and piers; choose a manageable section.", leg: {from: "Brooklyn Bridge", mode: "Walk", time: "About 10–15 minutes", instruction: "Walk downhill into DUMBO and follow signs to the waterfront park."}},
            {id: "dumbo-waterfront", tip: "Finish around the cobbled streets and Manhattan Bridge view.", leg: {from: "Brooklyn Bridge Park", mode: "Walk", time: "About 5–10 minutes", instruction: "Follow the waterfront paths toward the DUMBO streets and Manhattan Bridge view."}}
        ],
        returnPlan: "Finish near the F train at York Street or A/C at High Street; check MTA service for your return.",
        timingFact: "The full outing time is an estimate and depends on bridge crowding and how many park piers you explore.",
        fallback: "If the bridge path is unavailable, take transit to Downtown Brooklyn and start with the DUMBO waterfront and park.",
        transit: "Take the subway to Brooklyn Bridge–City Hall for the Manhattan entrance. Finish near the F train at York Street or A/C at High Street.",
        access: "The bridge pedestrian path and waterfront have grades and busy shared areas. Check the park access guide.",
        sources: [
            ["NYC DOT Brooklyn Bridge", "https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml"],
            ["Brooklyn Bridge Park visit", "https://www.brooklynbridgepark.org/visit/"]
        ]
    },
    {
        id: "manhattan",
        routeType: "walking",
        routeLabel: "Walking route",
        startPoint: {lat: 40.7033, lng: -74.017, label: "The Battery"},
        title: "Lower Manhattan stories",
        borough: "Manhattan",
        timing: {minMinutes: 180, maxMinutes: 270, cardTravel: "Subway to and from outing extra"},
        returnTravel: "extra; subway travel to/from the route is not included",
        start: "The Battery, near Battery Place and State Street",
        summary: "Follow the city’s shoreline and civic beginnings toward immigrant stories on the Lower East Side.",
        timeBudget: [
            {label: "The Battery and harbor views", time: "15–25 min"},
            {label: "Federal Hall visit", time: "30–45 min"},
            {label: "Walk toward the Lower East Side", time: "20–25 min"},
            {label: "Tenement Museum guided tour", time: "60–90 min"},
            {label: "Katz’s meal and likely queue", time: "45–75 min"}
        ],
        durationScope: "Includes Battery, Federal Hall, walking, museum tour, and meal; subway travel to and from the route is extra.",
        steps: [
            {id: "the-battery", tip: "Begin with the harbor view; this is also close to the Staten Island Ferry terminal.", leg: {from: "Battery Place and State Street", mode: "Walk", time: "About 5 minutes", instruction: "Enter The Battery from Battery Place or State Street."}},
            {id: "federal-hall", tip: "Head northeast to Wall Street and check the National Park Service opening schedule.", leg: {from: "The Battery", mode: "Walk", time: "About 15–20 minutes", instruction: "Walk north through the Financial District to Federal Hall on Wall Street."}},
            {id: "tenement-museum", tip: "Continue to the Lower East Side. Guided building tours require a booking.", leg: {from: "Federal Hall", mode: "Walk", time: "About 20–25 minutes", instruction: "Walk northeast toward the Lower East Side; subway service can shorten the trip."}},
            {id: "katzs-delicatessen", tip: "Finish with a deli stop; expect a queue at peak times.", leg: {from: "Tenement Museum", mode: "Walk", time: "About 5–10 minutes", instruction: "Walk north to Katz’s; check opening hours and queue conditions."}}
        ],
        returnPlan: "Use the nearby Delancey St–Essex St subway stations or walk to a route that suits your destination.",
        timingFact: "The National Park Service lists free weekday visitor access and self-guided exploration at Federal Hall. Leg and full-outing times are planning estimates.",
        fallback: "If Federal Hall is closed, see the exterior, then continue toward the Lower East Side. Book a Tenement Museum tour before relying on that interior stop.",
        transit: "This is a longer downtown walk. Subway options can shorten the stretch between Wall Street and the Lower East Side.",
        access: "Tenement Museum tours differ in stairs and accessibility; select a suitable tour before booking.",
        sources: [
            ["Federal Hall visitor information", "https://www.nps.gov/feha/planyourvisit/"],
            ["Tenement Museum visit", "https://www.tenement.org/visit/"]
        ]
    }
];

// All cards, route details and time filters use these same planning ranges.
function outingHours(minutes) {
    return String(minutes / 60).replace(".5", "½");
}

window.NYC_WALKS.forEach(walk => {
    const {minMinutes, maxMinutes, qualifier} = walk.timing;
    walk.duration = `about ${outingHours(minMinutes)}–${outingHours(maxMinutes)} hours${qualifier ? " " + qualifier : ""}`;
});
