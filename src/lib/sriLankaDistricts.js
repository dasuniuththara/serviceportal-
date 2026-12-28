// Master Sri Lanka 25 Districts, Cities, Coordinates & Geospatial Route Optimizer

export const SRI_LANKA_DISTRICTS_AND_CITIES = {
  Colombo: ["Colombo 01", "Colombo 02", "Colombo 03", "Colombo 04", "Colombo 05", "Colombo 06", "Colombo 07", "Colombo 08", "Colombo 09", "Colombo 10", "Dehiwala", "Nugegoda", "Maharagama", "Battaramulla", "Malabe", "Kaduwela", "Homagama", "Moratuwa", "Piliyandala", "Avissawella", "Padukka", "Rajagiriya", "Kottawa"],
  Gampaha: ["Gampaha", "Negombo", "Wattala", "Ja-Ela", "Kiribathgoda", "Kelaniya", "Kadawatha", "Minuwangoda", "Veyangoda", "Nittambuwa", "Ragama", "Kandana", "Mirigama", "Divulapitiya"],
  Kalutara: ["Kalutara", "Panadura", "Horana", "Beruwala", "Aluthgama", "Matugama", "Bandaragama", "Wadduwa", "Ingiriya"],
  Kandy: ["Kandy", "Peradeniya", "Katugastota", "Gampola", "Nawalapitiya", "Kundasale", "Akurana", "Kadugannawa", "Digana", "Teldeniya", "Pilimathalawa", "Gelioya"],
  Matale: ["Matale", "Dambulla", "Galewela", "Ukuwela", "Naula"],
  "Nuwara Eliya": ["Nuwara Eliya", "Hatton", "Ginigathena", "Talawakele", "Rikillagaskada", "Walapane"],
  Galle: ["Galle", "Karapitiya", "Ambalangoda", "Hikkaduwa", "Elpitiya", "Baddegama", "Ahangama", "Batapola", "Yakkalamulla"],
  Matara: ["Matara", "Weligama", "Akuressa", "Dikwella", "Hakmana", "Deniyaya", "Kamburupitiya"],
  Hambantota: ["Hambantota", "Tangalle", "Tissamaharama", "Ambalantota", "Beliatta", "Walasmulla", "Weeraketiya", "Sooriyawewa"],
  Jaffna: ["Jaffna", "Nallur", "Chavakachcheri", "Chunnakam", "Tellippalai", "Point Pedro"],
  Kilinochchi: ["Kilinochchi", "Pallai", "Paranthan"],
  Mannar: ["Mannar", "Murunkan", "Nanattan"],
  Vavuniya: ["Vavuniya", "Cheddikulam"],
  Mullaitivu: ["Mullaitivu", "Puthukkudiyiruppu"],
  Batticaloa: ["Batticaloa", "Kattankudy", "Eravur", "Valaichchenai", "Chenkalady"],
  Ampara: ["Ampara", "Kalmunai", "Sammanthurai", "Akkaraipattu", "Sainthamaruthu", "Dehiattakandiya", "Uhana"],
  Trincomalee: ["Trincomalee", "Kinniya", "Mutur", "Kantale"],
  Kurunegala: ["Kurunegala", "Kuliyapitiya", "Narammala", "Giriulla", "Wariyapola", "Pannala", "Alawwa", "Nikaweratiya", "Ibbagamuwa", "Polgahawela", "Hettipola"],
  Puttalam: ["Puttalam", "Chilaw", "Wennappuwa", "Marawila", "Anamaduwa", "Kalpitiya"],
  Anuradhapura: ["Anuradhapura", "Kekirawa", "Medawachchiya", "Mihintale", "Thambuttegama", "Kahatagasdigiliya"],
  Polonnaruwa: ["Polonnaruwa", "Kaduruwela", "Hingurakgoda", "Medirigiriya"],
  Badulla: ["Badulla", "Bandarawela", "Haputale", "Mahiyanganaya", "Welimada", "Passara", "Girandurukotte"],
  Monaragala: ["Monaragala", "Wellawaya", "Bibile", "Buttala", "Kataragama", "Siyambalanduwa"],
  Ratnapura: ["Ratnapura", "Balangoda", "Embilipitiya", "Eheliyagoda", "Kuruwita", "Kahawatta", "Godakawela"],
  Kegalle: ["Kegalle", "Mawanella", "Warakapola", "Rambukkana", "Ruwanwella", "Hemmathagama"]
};

