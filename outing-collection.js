// The collection uses the same stop, timing, map and planner model as the signature outings.
// Times are planning estimates, including the listed visits and legs; travel to/from the start is extra.
const collectionRoutes = [
  {
    id:"museum-mile", title:"A garden walk on Museum Mile", borough:"Manhattan",
    coverId:"metropolitan-museum", interests:["art","outdoors","architecture","indoors"], costBand:"paid-possible",
    weatherNote:"The museums are indoors; the Obelisk and walks between them are outdoors.",
    summary:"Pair a Central Park stroll with two very different art museums on Fifth Avenue.",
    start:"The Obelisk, Central Park, west of the Met",
    finish:"Guggenheim Museum, Fifth Avenue", costNote:"Park paths are public; museum admission and special exhibitions may cost extra. Check both museums’ current terms.",
    access:"Museum entrances and park paths differ. Check each museum’s access guide and the park route before leaving.",
    returnPlan:"Finish on Fifth Avenue. Check current MTA bus or subway directions to your next destination; the return trip is extra.",
    sources:[["Central Park Obelisk","https://www.centralparknyc.org/locations/obelisk"],["Met visitor guide","https://www.metmuseum.org/plan-your-visit"],["Guggenheim visitor guide","https://www.guggenheim.org/plan-your-visit"]],
    stops:[
      ["central-park-obelisk",20,35,0,0,"Walk","Begin on the park side of Fifth Avenue near the Met.","Enter the park near the Met and follow the paths to the Obelisk. Return toward the museum entrance."],
      ["metropolitan-museum",60,90,5,10,"Walk","Choose one gallery area rather than trying to cover the whole museum.","Return to Fifth Avenue and walk to the Met entrance at East 82nd Street."],
      ["guggenheim-museum",45,75,15,20,"Walk","Finish at the spiral building; check exhibition access before booking.","Walk north on Fifth Avenue to East 89th Street."]
    ]
  },
  {
    id:"village-square", title:"Village square and bakery counters", borough:"Manhattan",
    coverId:"washington-square-park", interests:["food","outdoors","history"], costBand:"paid-possible",
    summary:"Start at the Washington Square arch and follow the Village streets to two classic food counters.",
    start:"Washington Square Park, at the arch", finish:"Magnolia Bakery on Bleecker Street",
    costNote:"The park is public. Pizza and bakery purchases are separate; check menus and hours.",
    access:"Street crossings and crowded counters may affect the route. Check each business for seating and access.",
    returnPlan:"Finish on Bleecker Street; check current MTA directions from the West Fourth Street area. Return travel is extra.",
    sources:[["NYC Parks: Washington Square","https://www.nycgovparks.org/parks/washington-square-park"],["Joe’s Pizza locations","https://www.joespizzanyc.com/locations/"],["Magnolia Bleecker Street","https://www.magnoliabakery.com/blogs/stores/bleecker-street"]],
    stops:[
      ["washington-square-park",15,25,0,0,"Walk","Start by the arch and spend a little time in the square.","Enter at Fifth Avenue and Washington Square North."],
      ["joes-pizza",20,35,10,15,"Walk","Visit the Carmine Street branch; lines can change the timing.","Walk west toward Sixth Avenue, then follow Carmine Street to the shop."],
      ["magnolia-bakery-bleecker",15,25,10,15,"Walk","Finish at the Bleecker Street bakery; check current hours.","Continue west through the Village toward Bleecker and West 11th Street."]
    ]
  },
  {
    id:"chelsea-art", title:"Chelsea piers and gallery views", borough:"Manhattan",
    coverId:"little-island", interests:["art","outdoors","views","architecture"], costBand:"paid-possible",
    summary:"Move from Little Island’s planted paths through Chelsea Market to the High Line and the Whitney.",
    start:"Little Island entrance at West 13th Street and the Hudson River", finish:"Whitney Museum, Gansevoort Street",
    costNote:"Outdoor paths are public; food and Whitney admission are separate. Check park hours and museum tickets.",
    access:"Check Little Island, High Line elevator status and Whitney access information for the entrances you plan to use.",
    returnPlan:"Finish at the Whitney. Check current MTA directions from the Meatpacking District; return travel is extra.",
    sources:[["Little Island visitor information","https://littleisland.org/getting-here/"],["Chelsea Market visit","https://www.chelseamarket.com/visit"],["High Line visit","https://www.thehighline.org/"],["Whitney visit","https://whitney.org/visit"]],
    stops:[
      ["little-island",20,35,0,0,"Walk","Begin on the planted pier; check current park access.","Enter from the Hudson River Park side near West 13th Street."],
      ["chelsea-market",20,35,10,15,"Walk","Browse the market or buy food if you wish.","Walk east toward Ninth Avenue and enter Chelsea Market."],
      ["high-line",20,35,5,10,"Walk","Use the southern section of the High Line, heading toward Gansevoort Street.","Enter at West 14th or 15th Street and follow the elevated path south."],
      ["whitney-museum",60,90,5,10,"Walk","Finish at the Whitney; book or check admission before relying on a gallery visit.","Leave the High Line at Gansevoort Street and follow the signs to the museum."]
    ]
  },
  {
    id:"williamsburg-waterfront", title:"Williamsburg from Bedford to the river", borough:"Brooklyn",
    coverId:"domino-park", interests:["food","outdoors","views","architecture"], costBand:"paid-possible",
    summary:"Walk from Bedford Avenue to Domino Park’s waterfront, then finish at a neighborhood steakhouse.",
    start:"Bedford Avenue at North 7th Street", finish:"Peter Luger Steak House, 178 Broadway",
    costNote:"Domino Park is public. The restaurant is a separate, potentially substantial expense; check reservations and menu.",
    access:"Expect street crossings and busy waterfront paths. Ask the restaurant about seating and access.",
    returnPlan:"Finish on Broadway near the Williamsburg Bridge. Check current MTA directions from the area; return travel is extra.",
    sources:[["NYC Planning: Williamsburg","https://www.nyc.gov/assets/planning/download/pdf/plans/greenpoint-williamsburg/greenpointwill.pdf"],["Domino Park visit","https://www.dominopark.com/plan-your-visit"],["Peter Luger Brooklyn","https://www.peterluger.com/"]],
    stops:[
      ["williamsburg-bedford",20,30,0,0,"Walk","Begin around Bedford Avenue and North 7th Street; browse the street frontage.","Meet at Bedford Avenue and North 7th Street."],
      ["domino-park",30,45,15,20,"Walk","Explore the waterfront and former factory structures.","Walk toward the river and enter Domino Park from River Street."],
      ["peter-luger-steak-house",45,75,10,15,"Walk","Finish at the Broadway restaurant; arrange seating in advance if needed.","Walk south from the park toward Broadway, then east to the restaurant."]
    ]
  },
  {
    id:"prospect-culture", title:"Gardens and art at the park’s edge", borough:"Brooklyn",
    coverId:"brooklyn-botanic-garden", interests:["outdoors","art","family","history"], costBand:"paid-possible",
    summary:"Combine Prospect Park with the Botanic Garden and Brooklyn Museum along the Eastern Parkway edge.",
    start:"Prospect Park at Grand Army Plaza", finish:"Brooklyn Museum, Eastern Parkway",
    costNote:"The park is public. Garden and museum admission or special programs may require tickets; check current terms.",
    access:"Check garden and museum entrances and access guides. Park paths vary in surface and grade.",
    returnPlan:"Finish at the museum near the Eastern Parkway–Brooklyn Museum station. Check current MTA service; the return trip is extra.",
    sources:[["Prospect Park visit","https://www.prospectpark.org/"],["Brooklyn Botanic Garden visit","https://www.bbg.org/visit/visit"],["Brooklyn Museum visit","https://www.brooklynmuseum.org/visit"]],
    stops:[
      ["soldiers-sailors-arch",20,35,0,0,"Walk","Start at Grand Army Plaza and choose a short park path.","Meet by the arch at Grand Army Plaza; walk a short path at the park entrance."],
      ["brooklyn-botanic-garden",45,75,10,15,"Walk","Visit a manageable part of the garden; check the entrance and seasonal displays.","Follow Flatbush Avenue toward the garden’s current entrance."],
      ["brooklyn-museum",45,75,10,15,"Walk","Finish with a selected gallery rather than the entire museum.","Walk toward Eastern Parkway and the museum entrance."]
    ]
  },
  {
    id:"coney-seaside", title:"Coney Island boardwalk and sea life", borough:"Brooklyn",
    coverId:"coney-island-boardwalk", interests:["family","outdoors","views"], costBand:"paid-possible",
    summary:"Follow the boardwalk to the aquarium and finish near Luna Park’s amusement rides.",
    start:"Riegelmann Boardwalk near West 10th Street", finish:"Luna Park, Surf Avenue",
    costNote:"The boardwalk is public. Aquarium admission and amusement rides are separate; Luna Park operates seasonally.",
    access:"Check aquarium and Luna Park access information. Boardwalk conditions and ride requirements vary.",
    returnPlan:"Finish near the Coney Island–Stillwell Avenue area. Check current MTA service for the return; travel is extra.",
    sources:[["NYC Parks: Coney Island","https://www.nycgovparks.org/parks/coney-island-beach-and-boardwalk"],["New York Aquarium directions","https://nyaquarium.com/plan-your-visit/getting-here"],["Luna Park visitor information","https://lunaparknyc.com/"]],
    stops:[
      ["coney-island-boardwalk",15,30,0,0,"Walk","Begin on the boardwalk; weather can change conditions.","Reach the boardwalk near West 10th Street."],
      ["new-york-aquarium",60,90,10,15,"Walk","Check aquarium admission and current exhibits.","Walk east along the boardwalk toward the aquarium entrance."],
      ["luna-park",20,40,15,20,"Walk","Finish by the amusement area; rides depend on operating dates and tickets.","Return west along the boardwalk toward Luna Park and Surf Avenue."]
    ]
  },
  {
    id:"flushing-culture-food", title:"Flushing’s hall and food courts", borough:"Queens",
    coverId:"flushing-town-hall", interests:["food","history","art","shopping","indoors"], costBand:"paid-possible",
    weatherNote:"The food stops are indoors. The street walks are outdoors; check Town Hall’s program calendar.",
    summary:"Begin at Flushing Town Hall, then explore the food court and soup dumpling counters downtown.",
    start:"Flushing Town Hall, 137-35 Northern Boulevard", finish:"Nan Xiang Xiao Long Bao, Prince Street",
    costNote:"Town Hall programs may require tickets. Food purchases are separate; check current menus and waits.",
    access:"Check Town Hall’s access information and individual food venues for entrances and seating.",
    returnPlan:"Finish in downtown Flushing near the Main Street transit area. Check current MTA directions; return travel is extra.",
    sources:[["Flushing Town Hall visitor information","https://www.flushingtownhall.org/visitorinfo"],["New World Mall food court","https://www.newworldmallnyc.com/food-court"],["Nan Xiang locations","https://nanxiangxiaolongbao.com/locations/"]],
    stops:[
      ["flushing-town-hall",15,30,0,0,"Walk","See the building or check the calendar for a program.","Start at the Northern Boulevard entrance."],
      ["new-world-mall",20,35,15,20,"Walk","Explore the food court; vendors set their own menus.","Walk south toward Roosevelt Avenue and enter New World Mall."],
      ["nan-xiang-flushing",35,55,5,10,"Walk","Finish at the Prince Street branch; check current seating and the menu.","Walk toward Prince Street and confirm the branch address before visiting."]
    ]
  },
  {
    id:"lic-art-waterfront", title:"Long Island City art to the water", borough:"Queens",
    coverId:"moma-ps1", interests:["art","outdoors","views","architecture"], costBand:"paid-possible",
    summary:"See contemporary art at MoMA PS1, walk Vernon Boulevard and finish on the East River.",
    start:"MoMA PS1, 22-25 Jackson Avenue", finish:"Gantry Plaza State Park waterfront",
    costNote:"Check MoMA PS1 admission and exhibition dates. The boulevard and waterfront park are public; shopping is optional.",
    access:"Check PS1’s access guide and the park’s current paths and entrances.",
    returnPlan:"Finish at Gantry Plaza State Park. Check current MTA directions from the waterfront; the return trip is extra.",
    sources:[["MoMA PS1 visitor information","https://www.moma.org/visit/?location=ps1"],["Gantry Plaza State Park","https://parks.ny.gov/visit/state-parks/gantry-plaza-state-park"]],
    stops:[
      ["moma-ps1",50,80,0,0,"Walk","Start with the current exhibitions in the former school.","Enter from Jackson Avenue."],
      ["shop-vernon-boulevard",15,25,20,25,"Walk","Explore the storefronts along Vernon Boulevard around 50th Avenue.","Walk west toward Vernon Boulevard and 50th Avenue."],
      ["gantry-plaza-state-park",25,40,5,10,"Walk","Finish by the river and gantries.","Continue west along 50th Avenue to the park."]
    ]
  },
  {
    id:"astoria-culture", title:"Astoria screen stories and a Greek table", borough:"Queens",
    coverId:"museum-moving-image", interests:["art","food","outdoors","family"], costBand:"paid-possible",
    summary:"Visit the moving-image museum, pause for a Greek meal and finish at the East River in Astoria Park.",
    start:"Museum of the Moving Image, 36-01 35th Avenue", finish:"Astoria Park, near the Hell Gate Bridge",
    costNote:"Museum admission and a restaurant meal are separate. Check screening tickets, menu and seating.",
    access:"The park leg is a longer street walk. Check museum access and use current transit directions if you prefer a shorter walk.",
    returnPlan:"Finish at Astoria Park; check current MTA directions from the park to your next destination. Return travel is extra.",
    sources:[["Museum of the Moving Image visit","https://movingimage.org/visit/"],["Ovelia contact and location","https://www.ovelianyc.com/contact"],["NYC Parks: Astoria Park","https://www.nycgovparks.org/parks/astoria-park"]],
    stops:[
      ["museum-moving-image",50,80,0,0,"Walk","Begin with a current exhibition; screenings can have separate tickets.","Enter the museum on 35th Avenue."],
      ["ovelias",35,55,15,20,"Walk","Pause at the 30th Avenue restaurant; check current seating.","Walk north toward 30th Avenue and west to 34th Street."],
      ["astoria-park",20,35,25,35,"Walk","Finish at the park’s riverfront with views of the bridges.","Walk northwest toward the park; use a current route for the street crossings."]
    ]
  },
  {
    id:"bronx-concourse", title:"The Concourse, courthouse and baseball", borough:"The Bronx",
    coverId:"yankee-stadium", interests:["history","art","architecture","outdoors"], costBand:"free-space",
    summary:"See the outside of Yankee Stadium, visit the Bronx Museum and finish near the courthouse at Joyce Kilmer Park.",
    start:"Yankee Stadium exterior, East 161st Street", finish:"Joyce Kilmer Park at the Grand Concourse",
    costNote:"The Bronx Museum lists free admission. Stadium tours and games are separate; this route uses the exterior and public park. Check current museum access.",
    access:"Game crowds can change street access. Check the museum’s current access information and park paths.",
    returnPlan:"Finish near the East 161st Street–Yankee Stadium area. Check current MTA service for the return; travel is extra.",
    sources:[["Yankee Stadium visitor information","https://www.mlb.com/yankees/ballpark/tours"],["Bronx Museum visit","https://bronxmuseum.org/visit/"],["NYC Parks: Joyce Kilmer Park","https://www.nycgovparks.org/parks/joyce-kilmer-park"]],
    stops:[
      ["yankee-stadium",15,25,0,0,"Walk","View the stadium from the public sidewalk; no game or tour is included.","Meet outside near East 161st Street."],
      ["bronx-museum-of-arts",45,75,10,15,"Walk","Visit the museum and check current gallery access.","Walk east toward the Grand Concourse and north to the museum."],
      ["joyce-kilmer-park",20,30,10,15,"Walk","Finish by the park and look toward the courthouse.","Walk south along the Grand Concourse toward East 161st Street."]
    ]
  },
  {
    id:"city-island-waterfront", title:"City Island bridge and seafood", borough:"The Bronx",
    coverId:"city-island-nautical-museum", interests:["food","history","views","outdoors"], costBand:"paid-possible",
    summary:"Start at the City Island bridge, stop for seafood on Bridge Street, then visit the nautical museum.",
    start:"City Island Bridge, island approach", finish:"City Island Nautical Museum, Fordham Street",
    costNote:"Transit to the island, museum admission if applicable, and the meal are separate. Check the museum’s opening days and restaurant menu.",
    access:"The walk follows street sidewalks; check current conditions and the museum’s entrance. Check MTA service for the trip to the island.",
    returnPlan:"Walk back to City Island Avenue at Fordham Street. Check current bus service toward Pelham Bay Park station; return travel is extra.",
    sources:[["NYC DOT bridges","https://www.nyc.gov/html/dot/html/infrastructure/bridges.shtml"],["City Island Nautical Museum","https://www.cityislandmuseum.org/general-4"],["City Island Lobster House","https://cilobsterhouse.com/contact/"],["MTA trip planning","https://www.mta.info/"]],
    stops:[
      ["city-island-bridge",15,25,0,0,"Walk","Start at the City Island end of the bridge for the water view.","Reach the island by current bus service or another planned route. View the bridge from the sidewalk."],
      ["city-island-lobster-house",45,75,5,10,"Walk","Stop for seafood on Bridge Street; check the menu and seating.","From the island end of the bridge, follow Bridge Street to the restaurant."],
      ["city-island-nautical-museum",30,50,20,30,"Walk","Finish at the museum. Its opening days are seasonal; check before visiting.","Walk south along City Island Avenue to Fordham Street, then east toward the museum."]
    ]
  },
  {
    id:"bronx-estates", title:"Riverdale gardens and a Bronx house", borough:"The Bronx",
    coverId:"wave-hill", interests:["history","outdoors","art","architecture"], costBand:"paid-possible",
    summary:"Visit Wave Hill’s Hudson-facing gardens, then travel to the historic house and grounds in Van Cortlandt Park.",
    start:"Wave Hill visitor entrance, West 249th Street", finish:"Van Cortlandt House Museum",
    costNote:"Wave Hill and house museum admission may apply. Local travel is separate; check current tickets and opening days.",
    access:"Check both venues’ access guides and the current transit route. The park has varied paths.",
    returnPlan:"Finish in Van Cortlandt Park. Check current MTA directions for the return; travel to and from the outing is extra.",
    sources:[["Wave Hill visit","https://www.wavehill.org/visit/"],["Van Cortlandt House Museum","https://vchm.org/visit/"],["NYC Parks: Van Cortlandt Park","https://nycgovparks.org/parks/vancortlandtpark"],["MTA trip planning","https://www.mta.info/"]],
    stops:[
      ["wave-hill",50,80,0,0,"Walk","Start with the gardens and river views; check admission.","Enter at the Wave Hill visitor entrance."],
      ["van-cortlandt-park",15,25,30,50,"Transit","Visit the park on the way to the house museum.","Use current MTA directions from Wave Hill to Van Cortlandt Park; allow for local service and walking."],
      ["van-cortlandt-house",35,55,15,25,"Walk","Finish at the house museum; check its opening days.","Follow park paths toward Van Cortlandt House Museum."]
    ]
  },
  {
    id:"st-george-waterfront", title:"St. George lighthouse and memorial views", borough:"Staten Island",
    coverId:"national-lighthouse-museum", interests:["history","views","architecture","family"], costBand:"paid-possible",
    summary:"Start at the St. George ferry terminal, visit the lighthouse museum and follow the waterfront to Postcards.",
    start:"St. George Ferry Terminal, Staten Island", finish:"Postcards memorial on the St. George Esplanade",
    costNote:"The Staten Island Ferry is free. Museum admission may apply; this outing starts on Staten Island and excludes ferry travel.",
    access:"Check the museum and ferry access information. Waterfront conditions and individual entrances can vary.",
    returnPlan:"Walk back along the waterfront toward St. George Terminal. Check NYC DOT ferry service before returning to Manhattan; the return crossing is extra.",
    sources:[["NYC DOT Staten Island Ferry","https://www.nyc.gov/html/dot/html/ferrybus/sif-traveler-info.shtml"],["National Lighthouse Museum visit","https://lighthousemuseum.org/plan-your-visit/"],["Friends of Postcards","https://www.friendsofpostcards.org/about-1"]],
    stops:[
      ["staten-island-ferry",10,15,0,0,"Walk","Begin at St. George after arriving; the crossing is not in the estimate.","Meet outside the St. George terminal."],
      ["national-lighthouse-museum",40,60,10,15,"Walk","Check the museum’s opening days and admission.","Walk east along the waterfront toward Lighthouse Point."],
      ["staten-island-memorial",15,25,15,20,"Walk","Finish at Postcards on the esplanade west of the terminal; retrace the waterfront if returning to the ferry.","Walk back toward the terminal and continue west to St. George Esplanade."]
    ]
  },
  {
    id:"richmond-village", title:"Historic Richmond Town’s village streets", borough:"Staten Island",
    coverId:"voorlezers-house", interests:["history","architecture","family"], costBand:"paid-possible",
    summary:"Explore the historic village around the courthouse and Voorlezer’s House, checking which buildings are open.",
    start:"Historic Richmond Town visitor center, 441 Clarke Avenue", finish:"Voorlezer’s House, Historic Richmond Town",
    costNote:"Check current admission and building access with Historic Richmond Town. Interior tours and programs may have separate arrangements.",
    access:"Historic paths and buildings may have steps or uneven surfaces. Ask the venue about the current accessible route.",
    returnPlan:"Finish in Historic Richmond Town. Check current MTA directions from Center Street for the return; travel is extra.",
    sources:[["Historic Richmond Town visit","https://www.historicrichmondtown.org/visit"],["Third County Courthouse","https://www.historicrichmondtown.org/third-county-court-house"],["Voorlezer’s House","https://www.historicrichmondtown.org/voorlezers-house"]],
    stops:[
      ["historic-richmond-town",15,25,0,0,"Walk","Start at the visitor center and confirm which buildings can be visited.","Begin at the visitor center on Clarke Avenue and ask about current village access."],
      ["third-county-courthouse",20,35,5,10,"Walk","Explore the courthouse exterior or visitor center if open.","Follow Center Street to the courthouse at the head of Court Place."],
      ["voorlezers-house",15,25,5,10,"Walk","Finish by the house; interior access depends on the venue’s current program.","Follow the permitted village paths toward Voorlezer’s House."]
    ]
  },
  {
    id:"greenbelt-trails", title:"Staten Island Greenbelt trail day", borough:"Staten Island",
    coverId:"greenbelt-trail-bridge", interests:["outdoors","views","family"], costBand:"free-space",
    summary:"Explore wooded Greenbelt paths from High Rock Park toward the nature center, using the official trail map.",
    start:"High Rock Park, 200 Nevada Avenue", finish:"Greenbelt Nature Center, 700 Rockland Avenue",
    costNote:"The outdoor trail is public; travel to the start is extra. Check the nature center’s current hours if you plan to enter.",
    access:"This is a wooded trail outing with uneven ground. Consult the official trail map and current closures; do not rely on street walking directions for trail access.",
    returnPlan:"Finish at the Greenbelt Nature Center. Arrange your return using current MTA directions; travel is extra. Check the trail map before setting out.",
    sources:[["High Rock Park visitor information","https://sigreenbelt.org/landmarks/high-rock-park/"],["Greenbelt trail map","https://www.nycgovparks.org/sub_your_park/vt_the_greenbelt/images/trailmap_brochure.pdf"],["Greenbelt Conservancy","https://sigreenbelt.org/"],["MTA trip planning","https://www.mta.info/"]],
    stops:[
      ["high-rock-park",20,35,0,0,"Trail","Start at High Rock Park and review the official trail map.","Enter at Nevada Avenue; check current trail conditions before walking."],
      ["greenbelt-trail-bridge",15,25,25,45,"Trail","Use the official trail map to identify the marked path; the bridge is a trail viewpoint, not a street stop.","Follow a current marked Greenbelt trail only where open. Consult the official map rather than a street shortcut."],
      ["greenbelt-nature-center",20,35,35,60,"Trail","Finish at the nature center; check opening information for indoor exhibits.","Use the official trail map to plan the remaining walk toward the nature center. Turn back if the marked route is closed."]
    ]
  }
];

