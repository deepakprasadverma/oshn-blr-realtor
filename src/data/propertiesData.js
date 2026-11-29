const initialProperties = [
  {
    id: "prestige-lakeside",
    name: "Prestige Lakeside Habitat",
    builder: "Prestige Group",
    builderLogo: "🏢",
    type: "Apartment",
    locality: "Whitefield",
    zone: "East Bangalore",
    location: "Varthur - Whitefield Road, Bangalore",
    price: "₹85 Lakhs Onwards",
    priceNum: 8500000,
    pricePerSqft: "₹6,800 / sq.ft",
    bhk: "2, 2.5 & 3 BHK",
    sqft: "1,195 - 1,650 Sq.ft",
    status: "Ready to Move",
    isNewLaunch: false,
    isFeatured: true,
    isLuxury: true,
    rera: "PRM/KA/RERA/1251/446/PR/170915",
    possession: "Immediate",
    totalUnits: "3,426 Units across 102 Acres",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1000",
    gallery: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600",
    ],
    highlights: ["Overlooks Varthur Lake", "Disney themed township", "80% open lush green spaces", "Close to ITPL & EPIP Zone"],
    amenities: ["Swimming Pool", "Clubhouse", "Gymnasium", "Tennis Court", "Kids Play Area", "24/7 Security", "Jogging Track", "Power Backup"]
  },
  {
    id: "prestige-golfshire",
    name: "Prestige Golfshire",
    builder: "Prestige Group",
    builderLogo: "🏢",
    type: "Villa",
    locality: "Devanahalli / Nandi Hills",
    zone: "North Bangalore",
    location: "Nandi Hills Road, Devanahalli, Bangalore",
    price: "₹4.5 Crore Onwards",
    priceNum: 45000000,
    pricePerSqft: "₹8,500 / sq.ft",
    bhk: "4 & 5 BHK Mansions",
    sqft: "5,895 - 9,905 Sq.ft",
    status: "Ready to Move",
    isNewLaunch: false,
    isFeatured: true,
    isLuxury: true,
    rera: "PRM/KA/RERA/1250/303/PR/171014",
    possession: "Ready to Move",
    totalUnits: "228 Mansions across 275 Acres",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1000",
    gallery: [
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600"
    ],
    highlights: ["18-hole championship golf course", "JW Marriott resort inside", "Private heated plunge pools", "Picturesque Nandi Hills backdrop"],
    amenities: ["Golf Course", "Private Pool", "Luxury Spa", "Squash Courts", "Helipad Access", "Concierge Service", "Fine Dining", "24/7 Guarded"]
  },
  {
    id: "prestige-great-acres",
    name: "Prestige Great Acres",
    builder: "Prestige Group",
    builderLogo: "🏢",
    type: "Plot",
    locality: "Sarjapur Road",
    zone: "East Bangalore",
    location: "The Prestige City, Sarjapur Road, Bangalore",
    price: "₹45 Lakhs Onwards",
    priceNum: 4500000,
    pricePerSqft: "₹3,750 / sq.ft",
    bhk: "Plots (1200 - 2400 sq.ft)",
    sqft: "1,200 - 2,400 Sq.ft",
    status: "Ready for Registration",
    isNewLaunch: false,
    isFeatured: true,
    isLuxury: false,
    rera: "PRM/KA/RERA/1251/308/PR/210824",
    possession: "Immediate",
    totalUnits: "808 Plotted Sites across 80 Acres",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1000",
    gallery: [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600"
    ],
    highlights: ["Part of 180-acre Prestige City", "BDA & RERA approved layout", "Underground cabling & drainage", "High rental & resale yield"],
    amenities: ["Gated Community", "Clubhouse", "Parks", "Underground Utilities", "Wide Asphalt Roads", "Water Supply", "Street Lighting", "Security"]
  },
  {
    id: "sobha-dream-acres",
    name: "Sobha Dream Acres",
    builder: "Sobha Developers",
    builderLogo: "🏰",
    type: "Apartment",
    locality: "Panathur / Varthur",
    zone: "East Bangalore",
    location: "Panathur Main Road, Off Outer Ring Road, Bangalore",
    price: "₹75 Lakhs Onwards",
    priceNum: 7500000,
    pricePerSqft: "₹6,900 / sq.ft",
    bhk: "1 & 2 BHK",
    sqft: "650 - 1,200 Sq.ft",
    status: "Under Construction",
    isNewLaunch: false,
    isFeatured: false,
    isLuxury: false,
    rera: "PRM/KA/RERA/1251/446/PR/170916",
    possession: "December 2026",
    totalUnits: "6,500 Units across 81 Acres",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600"
    ],
    highlights: ["Precast German construction technology", "5 expansive clubhouses", "Direct access to Marathahalli & Bellandur IT corridor", "High rental demand from techies"],
    amenities: ["5 Clubhouses", "Multiple Pools", "Tennis Courts", "Badminton Arenas", "Supermarket Space", "Pharmacy", "Jogging Trails"]
  },
  {
    id: "purva-heritage-kudlu",
    name: "Purva Heritage",
    builder: "Puravankara",
    builderLogo: "🌟",
    type: "Apartment",
    locality: "Kudlu Gate / Hosur Road",
    zone: "South Bangalore",
    location: "Kudlu Gate, Near Electronic City Flyover, Bangalore",
    price: "₹1.15 Cr Onwards",
    priceNum: 11500000,
    pricePerSqft: "₹8,200 / sq.ft",
    bhk: "2 & 3 BHK Ultra",
    sqft: "1,220 - 1,840 Sq.ft",
    status: "New Launch",
    isNewLaunch: true,
    isFeatured: true,
    isLuxury: true,
    rera: "PRM/KA/RERA/1251/310/PR/240215",
    possession: "Mid 2028",
    totalUnits: "840 Units across 8.5 Acres",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600"
    ],
    highlights: ["Pre-launch pricing advantage", "500m from Yellow Line Kudlu Metro Station", "BluNex smart home automation", "Zero dead space floor plans"],
    amenities: ["Rooftop Sky Lounge", "Infinity Edge Pool", "Smart Lock Automation", "Co-working Pods", "Mini Theater", "EV Charging Stations"]
  },
  {
    id: "brigade-el-dorado",
    name: "Brigade El Dorado",
    builder: "Brigade Group",
    builderLogo: "🔷",
    type: "Apartment",
    locality: "Aerospace Park, Bagalur",
    zone: "North Bangalore",
    location: "KIADB Aerospace Park, Bagalur, Bangalore",
    price: "₹65 Lakhs Onwards",
    priceNum: 6500000,
    pricePerSqft: "₹5,400 / sq.ft",
    bhk: "2 & 3 BHK",
    sqft: "795 - 1,561 Sq.ft",
    status: "New Launch",
    isNewLaunch: true,
    isFeatured: false,
    isLuxury: false,
    rera: "PRM/KA/RERA/1250/303/PR/190427",
    possession: "2027",
    totalUnits: "4,000 Units across 50 Acres",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600"
    ],
    highlights: ["15 minutes from Kempegowda International Airport", "10-acre central open park", "Adjacent to Boeing & Airbus facilities", "Massive future appreciation"],
    amenities: ["Cricket Ground", "10-Acre Central Park", "Cinema Room", "Swimming Pools", "Retail Arcade", "Skating Rink", "Basketball Court"]
  },
  {
    id: "godrej-woodland",
    name: "Godrej Woodland",
    builder: "Godrej Properties",
    builderLogo: "🌿",
    type: "Plot",
    locality: "Sarjapur Road Extension",
    zone: "East Bangalore",
    location: "Sarjapur Road Extension, East Bangalore",
    price: "₹38 Lakhs Onwards",
    priceNum: 3800000,
    pricePerSqft: "₹3,400 / sq.ft",
    bhk: "Resort Themed Plots",
    sqft: "900 - 1,800 Sq.ft",
    status: "Ready for Registration",
    isNewLaunch: false,
    isFeatured: false,
    isLuxury: false,
    rera: "PRM/KA/RERA/1251/308/PR/210208",
    possession: "Immediate",
    totalUnits: "1,200 Plots across 100 Acres",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000",
    gallery: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200"
    ],
    highlights: ["Over 16,500 trees inside the township", "45,000 sq.ft resort clubhouse", "Native bird habitats and water bodies", "BMRDA & RERA approved"],
    amenities: ["45,000 sq.ft Clubhouse", "Forest Trails", "Putting Greens", "Camping Grounds", "Lake Promenade", "Outdoor Amphitheater"]
  },
  {
    id: "embassy-boulevard",
    name: "Embassy Boulevard",
    builder: "Embassy Group",
    builderLogo: "🏛",
    type: "Villa",
    locality: "Yelahanka / Bellary Road",
    zone: "North Bangalore",
    location: "Bellary Road, Near Airport Toll, Bangalore",
    price: "₹5.0 Crore Onwards",
    priceNum: 50000000,
    pricePerSqft: "₹10,200 / sq.ft",
    bhk: "4 & 5 BHK Ultra Luxury",
    sqft: "3,935 - 7,310 Sq.ft",
    status: "Ready to Move",
    isNewLaunch: false,
    isFeatured: true,
    isLuxury: true,
    rera: "PRM/KA/RERA/1250/303/PR/171026",
    possession: "Immediate",
    totalUnits: "170 Villas across 51 Acres",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1000",
    gallery: [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600"
    ],
    highlights: ["Designed by award-winning Singapore architects Andy Fisher Workshop", "Private heated swimming pool and elevator", "100,000 sq.ft club for 170 families", "Zero vehicle movement on ground level"],
    amenities: ["100,000 sq.ft Club", "Private Elevators", "Private Heated Pools", "Banqueting Hall", "Spa & Wellness", "Clay Tennis Courts"]
  },
  {
    id: "total-environment-quiet-earth",
    name: "In That Quiet Earth",
    builder: "Total Environment",
    builderLogo: "🌱",
    type: "Apartment",
    locality: "Hennur Main Road",
    zone: "North Bangalore",
    location: "Hennur - Bagalur Road, Bangalore",
    price: "₹1.85 Cr Onwards",
    priceNum: 18500000,
    pricePerSqft: "₹8,900 / sq.ft",
    bhk: "3 & 4 BHK Earth Homes",
    sqft: "2,300 - 3,400 Sq.ft",
    status: "Under Construction",
    isNewLaunch: false,
    isFeatured: true,
    isLuxury: true,
    rera: "PRM/KA/RERA/1251/446/PR/180519",
    possession: "Late 2026",
    totalUnits: "560 Homes across 15 Acres",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200"
    ],
    highlights: ["Private terrace garden in every home", "Exposed wire-cut brick masonry", "Handcrafted natural wood finishes", "Extensive green courtyards"],
    amenities: ["Heated Swimming Pool", "Cafeteria", "Squash Courts", "Billiards", "Library", "Children play arena", "Landscape Courtyard"]
  }
];

