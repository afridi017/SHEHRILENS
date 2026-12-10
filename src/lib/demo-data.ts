import type {
  FootfallLevel,
  ReportCategory,
  ReportStatus,
  SeverityLevel,
} from "./types";

export interface DemoReportSeed {
  trackingId: string;
  title: string;
  category: ReportCategory;
  description: string;
  neighborhood: string;
  landmark: string;
  footfallLevel?: FootfallLevel;
  severity: SeverityLevel;
  status: ReportStatus;
  department: string | null;
  reporterName: string;
  imageUrl: string | null;
  hoursAgo: number;
  resolvedAfterHours?: number;
  resolutionNotes?: string;
}

export const SIMULATED_PESHAWAR_REPORTS: DemoReportSeed[] = [
  // --- Qissa Khwani Bazaar (Hotspot cluster: open manholes + drainage + garbage) ---
  {
    trackingId: "SL-PSH-1001",
    title: "Uncovered deep sewer manhole near Kabuli Gate entrance",
    category: "Open Manholes",
    description:
      "The heavy iron cover of a deep sewer manhole right at the pedestrian entrance to Kabuli Gate in Qissa Khwani Bazaar is completely missing. School children and elderly shoppers cross here constantly, creating an immediate fall and accident hazard.",
    neighborhood: "Qissa Khwani Bazaar",
    landmark: "Kabuli Gate main bazaar turning",
    severity: "CRITICAL",
    status: "NEW",
    department: "WSSP Peshawar",
    reporterName: "Kamran Khattak",
    imageUrl: "/images/evidence-manhole.jpg",
    hoursAgo: 18,
  },
  {
    trackingId: "SL-PSH-1002",
    title: "Missing manhole lid outside Kabuli Gate shops",
    category: "Open Manholes",
    description:
      "Open sewer manhole uncovered beside Kabuli Gate market stalls in Qissa Khwani Bazaar. Local shopkeepers placed bricks around the hole, but during evening rush pedestrians face serious injury risk.",
    neighborhood: "Qissa Khwani Bazaar",
    landmark: "Near Kabuli Gate tea market",
    severity: "HIGH",
    status: "UNDER REVIEW",
    department: "WSSP Peshawar",
    reporterName: "Sajjad Afridi",
    imageUrl: "/images/evidence-manhole.jpg",
    hoursAgo: 9,
  },
  {
    trackingId: "SL-PSH-1003",
    title: "Overflowing sewage drain flooding narrow bazaar lane",
    category: "Drainage Problems",
    description:
      "Blocked underground drainage line causing foul sewage water to pool across the lane leading toward the historic mosque. Shop entrances and pedestrian paths are submerged after morning flow.",
    neighborhood: "Qissa Khwani Bazaar",
    landmark: "Near Mohabbat Khan Mosque lane",
    severity: "HIGH",
    status: "IN PROGRESS",
    department: "WSSP Peshawar",
    reporterName: "Farhan Ullah",
    imageUrl: "/images/evidence-drainage.jpg",
    hoursAgo: 62,
  },
  {
    trackingId: "SL-PSH-1004",
    title: "Uncollected waste pile obstructing bazaar loading corner",
    category: "Garbage Problems",
    description:
      "Overflowing commercial packaging and organic waste accumulated next to the municipal skip for four days, attracting flies and blocking rickshaw passage.",
    neighborhood: "Qissa Khwani Bazaar",
    landmark: "Qissa Khwani cloth market corner",
    severity: "MEDIUM",
    status: "RESOLVED",
    department: "Municipal Sanitation Wing",
    reporterName: "Hamza Shinwari",
    imageUrl: "/images/evidence-garbage.jpg",
    hoursAgo: 184,
    resolvedAfterHours: 36,
    resolutionNotes:
      "WSSP sanitation tractor cleared 2.4 tons of accumulated waste and washed down the corner bay; daily evening pickup scheduled.",
  },

  // --- Board Bazaar (Hotspot cluster: drainage + damaged roads + open manhole) ---
  {
    trackingId: "SL-PSH-1005",
    title: "Severe storm drain overflow near Board Bazaar BRT station",
    category: "Drainage Problems",
    description:
      "Main roadside storm drain along Jamrud Road outside Board Bazaar BRT station is completely choked with silt and plastic. Dirty water is flooding the pedestrian crossing and slowing ambulance movement.",
    neighborhood: "Board Bazaar",
    landmark: "Board Bazaar BRT station east exit",
    severity: "CRITICAL",
    status: "ASSIGNED",
    department: "WSSP Peshawar",
    reporterName: "Tariq Mehmood",
    imageUrl: "/images/evidence-drainage.jpg",
    hoursAgo: 31,
  },
  {
    trackingId: "SL-PSH-1006",
    title: "Blocked roadside gutter flooding Jamrud Road crossing",
    category: "Drainage Problems",
    description:
      "Choked drainage channel overflowing onto the service road by Board Bazaar BRT stop. Commuters and students must wade through standing sewage water to reach the transit bridge.",
    neighborhood: "Board Bazaar",
    landmark: "Jamrud Road near BRT pedestrian bridge",
    severity: "HIGH",
    status: "NEW",
    department: null,
    reporterName: "Ayesha Durrani",
    imageUrl: "/images/evidence-drainage.jpg",
    hoursAgo: 14,
  },
  {
    trackingId: "SL-PSH-1007",
    title: "Deep asphalt potholes on Board Bazaar service lane",
    category: "Damaged Roads",
    description:
      "Multiple deep craters have developed in the asphalt surface along the commercial service lane due to repeated waterlogging, causing frequent motorcycle skids and bumper damage.",
    neighborhood: "Board Bazaar",
    landmark: "Opposite Tajabad link road",
    severity: "HIGH",
    status: "UNDER REVIEW",
    department: "TMA Roads & Works",
    reporterName: "Zainab Malik",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 88,
  },
  {
    trackingId: "SL-PSH-1008",
    title: "Cracked manhole slab beside pharmacy row",
    category: "Open Manholes",
    description:
      "Concrete manhole lid collapsed partially along the sidewalk near the medical stores, exposing a 5-foot shaft along a busy pedestrian walkway at night.",
    neighborhood: "Board Bazaar",
    landmark: "Board Bazaar pharmacy block",
    severity: "CRITICAL",
    status: "IN PROGRESS",
    department: "Rescue 1122 Safety Unit",
    reporterName: "Bilal Orakzai",
    imageUrl: "/images/evidence-manhole.jpg",
    hoursAgo: 44,
  },

  // --- Hayatabad Phase 1–3 (Water leakage cluster + streetlights + roads) ---
  {
    trackingId: "SL-PSH-1009",
    title: "Burst municipal water supply pipeline at Phase 3 Chowk",
    category: "Water Leakage",
    description:
      "Clean drinking water is gushing continuously from an underground main supply pipe near Phase 3 Chowk, eroding the road shoulder and lowering tap pressure for nearby homes and a clinic.",
    neighborhood: "Hayatabad Phase 1–3",
    landmark: "Phase 3 Chowk near BRT turn",
    severity: "CRITICAL",
    status: "IN PROGRESS",
    department: "Water & Sewerage Directorate",
    reporterName: "Dr. Salman Bangash",
    imageUrl: "/images/evidence-water.jpg",
    hoursAgo: 26,
  },
  {
    trackingId: "SL-PSH-1010",
    title: "Underground water line leaking onto Phase 3 main road",
    category: "Water Leakage",
    description:
      "Steady water pipe leakage bubbling through pavement beside Phase 3 Chowk commercial strip. Pooling water is making the asphalt slippery for morning school vans.",
    neighborhood: "Hayatabad Phase 1–3",
    landmark: "Phase 3 Chowk sector K road",
    severity: "HIGH",
    status: "NEW",
    department: null,
    reporterName: "Nadia Wazir",
    imageUrl: "/images/evidence-water.jpg",
    hoursAgo: 11,
  },
  {
    trackingId: "SL-PSH-1011",
    title: "Four consecutive streetlights dark along Phase 2 park road",
    category: "Broken Streetlights",
    description:
      "Four tall LED streetlamp poles beside the family park and walking track in Phase 2 have stopped functioning since last storm, leaving the corridor dark after sunset.",
    neighborhood: "Hayatabad Phase 1–3",
    landmark: "Phase 2 Sector H park avenue",
    severity: "MEDIUM",
    status: "ASSIGNED",
    department: "PESCO Streetlight Wing",
    reporterName: "Usman Mohmand",
    imageUrl: "/images/evidence-streetlight.jpg",
    hoursAgo: 112,
  },
  {
    trackingId: "SL-PSH-1012",
    title: "Damaged sidewalk curb and loose interlocking tiles",
    category: "Other Infrastructure",
    description:
      "Broken pedestrian curb stones along the Phase 1 commercial market entrance causing tripping hazard for shoppers.",
    neighborhood: "Hayatabad Phase 1–3",
    landmark: "Phase 1 Sector E market",
    severity: "LOW",
    status: "RESOLVED",
    department: "PDA (Peshawar Dev. Authority)",
    reporterName: "Imran Siddiqui",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 290,
    resolvedAfterHours: 54,
    resolutionNotes:
      "PDA maintenance crew reset interlocking pavers and replaced 14 damaged concrete curb blocks.",
  },

  // --- Saddar Cantonment ---
  {
    trackingId: "SL-PSH-1013",
    title: "Open inspection chamber beside Saddar school crossing",
    category: "Open Manholes",
    description:
      "Uncovered utility manhole right next to a primary school pedestrian crossing on Arbab Road, Saddar. Immediate cover replacement needed before morning dismissal.",
    neighborhood: "Saddar Cantonment",
    landmark: "Arbab Road near school gate",
    severity: "CRITICAL",
    status: "ASSIGNED",
    department: "WSSP Peshawar",
    reporterName: "Faisal Qureshi",
    imageUrl: "/images/evidence-manhole.jpg",
    hoursAgo: 21,
  },
  {
    trackingId: "SL-PSH-1014",
    title: "Dark stretch of unlit poles near Mall Road intersection",
    category: "Broken Streetlights",
    description:
      "Exposed electric junction box and three dead streetlights near Mall Road roundabout creating nighttime visibility and accident risk for commuters.",
    neighborhood: "Saddar Cantonment",
    landmark: "Mall Road & Liaquat Road corner",
    severity: "HIGH",
    status: "UNDER REVIEW",
    department: "PESCO Streetlight Wing",
    reporterName: "Hina Rehman",
    imageUrl: "/images/evidence-streetlight.jpg",
    hoursAgo: 52,
  },
  {
    trackingId: "SL-PSH-1015",
    title: "Overflowing garbage containers behind Saddar electronics market",
    category: "Garbage Problems",
    description:
      "Two municipal waste bins behind the electronics plaza are overflowing onto the back alley with cardboard and food waste obstructing delivery carts.",
    neighborhood: "Saddar Cantonment",
    landmark: "Behind Saddar Bazaar plaza",
    severity: "MEDIUM",
    status: "RESOLVED",
    department: "Municipal Sanitation Wing",
    reporterName: "Kashif Ali",
    imageUrl: "/images/evidence-garbage.jpg",
    hoursAgo: 215,
    resolvedAfterHours: 22,
    resolutionNotes:
      "Compactor truck cleared both containers and added one auxiliary bin for high-volume market waste.",
  },

  // --- University Town ---
  {
    trackingId: "SL-PSH-1016",
    title: "Sunken road patch and deep cracks on Park Avenue",
    category: "Damaged Roads",
    description:
      "A 12-foot section of asphalt near Park Avenue has subsided into a shallow sinkhole after prior utility trenching, slowing traffic toward the university and hospital.",
    neighborhood: "University Town",
    landmark: "Park Avenue near Circular Road",
    severity: "HIGH",
    status: "IN PROGRESS",
    department: "TMA Roads & Works",
    reporterName: "Prof. Waqar Ahmad",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 78,
  },
  {
    trackingId: "SL-PSH-1017",
    title: "Leaking water valve chamber along Old Jamrud Road",
    category: "Water Leakage",
    description:
      "Main valve joint dripping steadily and filling the roadside channel with clean supply water throughout the day.",
    neighborhood: "University Town",
    landmark: "Old Jamrud Road, Street 4",
    severity: "MEDIUM",
    status: "RESOLVED",
    department: "Water & Sewerage Directorate",
    reporterName: "Sana Yousafzai",
    imageUrl: "/images/evidence-water.jpg",
    hoursAgo: 260,
    resolvedAfterHours: 29,
    resolutionNotes:
      "Replaced worn 6-inch flange gasket and verified pressure seal across Street 4 distribution loop.",
  },
  {
    trackingId: "SL-PSH-1018",
    title: "Broken pedestrian streetlight outside girls college gate",
    category: "Broken Streetlights",
    description:
      "Two streetlamp poles outside the campus gate remain unlit during evening classes, causing poor visibility and safety concerns for students.",
    neighborhood: "University Town",
    landmark: "Rahatabad & University Road link",
    severity: "HIGH",
    status: "ASSIGNED",
    department: "PESCO Streetlight Wing",
    reporterName: "Maryam Khan",
    imageUrl: "/images/evidence-streetlight.jpg",
    hoursAgo: 38,
  },

  // --- Ring Road ---
  {
    trackingId: "SL-PSH-1019",
    title: "Severe highway potholes near Pishtakhara Chowk ramp",
    category: "Damaged Roads",
    description:
      "Heavy truck traffic has broken apart the outer lane asphalt near Pishtakhara Chowk, creating sudden swerving hazards and high accident risk at night.",
    neighborhood: "Ring Road",
    landmark: "Pishtakhara Chowk northbound ramp",
    severity: "CRITICAL",
    status: "UNDER REVIEW",
    department: "PDA (Peshawar Dev. Authority)",
    reporterName: "Asadullah Jan",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 49,
  },
  {
    trackingId: "SL-PSH-1020",
    title: "Uncovered median drainage grate near Hayatabad link",
    category: "Open Manholes",
    description:
      "Missing metal storm grate beside the median opening on Ring Road creating a deep hazard for motorcyclists and pedestrians crossing after dark.",
    neighborhood: "Ring Road",
    landmark: "Near Achini Chowk U-turn",
    severity: "HIGH",
    status: "NEW",
    department: null,
    reporterName: "Noor Muhammad",
    imageUrl: "/images/evidence-manhole.jpg",
    hoursAgo: 15,
  },
  {
    trackingId: "SL-PSH-1021",
    title: "Damaged steel guardrail after minor collision",
    category: "Other Infrastructure",
    description:
      "Bent roadside safety barrier protruding slightly toward the shoulder near the service road merge.",
    neighborhood: "Ring Road",
    landmark: "Near Garhi Atta Muhammad turn",
    severity: "MEDIUM",
    status: "RESOLVED",
    department: "PDA (Peshawar Dev. Authority)",
    reporterName: "Sheraz Khan",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 340,
    resolvedAfterHours: 48,
    resolutionNotes:
      "Removed damaged W-beam guardrail section and installed reflective replacement panel.",
  },

  // --- Karkhano Market ---
  {
    trackingId: "SL-PSH-1022",
    title: "Heavy commercial waste accumulation near Karkhano terminal",
    category: "Garbage Problems",
    description:
      "Uncollected market garbage and plastic crates heaped along the access lane beside the BRT terminal, obstructing pedestrian flow and blocking the adjacent drain inlet.",
    neighborhood: "Karkhano Market",
    landmark: "Karkhano Terminal east lane",
    severity: "HIGH",
    status: "ASSIGNED",
    department: "Municipal Sanitation Wing",
    reporterName: "Rehman Afridi",
    imageUrl: "/images/evidence-garbage.jpg",
    hoursAgo: 58,
  },
  {
    trackingId: "SL-PSH-1023",
    title: "Standing rainwater and blocked culvert at Pirano Market",
    category: "Drainage Problems",
    description:
      "Drainage culvert beneath the market entrance is clogged, backing up murky water across the vehicle entry road and into low-lying storefronts.",
    neighborhood: "Karkhano Market",
    landmark: "Pirano Market main entrance",
    severity: "HIGH",
    status: "IN PROGRESS",
    department: "WSSP Peshawar",
    reporterName: "Shafiq Shinwari",
    imageUrl: "/images/evidence-drainage.jpg",
    hoursAgo: 94,
  },
  {
    trackingId: "SL-PSH-1024",
    title: "Cracked asphalt entry strip outside Sitara Market",
    category: "Damaged Roads",
    description:
      "Uneven pavement and loose gravel where commercial vans turn into Sitara Market.",
    neighborhood: "Karkhano Market",
    landmark: "Sitara Market Gate 2",
    severity: "LOW",
    status: "RESOLVED",
    department: "TMA Roads & Works",
    reporterName: "Javed Iqbal",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 380,
    resolvedAfterHours: 72,
    resolutionNotes:
      "Cold-mix asphalt patching completed and compacted along Gate 2 approach lane.",
  },

  // --- Hashtnagri ---
  {
    trackingId: "SL-PSH-1025",
    title: "Overflowing main sewer line approaching GT Road crossing",
    category: "Drainage Problems",
    description:
      "Choked sewer trunk line overflowing onto GT Road near Hashtnagri Gate, causing severe traffic bottlenecks and hygiene hazard outside nearby clinics and hospital route.",
    neighborhood: "Hashtnagri",
    landmark: "Hashtnagri Gate on GT Road",
    severity: "CRITICAL",
    status: "IN PROGRESS",
    department: "WSSP Peshawar",
    reporterName: "Zubair Ahmad",
    imageUrl: "/images/evidence-drainage.jpg",
    hoursAgo: 68,
  },
  {
    trackingId: "SL-PSH-1026",
    title: "Broken water feeder line flooding interior alley",
    category: "Water Leakage",
    description:
      "Old corroded feeder pipe ruptured inside the residential lane off Hashtnagri bazaar, soaking house foundations and cutting pressure.",
    neighborhood: "Hashtnagri",
    landmark: "Mohallah Jangi approach lane",
    severity: "HIGH",
    status: "ASSIGNED",
    department: "Water & Sewerage Directorate",
    reporterName: "Noman Siddique",
    imageUrl: "/images/evidence-water.jpg",
    hoursAgo: 105,
  },
  {
    trackingId: "SL-PSH-1027",
    title: "Unlit pedestrian underpass lamps on GT Road",
    category: "Broken Streetlights",
    description:
      "Three ceiling lights inside the Hashtnagri crossing stretch have burned out, leaving commuters in low visibility after dusk.",
    neighborhood: "Hashtnagri",
    landmark: "Hashtnagri BRT stop approach",
    severity: "MEDIUM",
    status: "RESOLVED",
    department: "PESCO Streetlight Wing",
    reporterName: "Amina Gul",
    imageUrl: "/images/evidence-streetlight.jpg",
    hoursAgo: 245,
    resolvedAfterHours: 31,
    resolutionNotes:
      "Replaced all three 120W LED fixtures and verified timer relay circuit.",
  },

  // --- Kohat Road ---
  {
    trackingId: "SL-PSH-1028",
    title: "Deep road craters near Kohat Adda bus terminal",
    category: "Damaged Roads",
    description:
      "Heavy intercity buses have torn wide potholes at the Kohat Adda junction, creating congestion and accident hazards during peak commute hours.",
    neighborhood: "Kohat Road",
    landmark: "Kohat Adda main junction",
    severity: "HIGH",
    status: "UNDER REVIEW",
    department: "TMA Roads & Works",
    reporterName: "Riaz Khattak",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 82,
  },
  {
    trackingId: "SL-PSH-1029",
    title: "Uncovered sewer chamber on Garhi Qamardin link road",
    category: "Open Manholes",
    description:
      "Manhole ring fractured and lid missing near mosque corner; children walk along this street daily to school.",
    neighborhood: "Kohat Road",
    landmark: "Garhi Qamardin mosque turn",
    severity: "CRITICAL",
    status: "RESOLVED",
    department: "WSSP Peshawar",
    reporterName: "Irfan Ullah",
    imageUrl: "/images/evidence-manhole.jpg",
    hoursAgo: 196,
    resolvedAfterHours: 19,
    resolutionNotes:
      "Emergency WSSP crew rebuilt concrete collar and installed heavy-duty locking cast-iron manhole cover.",
  },
  {
    trackingId: "SL-PSH-1030",
    title: "Overflowing roadside waste dump along Kohat Road market",
    category: "Garbage Problems",
    description:
      "Household and vegetable market waste spilled beyond the collection point and blowing onto the main carriageway.",
    neighborhood: "Kohat Road",
    landmark: "Near Scheme Chowk market",
    severity: "MEDIUM",
    status: "NEW",
    department: null,
    reporterName: "Saqib Nawaz",
    imageUrl: "/images/evidence-garbage.jpg",
    hoursAgo: 29,
  },

  // --- Hayatabad Phase 4–7 ---
  {
    trackingId: "SL-PSH-1031",
    title: "Continuous water seepage beside Phase 6 mosque",
    category: "Water Leakage",
    description:
      "Municipal pipeline leaking steadily along the street beside the Phase 6 mosque, creating moss and slip risk for elderly worshippers.",
    neighborhood: "Hayatabad Phase 4–7",
    landmark: "Phase 6 Sector B mosque street",
    severity: "MEDIUM",
    status: "ASSIGNED",
    department: "Water & Sewerage Directorate",
    reporterName: "Maj. (R) Khalid",
    imageUrl: "/images/evidence-water.jpg",
    hoursAgo: 120,
  },
  {
    trackingId: "SL-PSH-1032",
    title: "Broken streetlights across Phase 5 residential block",
    category: "Broken Streetlights",
    description:
      "Six streetlamps along the quiet residential street in Phase 5 have been dark for nearly a week, reducing evening security.",
    neighborhood: "Hayatabad Phase 4–7",
    landmark: "Phase 5 Sector A street 7",
    severity: "MEDIUM",
    status: "IN PROGRESS",
    department: "PESCO Streetlight Wing",
    reporterName: "Zohaib Afridi",
    imageUrl: "/images/evidence-streetlight.jpg",
    hoursAgo: 148,
  },
  {
    trackingId: "SL-PSH-1033",
    title: "Damaged park bench and rusted boundary fence",
    category: "Other Infrastructure",
    description:
      "Two public benches broken and fence section leaning inside Phase 4 neighborhood greenbelt.",
    neighborhood: "Hayatabad Phase 4–7",
    landmark: "Phase 4 Sector N greenbelt",
    severity: "LOW",
    status: "RESOLVED",
    department: "PDA (Peshawar Dev. Authority)",
    reporterName: "Sobia Tariq",
    imageUrl: null,
    hoursAgo: 410,
    resolvedAfterHours: 64,
    resolutionNotes:
      "PDA horticulture & works unit welded fence post and repaired park seating.",
  },

  // --- Warsak Road ---
  {
    trackingId: "SL-PSH-1034",
    title: "Road shoulder erosion and potholes near Canal Bridge",
    category: "Damaged Roads",
    description:
      "Cracked road edge and deep potholes on Warsak Road approaching Sabz Ali Town causing sudden braking and traffic bottlenecks.",
    neighborhood: "Warsak Road",
    landmark: "Sabz Ali Town near Canal Bridge",
    severity: "HIGH",
    status: "ASSIGNED",
    department: "TMA Roads & Works",
    reporterName: "Adnan Mohmand",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 132,
  },
  {
    trackingId: "SL-PSH-1035",
    title: "Uncollected garbage bags beside canal bank",
    category: "Garbage Problems",
    description:
      "Piled household refuse along the service path bordering the canal bank risking water pollution.",
    neighborhood: "Warsak Road",
    landmark: "Near Darmangi crossing",
    severity: "MEDIUM",
    status: "RESOLVED",
    department: "Municipal Sanitation Wing",
    reporterName: "Waqas Mehsud",
    imageUrl: "/images/evidence-garbage.jpg",
    hoursAgo: 310,
    resolvedAfterHours: 41,
    resolutionNotes:
      "Site cleared completely and warning signage placed against canal-side dumping.",
  },

  // --- Gulbahar ---
  {
    trackingId: "SL-PSH-1036",
    title: "Clogged side drain backing up into Gulbahar No. 2 street",
    category: "Drainage Problems",
    description:
      "Open concrete side drain choked with debris causing stagnant water buildup and mosquito breeding in front of residential houses.",
    neighborhood: "Gulbahar",
    landmark: "Gulbahar No. 2 main street",
    severity: "MEDIUM",
    status: "UNDER REVIEW",
    department: "WSSP Peshawar",
    reporterName: "Murtaza Shah",
    imageUrl: "/images/evidence-drainage.jpg",
    hoursAgo: 98,
  },
  {
    trackingId: "SL-PSH-1037",
    title: "Water supply pipe joint leak outside bakery lane",
    category: "Water Leakage",
    description:
      "Clean water pooling near the street corner every morning during pump operation hours.",
    neighborhood: "Gulbahar",
    landmark: "Gulbahar No. 3 corner market",
    severity: "LOW",
    status: "RESOLVED",
    department: "Water & Sewerage Directorate",
    reporterName: "Rashid Khan",
    imageUrl: "/images/evidence-water.jpg",
    hoursAgo: 355,
    resolvedAfterHours: 38,
    resolutionNotes:
      "Clamped hairline pipe crack and backfilled asphalt patch.",
  },

  // --- Tehkal Bala ---
  {
    trackingId: "SL-PSH-1038",
    title: "Overflowing skip bin blocking Tehkal residential turn",
    category: "Garbage Problems",
    description:
      "Waste bin has not been emptied since the weekend and garbage is spilling into the narrow street used by school vans.",
    neighborhood: "Tehkal Bala",
    landmark: "Tehkal Payan crossing lane",
    severity: "MEDIUM",
    status: "ASSIGNED",
    department: "Municipal Sanitation Wing",
    reporterName: "Fahad Khalil",
    imageUrl: "/images/evidence-garbage.jpg",
    hoursAgo: 74,
  },
  {
    trackingId: "SL-PSH-1039",
    title: "Flickering and dead streetlamp poles on Tehkal link road",
    category: "Broken Streetlights",
    description:
      "Two streetlamps remain off at night and one pole has a loose hanging wire requiring safe inspection.",
    neighborhood: "Tehkal Bala",
    landmark: "Near Tehkal hospital link",
    severity: "HIGH",
    status: "RESOLVED",
    department: "PESCO Streetlight Wing",
    reporterName: "Yasir Arafat",
    imageUrl: "/images/evidence-streetlight.jpg",
    hoursAgo: 270,
    resolvedAfterHours: 24,
    resolutionNotes:
      "Insulated loose overhead cable, replaced defective drivers, and restored full illumination.",
  },

  // --- Dalazak Road ---
  {
    trackingId: "SL-PSH-1040",
    title: "Blocked storm drain flooding Dalazak Road near Haji Camp",
    category: "Drainage Problems",
    description:
      "Standing wastewater covering half a lane near Haji Camp crossing, creating slow traffic and hygiene issues for pedestrians.",
    neighborhood: "Dalazak Road",
    landmark: "Haji Camp crossing",
    severity: "HIGH",
    status: "IN PROGRESS",
    department: "WSSP Peshawar",
    reporterName: "Shahid Hussain",
    imageUrl: "/images/evidence-drainage.jpg",
    hoursAgo: 116,
  },
  {
    trackingId: "SL-PSH-1041",
    title: "Broken pedestrian bus shelter roof panel",
    category: "Other Infrastructure",
    description:
      "Corrugated shade sheet torn loose by high wind at the local wagon stop, posing a hazard during gusty weather.",
    neighborhood: "Dalazak Road",
    landmark: "Near Pakha Ghulam stop",
    severity: "MEDIUM",
    status: "NEW",
    department: null,
    reporterName: "Sohail Ahmed",
    imageUrl: null,
    hoursAgo: 35,
  },

  // --- Charsadda Road ---
  {
    trackingId: "SL-PSH-1042",
    title: "Pothole cluster approaching Budhni Bridge",
    category: "Damaged Roads",
    description:
      "Worn pavement surface with multiple uneven patches slowing morning freight and commuter traffic heading toward Charsadda.",
    neighborhood: "Charsadda Road",
    landmark: "Budhni Bridge south approach",
    severity: "MEDIUM",
    status: "UNDER REVIEW",
    department: "TMA Roads & Works",
    reporterName: "Attaullah Khan",
    imageUrl: "/images/evidence-road.jpg",
    hoursAgo: 156,
  },
  {
    trackingId: "SL-PSH-1043",
    title: "Leaking overhead tank feeder line near Naguman",
    category: "Water Leakage",
    description:
      "Steady drip from rising main joint next to municipal tube-well compound.",
    neighborhood: "Charsadda Road",
    landmark: "Naguman tube-well road",
    severity: "LOW",
    status: "RESOLVED",
    department: "Water & Sewerage Directorate",
    reporterName: "Naveed Jan",
    imageUrl: "/images/evidence-water.jpg",
    hoursAgo: 425,
    resolvedAfterHours: 45,
    resolutionNotes:
      "Tightened coupling sleeve and replaced rubber seal during scheduled maintenance.",
  },

  // --- Abdara Road ---
  {
    trackingId: "SL-PSH-1044",
    title: "Unlit residential alley lamp near Abdara block",
    category: "Broken Streetlights",
    description:
      "Single corner pole lamp burned out at the quiet residential cul-de-sac entrance.",
    neighborhood: "Abdara Road",
    landmark: "Abdara Street 9 corner",
    severity: "LOW",
    status: "NEW",
    department: null,
    reporterName: "Haris Bangash",
    imageUrl: "/images/evidence-streetlight.jpg",
    hoursAgo: 64,
  },
];