export const ALL_SRI_LANKA_DISTRICTS = Object.keys(SRI_LANKA_DISTRICTS_AND_CITIES).sort();

export const DISTRICT_COORDINATES = {
  Colombo: { lat: 6.9271, lng: 79.8612 },
  Gampaha: { lat: 7.0840, lng: 79.9943 },
  Kalutara: { lat: 6.5854, lng: 79.9607 },
  Kandy: { lat: 7.2906, lng: 80.6337 },
  Matale: { lat: 7.4675, lng: 80.6234 },
  "Nuwara Eliya": { lat: 6.9497, lng: 80.7891 },
  Galle: { lat: 6.0535, lng: 80.2210 },
  Matara: { lat: 5.9549, lng: 80.5550 },
  Hambantota: { lat: 6.1429, lng: 81.1212 },
  Jaffna: { lat: 9.6615, lng: 80.0255 },
  Kilinochchi: { lat: 9.3803, lng: 80.3770 },
  Mannar: { lat: 8.9810, lng: 79.9044 },
  Vavuniya: { lat: 8.7542, lng: 80.4982 },
  Mullaitivu: { lat: 9.2671, lng: 80.8142 },
  Batticaloa: { lat: 7.7310, lng: 81.6747 },
  Ampara: { lat: 7.2912, lng: 81.6724 },
  Trincomalee: { lat: 8.5874, lng: 81.2152 },
  Kurunegala: { lat: 7.4863, lng: 80.3623 },
  Puttalam: { lat: 8.0408, lng: 79.8394 },
  Anuradhapura: { lat: 8.3114, lng: 80.4037 },
  Polonnaruwa: { lat: 7.9403, lng: 81.0188 },
  Badulla: { lat: 6.9934, lng: 81.0550 },
  Monaragala: { lat: 6.8728, lng: 81.3507 },
  Ratnapura: { lat: 6.6828, lng: 80.3992 },
  Kegalle: { lat: 7.2513, lng: 80.3464 }
};

export function getDefaultCoordsForDistrict(districtName) {
  if (!districtName) return { lat: 6.9271, lng: 79.8612 };
  return DISTRICT_COORDINATES[districtName.trim()] || { lat: 6.9271, lng: 79.8612 };
}

/**
 * Computes Haversine great-circle distance in kilometers between two lat/lng points.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/**
 * Computes an urgency-weighted nearest-neighbor route for field service engineers.
 * @param {{lat: number, lng: number}} origin
 * @param {Array} stops - Facilities with lat, lng, and urgencyScore (higher = more urgent)
 * @param {number} maxStops
 */
export function optimizeServiceRoute(origin, stops, maxStops = 6) {
  if (!origin || !Array.isArray(stops) || stops.length === 0) {
    return { orderedStops: [], totalDistanceKm: 0 };
  }
  const pool = [...stops]
    .filter((s) => Number.isFinite(s.latitude) && Number.isFinite(s.longitude))
    .sort((a, b) => (b.urgencyScore || 0) - (a.urgencyScore || 0))
    .slice(0, Math.max(maxStops * 3, 18));

  const orderedStops = [];
  let curr = { lat: origin.lat, lng: origin.lng };
  let totalDistanceKm = 0;

  while (orderedStops.length < maxStops && pool.length > 0) {
    let bestIdx = 0;
    let bestCost = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const dist = haversineKm(curr.lat, curr.lng, pool[i].latitude, pool[i].longitude);
      const urgencyDiscount = Math.min((pool[i].urgencyScore || 0) * 0.15, 12);
      const cost = Math.max(dist - urgencyDiscount, 0.1);
      if (cost < bestCost) {
        bestCost = cost;
        bestIdx = i;
      }
    }
    const chosen = pool.splice(bestIdx, 1)[0];
    const legKm = haversineKm(curr.lat, curr.lng, chosen.latitude, chosen.longitude);
    totalDistanceKm += legKm;
    orderedStops.push({ ...chosen, legDistanceKm: Number(legKm.toFixed(1)) });
    curr = { lat: chosen.latitude, lng: chosen.longitude };
  }

  return {
    orderedStops,
    totalDistanceKm: Number(totalDistanceKm.toFixed(1))
  };
}