export const STORAGE_KEY = "oshn_custom_properties";

// Export reactive live array that starts with initial properties
export const propertiesData = [...initialProperties];

// Hydrate from localStorage on client-side
if (typeof window !== "undefined") {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        propertiesData.splice(0, propertiesData.length, ...parsed);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProperties));
      }
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProperties));
    }
  } catch (err) {
    console.warn("Storage hydration error:", err);
  }
}

export const getStoredProperties = () => {
  if (typeof window === "undefined") return propertiesData;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Error reading stored properties:", e);
  }
  return propertiesData;
};

export const saveStoredProperties = (newList) => {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
    } catch (e) {
      console.warn("Error saving properties:", e);
    }
    // Update live array in place
    propertiesData.splice(0, propertiesData.length, ...newList);
    window.dispatchEvent(new Event("oshn_properties_updated"));
  }
};

export const addCustomProperty = (newProp) => {
  const current = getStoredProperties();
  const updated = [newProp, ...current];
  saveStoredProperties(updated);
  return updated;
};

export const updateCustomProperty = (id, updatedFields) => {
  const current = getStoredProperties();
  const updated = current.map((p) => (p.id === id ? { ...p, ...updatedFields } : p));
  saveStoredProperties(updated);
  return updated;
};

export const deleteCustomProperty = (id) => {
  const current = getStoredProperties();
  const updated = current.filter((p) => p.id !== id);
  saveStoredProperties(updated);
  return updated;
};

export const resetPropertiesToDefault = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
  saveStoredProperties(initialProperties);
  return initialProperties;
};
