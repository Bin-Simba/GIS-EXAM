// Enhanced accident data for Uganda with road-accurate coordinates
const accidentData = [
    {
        id: 1,
        location: [0.3146, 32.5818], // Kampala - Kampala Road (exactly on road)
        type: "vehicle-vehicle",
        date: "2023-05-15",
        severity: "serious",
        description: "Two-vehicle collision at busy intersection on Kampala Road"
    },
    {
        id: 2,
        location: [0.3179, 32.5768], // Kampala - Nakasero Road (exactly on road)
        type: "vehicle-pedestrian",
        date: "2023-06-22",
        severity: "fatal",
        description: "Pedestrian struck by speeding vehicle on Nakasero Road"
    },
    {
        id: 3,
        location: [0.3389, 32.5967], // Kampala - Ntinda Road (exactly on road)
        type: "vehicle-motorcycle",
        date: "2023-04-10",
        severity: "serious",
        description: "Motorcycle and car collision on Ntinda Road"
    },
    {
        id: 4,
        location: [0.3475, 32.6129], // Kampala - Jinja Road (Kireka) (exactly on road)
        type: "single-vehicle",
        date: "2023-07-05",
        severity: "minor",
        description: "Vehicle skidded off Jinja Road during rain"
    },
    {
        id: 5,
        location: [0.4255, 33.2039], // Jinja - Main Street (exactly on road)
        type: "vehicle-vehicle",
        date: "2023-03-18",
        severity: "serious",
        description: "Head-on collision on Jinja-Kampala Highway"
    },
    {
        id: 6,
        location: [0.6714, 30.6731], // Fort Portal - Kasese Road (exactly on road)
        type: "vehicle-pedestrian",
        date: "2023-08-12",
        severity: "fatal",
        description: "Pedestrian crossing accident on Kasese Road"
    },
    {
        id: 7,
        location: [1.7489, 33.5925], // Lira - Soroti Road (exactly on road)
        type: "vehicle-motorcycle",
        date: "2023-02-28",
        severity: "minor",
        description: "Motorcycle sideswiped by car on Soroti Road"
    },
    {
        id: 8,
        location: [0.6701, 30.6748], // Fort Portal - Bundibugyo Road (exactly on road)
        type: "single-vehicle",
        date: "2023-09-03",
        severity: "serious",
        description: "Vehicle rollover on curved section of Bundibugyo Road"
    },
    {
        id: 9,
        location: [0.0494, 32.4435], // Entebbe - Airport Road (exactly on road)
        type: "vehicle-vehicle",
        date: "2023-01-20",
        severity: "minor",
        description: "Rear-end collision in traffic on Entebbe Airport Road"
    },
    {
        id: 10,
        location: [0.6199, 33.4839], // Iganga - Tirinyi Road (exactly on road)
        type: "other",
        date: "2023-07-29",
        severity: "serious",
        description: "Vehicle collision with animal on Tirinyi Road"
    },
    {
        id: 11,
        location: [2.7755, 32.2993], // Gulu - Kampala Road (exactly on road)
        type: "vehicle-pedestrian",
        date: "2023-04-05",
        severity: "fatal",
        description: "Child struck by vehicle near school on Gulu-Kampala Road"
    },
    {
        id: 12,
        location: [0.3265, 32.5885], // Kampala - Yusuf Lule Road (Kololo) (exactly on road)
        type: "vehicle-motorcycle",
        date: "2023-08-17",
        severity: "serious",
        description: "Motorcycle and taxi collision at Kololo intersection"
    },
    {
        id: 13,
        location: [0.3117, 32.5537], // Kampala - Rubaga Road (exactly on road)
        type: "vehicle-vehicle",
        date: "2023-05-30",
        severity: "minor",
        description: "Side-impact collision at Rubaga Road roundabout"
    },
    {
        id: 14,
        location: [0.0508, 32.4432], // Entebbe - Kampala-Entebbe Highway (exactly on road)
        type: "single-vehicle",
        date: "2023-03-12",
        severity: "fatal",
        description: "Vehicle drove off Entebbe Road into Lake Victoria"
    },
    {
        id: 15,
        location: [0.6715, 30.6729], // Fort Portal - Kasese Road (exactly on road)
        type: "vehicle-motorcycle",
        date: "2023-06-08",
        severity: "serious",
        description: "Motorcycle hit by turning vehicle on Kasese Road"
    },
    {
        id: 16,
        location: [0.4252, 33.2040], // Jinja - Main Street (exactly on road)
        type: "vehicle-pedestrian",
        date: "2023-07-14",
        severity: "serious",
        description: "Pedestrian hit at zebra crossing on Main Street"
    },
    {
        id: 17,
        location: [0.3139, 32.5815], // Kampala - Kampala Road (Central) (exactly on road)
        type: "other",
        date: "2023-08-25",
        severity: "minor",
        description: "Multi-vehicle pileup during rush hour on Kampala Road"
    },
    {
        id: 18,
        location: [1.0761, 34.1756], // Mbale - Tororo Road (exactly on road)
        type: "vehicle-vehicle",
        date: "2023-02-17",
        severity: "serious",
        description: "Head-on collision on narrow section of Tororo Road"
    },
    {
        id: 19,
        location: [0.1834, 30.0835], // Kasese - Kasese-Fort Portal Road (exactly on road)
        type: "single-vehicle",
        date: "2023-09-09",
        severity: "fatal",
        description: "Vehicle lost control on mountain section of Kasese-Fort Portal Road"
    },
    {
        id: 20,
        location: [0.5586, 31.3714], // Mubende - Kampala-Fort Portal Road (exactly on road)
        type: "vehicle-motorcycle",
        date: "2023-01-05",
        severity: "minor",
        description: "Motorcycle rear-ended by truck on Kampala-Fort Portal Road"
    },
    {
        id: 21,
        location: [3.0290, 30.9076], // Arua - Arua-Kampala Road (exactly on road)
        type: "vehicle-pedestrian",
        date: "2023-04-22",
        severity: "fatal",
        description: "Pedestrian struck at night on unlit section of Arua-Kampala Road"
    },
    {
        id: 22,
        location: [0.7025, 34.1729], // Tororo - Jinja-Tororo Highway (exactly on road)
        type: "vehicle-vehicle",
        date: "2023-06-30",
        severity: "serious",
        description: "Collision at railway crossing on Jinja-Tororo Highway"
    },
    {
        id: 23,
        location: [1.6744, 31.7153], // Masindi - Masindi-Hoima Road (exactly on road)
        type: "other",
        date: "2023-03-27",
        severity: "minor",
        description: "Vehicle hit cow crossing Masindi-Hoima Road"
    },
    {
        id: 24,
        location: [0.3331, 32.5709], // Kampala - Sir Apollo Kaggwa Road (Makerere) (exactly on road)
        type: "vehicle-motorcycle",
        date: "2023-05-19",
        severity: "serious",
        description: "Boda boda hit by taxi near Makerere University on Sir Apollo Kaggwa Road"
    },
    {
        id: 25,
        location: [0.4257, 33.2042], // Jinja - Jinja-Kampala Highway (exactly on road)
        type: "single-vehicle",
        date: "2023-07-22",
        severity: "fatal",
        description: "Truck overturned on highway bend on Jinja-Kampala Highway"
    }
];