function collectionMinutes(n) {
  const h = Math.floor(n / 60), m = n % 60;
  return h ? h + "h" + (m ? " " + m + "m" : "") : m + " min";
}
const collectionPoints = {
  "central-park-obelisk":[40.779612,-73.965414], "washington-square-park":[40.7308,-73.9973],
  "little-island":[40.742,-74.0105], "williamsburg-bedford":[40.71772,-73.95756],
  "soldiers-sailors-arch":[40.673,-73.9699], "coney-island-boardwalk":[40.5755,-73.9707],
  "pelham-bay-park":[40.8527,-73.8281], "yankee-stadium":[40.8296,-73.9262],
  "staten-island-ferry":[40.6436,-74.0764], "historic-richmond-town":[40.5701,-74.1453],
  "high-rock-park":[40.582636,-74.123011]
};
for (const route of collectionRoutes) {
  const steps = [], timeBudget = [];
  let minMinutes = 0, maxMinutes = 0;
  route.stops.forEach(([id, lo, hi, legLo, legHi, mode, tip, instruction], index) => {
    const previous = index ? window.NYC_PLACES.find(p => p.id === route.stops[index - 1][0]) : null;
    const time = legLo ? legLo + "–" + legHi + " min" : "At the start";
    steps.push({id, tip, leg:{from:previous?.name || route.start, mode, time, instruction,
      travelMode:mode === "Transit" ? "transit" : "walking",
      ...(mode === "Trail" ? {url:"https://www.nycgovparks.org/sub_your_park/vt_the_greenbelt/images/trailmap_brochure.pdf"} : {})}});
    if (legLo) timeBudget.push({label:(previous?.name || "Previous stop") + " to " + (window.NYC_PLACES.find(p => p.id === id)?.name || id), time});
    timeBudget.push({label:(window.NYC_PLACES.find(p => p.id === id)?.name || id) + " visit", time:lo + "–" + hi + " min"});
    minMinutes += lo + legLo;
    maxMinutes += hi + legHi;
  });
  const point = collectionPoints[route.stops[0][0]] || (() => {
    const p = window.NYC_PLACES.find(place => place.id === route.stops[0][0]);
    return [p.lat,p.lng];
  })();
  const {stops, ...rest} = route;
  window.NYC_WALKS.push({...rest, collection:true, steps, timeBudget,
    routeType:steps.some(s => s.leg.mode === "Transit") ? "mixed" : "walking",
    routeLabel:steps.some(s => s.leg.mode === "Transit") ? "Transit & walking" : steps.some(s => s.leg.mode === "Trail") ? "Woodland trail" : "Walking route",
    startPoint:{lat:point[0],lng:point[1],label:route.start},
    timing:{minMinutes,maxMinutes,cardTravel:"Travel to and from the start extra"},
    duration:"about " + collectionMinutes(minMinutes) + "–" + collectionMinutes(maxMinutes),
    durationScope:"Includes the listed visits and travel between stops. Travel to the start and from the finish is extra; waits and conditions can change the estimate.",
    returnTravel:"extra; see return guidance below", transit:"Check current MTA service for travel to and from the route.",
    timingFact:"Visit and travel times are planning estimates. Queues, weather and service can change the total.",
    fallback:"If a venue is closed, check its official visitor page and skip the interior or plan a different day."
  });
}
const signatureDetails = {
  "staten-island":{coverId:"snug-harbor",interests:["history","outdoors","food","architecture"],costBand:"paid-possible"},
  "queens":{coverId:"flushing-meadows",interests:["history","art","outdoors","food","family"],costBand:"paid-possible"},
  "bronx":{coverId:"new-york-botanical-garden",interests:["outdoors","food","architecture"],costBand:"paid-possible"},
  "brooklyn":{coverId:"brooklyn-bridge",interests:["outdoors","views","architecture","history"],costBand:"free-space"},
  "manhattan":{coverId:"federal-hall",interests:["history","food","architecture"],costBand:"paid-possible"}
};
for (const walk of window.NYC_WALKS) {
  if (signatureDetails[walk.id]) Object.assign(walk, signatureDetails[walk.id], {signature:true});
}
for (const walk of window.NYC_SHORT_WALKS) {
    const original = window.NYC_WALKS.find(route => route.id === walk.fullWalkId);
    // Short versions have their own stops; do not inherit interests from omitted stops.
    walk.interests = [...new Set(walk.steps.flatMap(step =>
        window.NYC_PLACES.find(place => place.id === step.id)?.interests || []))].filter(tag => tag !== "indoors");
    walk.costBand = original?.costBand || "paid-possible";
}
window.NYC_ALL_WALKS = [...window.NYC_WALKS, ...window.NYC_SHORT_WALKS];
