const BEARD_IMAGES = {
  corporate: "/assest/Beards/Oval/oval-corporate.png",
  full: "/assest/Beards/Oval/oval-full%20beard.png",
  goatee: "/assest/Beards/Oval/oval-goatee.png",
  moustache: "/assest/Beards/Oval/oval-mustache.png",
  stubble: "/assest/Beards/Oval/oval-stubble.png",
  vanDyke: "/assest/Beards/Oval/oval-van%20dyke.png",
};

const BASE_GROOMING = {
  Short: [
    "Wash with a gentle beard cleanser two or three times a week, then pat dry rather than rubbing.",
    "Apply a few drops of beard oil while the beard is still slightly damp.",
  ],
  "Short-Medium": [
    "Wash with a gentle beard cleanser two or three times a week and condition the beard edges.",
    "Work beard oil through the beard while it is slightly damp, then comb the growth direction flat.",
  ],
  Medium: [
    "Wash two or three times a week with a beard-specific cleanser and condition the ends.",
    "Work beard oil from the skin outward, then add a small amount of balm to control the shape.",
  ],
  Long: [
    "Wash two or three times a week and condition the beard to soften coarse growth.",
    "Apply oil from the skin outward, then use balm or butter to weight and shape longer sections.",
  ],
};

const BASE_PRODUCTS = {
  Light: ["Beard oil", "Light beard balm"],
  Fine: ["Beard oil", "Light beard balm"],
  Medium: ["Beard oil", "Beard balm", "Beard comb"],
  "Medium-Dense": ["Beard oil", "Beard balm", "Beard comb", "Boar-bristle brush"],
  Dense: ["Beard oil", "Beard balm", "Boar-bristle brush"],
  Coarse: ["Beard oil", "Heavy beard balm", "Boar-bristle brush"],
  Curly: ["Beard oil", "Beard butter", "Detangling comb"],
};

const SHAPE_GUIDANCE = {
  oval:
    "Maintain the face's natural balance rather than adding unnecessary width or length.",
  round:
    "Keep the side volume controlled and use enough chin length to create a stronger vertical line.",
  square:
    "Preserve the natural jawline and avoid heavy bulk at the lower corners.",
  heart:
    "Build balanced fullness through the jaw and chin so the lower face does not look narrow.",
  diamond:
    "Keep the cheekbones from dominating by adding controlled fullness at the jaw and chin.",
  oblong:
    "Avoid extending the chin and add controlled width through the sides.",
};

const BEARD_PROFILES = {
  "Anchor Beard": {
    category: "Carved beard",
    description:
      "A carved beard that traces the jaw and chin with clean cheeks and a defined anchor-like point.",
    cheekCoverage: "Low; clean upper cheeks",
    recommendedLengths: {
      overall: "6–10 mm",
      cheek: "1–2 mm or clean",
      sideburns: "3–5 mm",
      jawline: "6–8 mm",
      chin: "8–10 mm",
      moustache: "4–6 mm",
      outline: "Detached anchor shape with clean cheeks and a defined chin.",
    },
  },
  "Angular Short Boxed Beard": {
    category: "Structured short beard",
    description:
      "A short boxed beard with sharper lower corners for a more structured, angular finish.",
    cheekCoverage: "Medium; defined cheek line",
    recommendedLengths: {
      overall: "4–7 mm",
      cheek: "3–5 mm",
      sideburns: "3–5 mm",
      jawline: "5–7 mm",
      chin: "5–7 mm",
      moustache: "3–5 mm",
      outline: "Angular boxed edge with a slightly tapered lower corner.",
    },
  },
  "Circle Beard": {
    category: "Carved beard",
    description:
      "A rounded goatee-and-moustache ring that frames the mouth while keeping the cheeks clean.",
    cheekCoverage: "Clean cheeks; coverage around the mouth and chin",
    recommendedLengths: {
      overall: "4–7 mm",
      cheek: "Clean",
      sideburns: "2–4 mm",
      jawline: "4–6 mm",
      chin: "5–7 mm",
      moustache: "4–6 mm",
      outline: "Rounded goatee-and-moustache ring with clean cheeks.",
    },
  },
  "Corporate Beard": {
    category: "Structured medium beard",
    description:
      "A neat, medium-short beard with a controlled outline and a professional finish.",
    cheekCoverage: "Medium; neat cheek line",
    recommendedLengths: {
      overall: "6–10 mm",
      cheek: "5–7 mm",
      sideburns: "4–6 mm",
      jawline: "7–10 mm",
      chin: "8–10 mm",
      moustache: "4–6 mm",
      outline: "Neat, softly squared business outline.",
    },
  },
  "Ducktail Beard": {
    category: "Sculpted medium beard",
    description:
      "A sculpted beard with fuller cheeks and a pointed chin tail that extends downward.",
    cheekCoverage: "Medium to full cheeks",
    recommendedLengths: {
      overall: "1.5–3 cm",
      cheek: "8–12 mm",
      sideburns: "6–10 mm",
      jawline: "1.5–2 cm",
      chin: "3–4 cm",
      moustache: "6–10 mm",
      outline: "Full cheeks tapering into a pointed, downward chin tail.",
    },
  },
  "Extended Goatee": {
    category: "Carved goatee",
    description:
      "A goatee that extends along the jawline for a fuller lower-face frame.",
    cheekCoverage: "Low to medium; clean upper cheeks",
    recommendedLengths: {
      overall: "8–12 mm",
      cheek: "1–2 mm or clean",
      sideburns: "3–5 mm",
      jawline: "8–10 mm",
      chin: "1.5–2.5 cm",
      moustache: "5–8 mm",
      outline: "Extended goatee with clean cheeks and a lengthened chin.",
    },
  },
  "Full Beard": {
    category: "Full beard",
    description:
      "A complete beard with balanced cheek, jaw, and chin coverage and a softly rounded outline.",
    cheekCoverage: "Full cheek coverage",
    recommendedLengths: {
      overall: "2–3.5 cm",
      cheek: "1.5–2.5 cm",
      sideburns: "1–1.5 cm",
      jawline: "2–3 cm",
      chin: "3–4 cm",
      moustache: "1–1.5 cm",
      outline: "Full, softly rounded outline with balanced cheek and chin volume.",
    },
  },
  "Full Rounded Beard": {
    category: "Full beard",
    description:
      "A full beard shaped with a rounded lower edge to soften angular features.",
    cheekCoverage: "Full cheek coverage",
    recommendedLengths: {
      overall: "2–3 cm",
      cheek: "1.5–2.5 cm",
      sideburns: "1–1.5 cm",
      jawline: "2–3 cm",
      chin: "2.5–3 cm",
      moustache: "1–1.5 cm",
      outline: "Rounded, wide lower silhouette.",
    },
  },
  "Garibaldi Beard": {
    category: "Long full beard",
    description:
      "A long, broad full beard with a natural rounded silhouette and generous chin length.",
    cheekCoverage: "Full, high cheek coverage",
    recommendedLengths: {
      overall: "5–8 cm",
      cheek: "3–5 cm",
      sideburns: "2–3 cm",
      jawline: "5–7 cm",
      chin: "7–9 cm",
      moustache: "2–3 cm",
      outline: "Long, broad, natural rounded beard.",
    },
  },
  "Goatee with Extended Chin": {
    category: "Carved goatee",
    description:
      "A clean-cheek goatee with extra length through the chin for a strong vertical focus.",
    cheekCoverage: "Clean cheeks; jaw and chin coverage",
    recommendedLengths: {
      overall: "8–12 mm",
      cheek: "Clean",
      sideburns: "2–4 mm",
      jawline: "6–10 mm",
      chin: "2–3 cm",
      moustache: "5–8 mm",
      outline: "Clean cheeks with a narrow, extended chin.",
    },
  },
  "Heavy Stubble": {
    category: "Stubble",
    description:
      "A dense, even shadow with softly defined edges and a rugged finish.",
    cheekCoverage: "Medium to full shadow",
    recommendedLengths: {
      overall: "2–4 mm",
      cheek: "2–3 mm",
      sideburns: "2–4 mm",
      jawline: "3–4 mm",
      chin: "3–4 mm",
      moustache: "2–3 mm",
      outline: "Even shadow with softly squared edges.",
    },
  },
  "Light Stubble": {
    category: "Stubble",
    description:
      "A short, natural shadow that adds subtle definition without full coverage.",
    cheekCoverage: "Light to medium shadow",
    recommendedLengths: {
      overall: "1–2.5 mm",
      cheek: "1–2 mm",
      sideburns: "1–2 mm",
      jawline: "1.5–2.5 mm",
      chin: "2–2.5 mm",
      moustache: "1–2 mm",
      outline: "Clean five-o'clock shadow with natural edges.",
    },
  },
  "Medium Full Beard": {
    category: "Full beard",
    description:
      "A medium-length full beard with balanced density and a softly rounded chin.",
    cheekCoverage: "Full cheek coverage",
    recommendedLengths: {
      overall: "1.5–3 cm",
      cheek: "1–2 cm",
      sideburns: "8–12 mm",
      jawline: "1.5–2.5 cm",
      chin: "2.5–3.5 cm",
      moustache: "8–12 mm",
      outline: "Full medium beard with a softly rounded chin.",
    },
  },
  "Mutton Chops": {
    category: "Side beard",
    description:
      "Wide cheek and sideburn pads connected across the jaw with a clean chin and neck.",
    cheekCoverage: "Full side and cheek coverage; clean chin",
    recommendedLengths: {
      overall: "3–6 cm cheek pads",
      cheek: "3–6 cm",
      sideburns: "3–6 cm",
      jawline: "3–5 cm",
      chin: "Clean or 1–2 mm",
      moustache: "1–2 cm or connected",
      outline: "Wide cheek pads with clean chin and neck.",
    },
  },
  "Natural Full Beard": {
    category: "Full beard",
    description:
      "A long, natural full beard with broad sides and a softly rounded chin.",
    cheekCoverage: "Full, high cheek coverage",
    recommendedLengths: {
      overall: "4–6 cm",
      cheek: "3–4.5 cm",
      sideburns: "2–3 cm",
      jawline: "4–5 cm",
      chin: "4–5 cm",
      moustache: "2–3 cm",
      outline: "Wide, natural full shape with rounded chin.",
    },
  },
  "Natural Medium Beard": {
    category: "Natural beard",
    description:
      "A medium-length beard kept close to its natural growth pattern with soft edges.",
    cheekCoverage: "Medium cheek coverage",
    recommendedLengths: {
      overall: "1.5–3 cm",
      cheek: "1–2 cm",
      sideburns: "8–12 mm",
      jawline: "1.5–2.5 cm",
      chin: "2–3 cm",
      moustache: "8–12 mm",
      outline: "Natural medium outline with soft edges.",
    },
  },
  "Natural Short Full Beard": {
    category: "Full beard",
    description:
      "A short full beard with natural edges and comfortable, low-styling coverage.",
    cheekCoverage: "Medium to full cheek coverage",
    recommendedLengths: {
      overall: "1–2 cm",
      cheek: "8–12 mm",
      sideburns: "6–10 mm",
      jawline: "1–1.5 cm",
      chin: "1.5–2 cm",
      moustache: "6–10 mm",
      outline: "Short full beard with natural, unforced edges.",
    },
  },
  "Rounded Full Beard": {
    category: "Full beard",
    description:
      "A full beard with a rounded lower edge and fuller sides for a softer silhouette.",
    cheekCoverage: "Full cheek coverage",
    recommendedLengths: {
      overall: "2–3 cm",
      cheek: "1.5–2.5 cm",
      sideburns: "1–1.5 cm",
      jawline: "2–3 cm",
      chin: "2.5–3 cm",
      moustache: "1–1.5 cm",
      outline: "Rounded lower edge with full sides.",
    },
  },
  "Rounded Short Full Beard": {
    category: "Full beard",
    description:
      "A short full beard shaped with a rounded chin and balanced cheek coverage.",
    cheekCoverage: "Medium cheek coverage",
    recommendedLengths: {
      overall: "1–2 cm",
      cheek: "8–12 mm",
      sideburns: "6–10 mm",
      jawline: "1–1.5 cm",
      chin: "1.5–2 cm",
      moustache: "6–10 mm",
      outline: "Short full beard with a rounded chin.",
    },
  },
  "Short Beard with Full Cheeks": {
    category: "Short beard",
    description:
      "A short beard that keeps the cheeks full while the chin stays compact.",
    cheekCoverage: "Full cheek coverage with compact chin",
    recommendedLengths: {
      overall: "8–12 mm",
      cheek: "8–12 mm",
      sideburns: "6–10 mm",
      jawline: "8–10 mm",
      chin: "1–1.5 cm",
      moustache: "5–8 mm",
      outline: "Wide cheek line with a compact chin.",
    },
  },
  "Short Beard with Natural Moustache": {
    category: "Short beard",
    description:
      "A short beard paired with a fuller natural moustache for a balanced lower face.",
    cheekCoverage: "Medium cheek coverage",
    recommendedLengths: {
      overall: "8–12 mm",
      cheek: "6–10 mm",
      sideburns: "5–8 mm",
      jawline: "8–10 mm",
      chin: "1–1.5 cm",
      moustache: "8–12 mm",
      outline: "Short beard with a fuller natural moustache.",
    },
  },
  "Short Beard with Soft Taper": {
    category: "Short beard",
    description:
      "A short beard that tapers softly from the sideburns toward a slightly fuller chin.",
    cheekCoverage: "Medium cheek coverage",
    recommendedLengths: {
      overall: "6–10 mm",
      cheek: "5–8 mm",
      sideburns: "4–6 mm",
      jawline: "6–10 mm",
      chin: "8–12 mm",
      moustache: "4–6 mm",
      outline: "Soft taper from sideburn to chin.",
    },
  },
  "Short Beard with Tapered Sides": {
    category: "Short beard",
    description:
      "A short beard with close-tapered sides and a controlled, slightly fuller chin.",
    cheekCoverage: "Medium cheek coverage",
    recommendedLengths: {
      overall: "6–10 mm",
      cheek: "5–8 mm",
      sideburns: "4–6 mm",
      jawline: "6–9 mm",
      chin: "8–10 mm",
      moustache: "4–6 mm",
      outline: "Tapered sides with a slightly fuller chin.",
    },
  },
  "Short Boxed Beard": {
    category: "Structured short beard",
    description:
      "A short beard with a softly squared lower edge and a clean, structured outline.",
    cheekCoverage: "Medium cheek coverage",
    recommendedLengths: {
      overall: "4–6 mm",
      cheek: "3–5 mm",
      sideburns: "3–5 mm",
      jawline: "4–6 mm",
      chin: "5–7 mm",
      moustache: "3–5 mm",
      outline: "Softly squared boxed outline.",
    },
  },
  "Short Full Beard with Rounded Chin": {
    category: "Full beard",
    description:
      "A short full beard with rounded chin volume and balanced cheek coverage.",
    cheekCoverage: "Medium to full cheek coverage",
    recommendedLengths: {
      overall: "8–12 mm",
      cheek: "6–10 mm",
      sideburns: "5–8 mm",
      jawline: "8–10 mm",
      chin: "1.2–1.5 cm",
      moustache: "5–8 mm",
      outline: "Short full beard with a rounded chin.",
    },
  },
  "Short Tapered Beard": {
    category: "Short beard",
    description:
      "A short beard with a gentle taper through the sides and a soft chin finish.",
    cheekCoverage: "Medium cheek coverage",
    recommendedLengths: {
      overall: "5–9 mm",
      cheek: "4–7 mm",
      sideburns: "3–5 mm",
      jawline: "5–8 mm",
      chin: "7–10 mm",
      moustache: "3–5 mm",
      outline: "Tapered short beard with a soft chin.",
    },
  },
  "Tapered Full Beard": {
    category: "Full beard",
    description:
      "A full beard with tapered sides and a rounded chin for a controlled silhouette.",
    cheekCoverage: "Full cheek coverage",
    recommendedLengths: {
      overall: "2–3 cm",
      cheek: "1.5–2.5 cm",
      sideburns: "8–12 mm",
      jawline: "2–2.5 cm",
      chin: "2.5–3 cm",
      moustache: "1–1.5 cm",
      outline: "Full beard tapered at the sides with a rounded chin.",
    },
  },
  "Van Dyke Beard": {
    category: "Carved beard",
    description:
      "A detached moustache and pointed goatee with clean cheeks and jaw.",
    cheekCoverage: "Clean cheeks and jaw; isolated moustache and chin",
    recommendedLengths: {
      overall: "1.5–3 cm chin",
      cheek: "Clean",
      sideburns: "Clean",
      jawline: "Clean",
      chin: "2–3 cm",
      moustache: "6–10 mm",
      outline: "Detached moustache and pointed goatee.",
    },
  },
};

const GROWTH_NOTES = {
  "Anchor Beard":
    "Needs dependable chin and jaw growth with a clean cheek area. If connectors or chin density are weak, a goatee or Van Dyke will look more intentional.",
  "Angular Short Boxed Beard":
    "Requires even cheek and jaw coverage to hold sharp corners. If growth is patchy, choose a standard short boxed beard with softer corners or heavy stubble.",
  "Circle Beard":
    "Best with moderate density around the mouth and chin. If the moustache-to-chin connectors are sparse, a detached goatee or Van Dyke is a cleaner alternative.",
  "Corporate Beard":
    "Works best with medium, even density and a controllable cheek line. If growth is thin, a short tapered beard or heavy stubble gives a neater result.",
  "Ducktail Beard":
    "Needs solid cheek and chin length to support the downward tail. If the chin is short or patchy, a rounded full beard or goatee will balance better.",
  "Extended Goatee":
    "Requires connected chin and jaw growth; weak connectors will break the extended line. A standard goatee or circle beard is the safer choice for patchy growth.",
  "Full Beard":
    "Best with full cheek, jaw, and chin coverage. If cheeks are sparse, a short boxed beard or extended goatee keeps the outline intentional.",
  "Full Rounded Beard":
    "Needs enough all-round density to carry a wide rounded shape. If the sides are thin, a short full beard or stubble avoids a hollow outline.",
  "Garibaldi Beard":
    "Requires strong, long growth and patience through the awkward stage. If density is moderate or the chin is short, a medium full beard or tapered full beard is more practical.",
  "Goatee with Extended Chin":
    "Depends on solid chin growth and a neat moustache. If the chin is sparse, a standard goatee or Van Dyke is easier to keep defined.",
  "Heavy Stubble":
    "Works with most growth patterns but needs reasonably even density for a clean shadow. If coverage is patchy, light stubble or a trimmed goatee looks more deliberate.",
  "Light Stubble":
    "Best for even, quick-growing facial hair. If growth is patchy or slow, a clean shave or short goatee avoids an unfinished look.",
  "Medium Full Beard":
    "Needs medium density across the cheeks and jaw. If the cheek line is thin, a short full beard or corporate beard keeps the shape controlled.",
  "Mutton Chops":
    "Requires strong sideburn and cheek growth with a clean chin. If the cheek pads are thin, a short full beard or natural medium beard is more balanced.",
  "Natural Full Beard":
    "Best with dense, long growth that can be shaped without losing body. If the sides are sparse, a tapered full beard or short full beard is more manageable.",
  "Natural Medium Beard":
    "Works with medium density and a natural growth pattern. If the beard is patchy, a short tapered beard or heavy stubble gives a cleaner finish.",
  "Natural Short Full Beard":
    "Needs even short growth across the cheeks and jaw. If coverage is uneven, heavy stubble or a short boxed beard is easier to maintain.",
  "Rounded Full Beard":
    "Requires enough side and chin density to support a rounded outline. If the sides are thin, a shorter full beard or goatee avoids a wiry shape.",
  "Rounded Short Full Beard":
    "Best with medium coverage and a tidy cheek line. If growth is patchy, short stubble or a short tapered beard is more forgiving.",
  "Short Beard with Full Cheeks":
    "Needs reliable cheek coverage; weak cheeks will leave the style looking unfinished. A short tapered beard or goatee shifts attention to stronger areas.",
  "Short Beard with Natural Moustache":
    "Works with moderate beard density and a fuller moustache. If the moustache is thin, a short boxed beard without a prominent moustache is more balanced.",
  "Short Beard with Soft Taper":
    "Best with even growth from sideburn to chin. If the sides are patchy, a short boxed beard or heavy stubble keeps the taper clean.",
  "Short Beard with Tapered Sides":
    "Requires enough cheek and jaw density for the taper to read clearly. If the sides are thin, a short goatee or heavy stubble is a safer choice.",
  "Short Boxed Beard":
    "Needs reasonably even cheek and jaw coverage to hold the boxed outline. If growth is patchy, heavy stubble or a short tapered beard is more forgiving.",
  "Short Full Beard with Rounded Chin":
    "Best with medium to full coverage and a fuller chin. If the chin is weak, a short boxed beard or extended goatee adds definition without overbuilding.",
  "Short Tapered Beard":
    "Works with most growth patterns, but the taper needs enough side density to look intentional. If the cheeks are sparse, heavy stubble or a goatee is cleaner.",
  "Tapered Full Beard":
    "Needs medium to full density with controllable side length. If the sides are thin, a short full beard or corporate beard is more balanced.",
  "Van Dyke Beard":
    "Requires strong chin and moustache growth with clean cheeks and jaw. If the chin is patchy, a circle beard or standard goatee is a more reliable alternative.",
};

function makeBeard(entry) {
  const profile = BEARD_PROFILES[entry.name] || {};
  const shape = entry.faceShapes[0];
  const instructions = {
    ...entry.barberInstructions,
    finalDetailing:
      entry.barberInstructions.finalDetailing ||
      `Check the outline from the front and both sides, remove any stray hairs, and confirm the left and right sides match. ${entry.careNote}`,
  };
  return {
    ...entry,
    type: "beard",
    category: entry.category || profile.category || "Beard style",
    description:
      entry.description ||
      profile.description ||
      entry.whyItSuits.split(". ")[0] + ".",
    compatibility: entry.compatibility || "Face-Shape Match",
    cut: entry.cut || instructions.overallLength,
    blend: entry.blend || instructions.blending,
    upkeep: entry.upkeep || `${entry.trimmingFrequency}.`,
    recommendedLengths:
      entry.recommendedLengths || profile.recommendedLengths || {},
    cheekCoverage:
      entry.cheekCoverage || profile.cheekCoverage || "Depends on natural growth",
    faceShapeAdvice:
      entry.faceShapeAdvice ||
      `${SHAPE_GUIDANCE[shape] || "Adapt the shape to your natural growth."} ${instructions.jawline}`,
    growthNote:
      entry.growthNote ||
      GROWTH_NOTES[entry.name] ||
      "Check that your growth density can support this outline; if not, ask your barber for a lower-maintenance alternative.",
    barberInstructions: instructions,
    products:
      entry.products || BASE_PRODUCTS[entry.beardDensity] || ["Beard oil", "Beard balm"],
    groomingTips:
      entry.groomingTips ||
      [...(BASE_GROOMING[entry.beardLength] || BASE_GROOMING.Medium), entry.careNote].filter(
        Boolean,
      ),
  };
}

export const beardRecommendations = [
  // OVAL FACE
  makeBeard({
    id: "oval-short-boxed",
    name: "Short Boxed Beard",
    faceShapes: ["oval"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short boxed beard follows the oval face's natural balance without adding unnecessary length. The squared lower edge gives the jawline a little more definition, while the compact sides keep the cheek width and chin length proportionate. It is a strong choice for medium or dense growth because the shape stays clean as it fills in.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the beard at roughly 4–6 mm overall, with the chin only slightly fuller than the sides.",
      cheekLine:
        "Carve a low, natural cheek line and avoid taking it too high, which would make the face look longer.",
      neckline:
        "Set the neckline one finger above the Adam's apple and follow the jaw shape rather than cutting a straight line.",
      sideburns:
        "Trim the sideburns to meet the haircut cleanly and taper them into the beard without a heavy step.",
      jawline:
        "Square the lower edge softly so the jaw looks defined but not artificially sharp.",
      chin:
        "Leave the chin about 1–2 mm longer than the sides and round the corners slightly.",
      moustache:
        "Trim the moustache just above the upper lip and keep the ends neat without cutting into the centre.",
      fade:
        "Use a low taper at the sideburns and neckline; the beard should stay solid through the jaw.",
      blending:
        "Blend the cheek, sideburn, and neckline transitions so the beard reads as one controlled shape.",
    },
    careNote:
      "Comb the beard downward after oiling and check the cheek line weekly so the boxed shape stays crisp.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "oval-corporate",
    name: "Corporate Beard",
    faceShapes: ["oval"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "The corporate beard adds a neat, professional frame to an oval face without hiding its balanced proportions. Its medium-short length sharpens the jaw and chin while keeping the cheeks clean, so the face still looks open and symmetrical. Straight, wavy, or coarse growth works well because the shape is controlled rather than overly sculpted.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Coarse"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Leave 6–10 mm overall, keeping the density even from the sideburns to the chin.",
      cheekLine:
        "Use a low natural cheek line that follows the upper jaw, with no hard or over-high edge.",
      neckline:
        "Define the neckline just above the Adam's apple and clean the area below it.",
      sideburns:
        "Blend the sideburns into the haircut and keep them slightly shorter than the jaw length.",
      jawline:
        "Follow the jaw with a clean, softly squared edge that adds structure without widening the face.",
      chin:
        "Keep the chin even with the jaw or 1 mm fuller for a subtle front-facing weight.",
      moustache:
        "Trim the moustache to the lip line and keep the ends tidy with a small pair of scissors.",
      fade:
        "Use a low fade or taper at the sideburns only; avoid exposing too much skin on the cheeks.",
      blending:
        "Brush the beard forward and blend the cheek and neckline edges with a trimmer or scissors.",
    },
    careNote:
      "A light balm is enough to keep the corporate shape neat; avoid heavy wax that makes the beard look painted on.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "oval-heavy-stubble",
    name: "Heavy Stubble",
    faceShapes: ["oval"],
    imageUrl: BEARD_IMAGES.stubble,
    whyItSuits:
      "Heavy stubble gives an oval face a rugged shadow without covering its balanced structure. The extra density around the jaw and chin adds a subtle masculine edge, while the short length keeps the cheeks and neck clean. It suits dense or coarse growth best because the stubble looks intentional rather than patchy.",
    beardLength: "Short",
    beardDensity: "Dense",
    beardTypes: ["Straight", "Coarse", "Dense"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep the stubble at 3–5 mm and maintain the same length across the cheeks, jaw, and chin.",
      cheekLine:
        "Let the upper cheek fade naturally rather than carving a hard line.",
      neckline:
        "Clean the neck below the jaw and leave the stubble just above the neckline.",
      sideburns:
        "Keep the sideburns short and blended into the haircut.",
      jawline:
        "Follow the jaw shape with an even shadow and avoid squaring the edges too sharply.",
      chin:
        "Leave the chin at the same length as the jaw or 1 mm fuller for a natural front.",
      moustache:
        "Trim the moustache to 3 mm and keep it off the lip line.",
      fade:
        "No skin fade is needed; a soft neckline clean-up is enough.",
      blending:
        "Use a single guard length or freehand trimmer to keep the whole beard even.",
    },
    careNote:
      "A few drops of oil and a quick brush are enough; heavy balm would make short stubble look greasy.",
    trimmingFrequency: "Every 4–7 days",
  }),
  makeBeard({
    id: "oval-full-beard",
    name: "Full Beard",
    faceShapes: ["oval"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "An oval face can carry a full beard because its balanced proportions leave room for length without distortion. The full shape adds weight to the jaw and chin, frames the mouth, and keeps the cheeks in proportion. It works best with dense, wavy, or coarse growth that can fill the sides evenly.",
    beardLength: "Long",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 2–4 cm overall, with the chin a little longer than the sides.",
      cheekLine:
        "Set a high natural cheek line that follows the beard's strongest growth.",
      neckline:
        "Define the neckline one finger above the Adam's apple and keep the area below clean.",
      sideburns:
        "Connect the sideburns fully into the beard and taper the top edge into the haircut.",
      jawline:
        "Shape the jaw with a soft, full line rather than cutting tight corners.",
      chin:
        "Leave the chin 3–4 cm long and round the front so the beard hangs naturally.",
      moustache:
        "Train the moustache to the sides and trim only the hairs that cross the lip line.",
      fade:
        "Use a gentle side taper instead of a skin fade to keep the full beard balanced.",
      blending:
        "Brush the beard outward and trim the silhouette from the cheeks to the chin.",
    },
    careNote:
      "Use a boar-bristle brush daily and trim the outline only after the beard is completely dry.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "oval-ducktail",
    name: "Ducktail Beard",
    faceShapes: ["oval"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "The ducktail beard concentrates length at the chin and keeps the cheeks shorter, which adds a controlled point to an oval face without overwhelming its natural balance. It draws the eye down the centre of the face and gives the jaw a sharper finish. Medium or dense growth with some wave is ideal for creating the tapered tail.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Wavy", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 2–3 cm at the chin and shorten gradually toward the cheeks and sideburns.",
      cheekLine:
        "Keep the cheek line natural and slightly lower than a full beard.",
      neckline:
        "Clean the neckline just above the Adam's apple and taper the underside of the chin.",
      sideburns:
        "Keep the sideburns short so the ducktail stays the focal point.",
      jawline:
        "Taper the jaw toward the chin so the beard narrows instead of widening.",
      chin:
        "Leave the chin 2.5–3.5 cm and shape it into a soft downward point.",
      moustache:
        "Keep the moustache medium length and trim it away from the lip corners.",
      fade:
        "Use a low taper through the sideburns and keep the cheeks light.",
      blending:
        "Blend the cheek and jaw sections into the longer chin with scissors, not a hard line.",
    },
    careNote:
      "Comb the chin length downward and use a small amount of balm to keep the tail pointed.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "oval-van-dyke",
    name: "Van Dyke Beard",
    faceShapes: ["oval"],
    imageUrl: BEARD_IMAGES.vanDyke,
    whyItSuits:
      "A Van Dyke separates the moustache from a shaped chin beard, creating clean vertical lines that suit an oval face. It adds definition to the chin without widening the cheeks, and the disconnected shape keeps the face looking open. It works best with medium growth and a moustache that can be trained away from the lip.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the chin beard at 1.5–2.5 cm and trim the moustache separately.",
      cheekLine:
        "Keep the cheeks clean-shaven and leave no stray hairs between the moustache and chin.",
      neckline:
        "Clean the neck and under-chin area so the goatee sits separately.",
      sideburns:
        "Trim the sideburns short or clean and avoid connecting them to the chin beard.",
      jawline:
        "Keep the jaw clean-shaven and shape the chin beard into a neat point.",
      chin:
        "Leave the chin beard 1.5–2.5 cm long and taper it toward the bottom.",
      moustache:
        "Trim the moustache above the lip and train the ends outward; do not connect it to the chin.",
      fade:
        "No beard fade is needed; keep the edges crisp with a trimmer.",
      blending:
        "Finish the chin point with scissors and keep the moustache and chin edges symmetrical.",
    },
    careNote:
      "Use a small brush for the moustache and chin separately, and check both sides in a mirror for symmetry.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "oval-anchor",
    name: "Anchor Beard",
    faceShapes: ["oval"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "The anchor beard follows the jaw and chin with a narrow outline, giving an oval face a crisp architectural finish. It defines the chin without adding much width, and the connected moustache keeps the mouth framed. It is best for medium growth that can hold a clean outline around the jaw and chin.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the beard at 3–5 mm with the chin outline slightly fuller than the jaw.",
      cheekLine:
        "Keep the cheeks clean and shape the top edge into a narrow anchor outline.",
      neckline:
        "Clean the neckline below the jaw and keep the underside of the anchor tight.",
      sideburns:
        "Keep the sideburns short and disconnected from the anchor if the growth allows.",
      jawline:
        "Follow the jaw with a narrow strip of beard and taper the ends toward the chin.",
      chin:
        "Leave the chin 5–8 mm and shape it into a soft point.",
      moustache:
        "Connect the moustache to the chin outline and trim it at the lip line.",
      fade:
        "Use a low taper at the edges only; keep the anchor line visible.",
      blending:
        "Use a trimmer to keep both sides of the anchor symmetrical and finish with scissors.",
    },
    careNote:
      "Use a precision trimmer for the cheek and neck edges and avoid over-oiling the narrow anchor shape.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "oval-light-stubble",
    name: "Light Stubble",
    faceShapes: ["oval"],
    imageUrl: BEARD_IMAGES.stubble,
    whyItSuits:
      "Light stubble is a low-commitment way to add a subtle shadow to an oval face without changing its proportions. It gives the jaw a little texture while keeping the cheeks and neck clean, and it flatters fine or lighter growth that would look patchy at longer lengths. The result is relaxed rather than heavily styled.",
    beardLength: "Short",
    beardDensity: "Light",
    beardTypes: ["Fine", "Straight", "Light Growth"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep the stubble at 1–3 mm and trim it evenly across the cheeks, jaw, and chin.",
      cheekLine:
        "Let the cheek line fade naturally with no hard outline.",
      neckline:
        "Clean the lower neck and keep the stubble above the natural jaw shadow.",
      sideburns:
        "Trim the sideburns to about 2 mm and blend them into the hairline.",
      jawline:
        "Follow the jaw with an even shadow and avoid sculpting sharp corners.",
      chin:
        "Keep the chin at 2 mm so it does not overpower the rest of the stubble.",
      moustache:
        "Trim the moustache to 2 mm and keep it off the lip.",
      fade:
        "No fade is required; a simple neck clean-up keeps it tidy.",
      blending:
        "Use one short guard setting across the beard and check the neckline in natural light.",
    },
    careNote:
      "Light stubble needs very little product; a small amount of oil keeps the skin comfortable under the hair.",
    trimmingFrequency: "Every 3–5 days",
  }),

  // ROUND FACE
  makeBeard({
    id: "round-ducktail",
    name: "Ducktail Beard",
    faceShapes: ["round"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "The ducktail beard lengthens the lower face with a pointed chin, which helps balance rounder cheeks. Keeping the sides short and the chin longer prevents the face from looking wider. Medium or dense growth with some wave gives the tail enough structure to hold its shape.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Wavy", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the cheeks at 3–5 mm and build the chin to 2.5–3.5 cm.",
      cheekLine:
        "Keep the cheek line natural and avoid adding width at the upper cheeks.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside of the chin.",
      sideburns:
        "Keep the sideburns short and close to the head.",
      jawline:
        "Taper the jaw inward toward the chin so the face does not look wider.",
      chin:
        "Leave the chin 2.5–3.5 cm and shape it into a soft downward point.",
      moustache:
        "Keep the moustache trimmed above the lip and narrow at the corners.",
      fade:
        "Use a low fade or taper on the sides to remove bulk.",
      blending:
        "Blend the short cheeks into the longer chin with scissors and keep the outline narrow.",
    },
    careNote:
      "Brush the chin downward and avoid applying heavy product to the sides, which should stay light.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "round-extended-goatee",
    name: "Extended Goatee",
    faceShapes: ["round"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "An extended goatee draws the eye down the centre of a round face and adds length to the chin without widening the cheeks. The clean sides keep the face looking narrower, while the fuller chin gives the jaw a more angular finish. It suits medium growth and a moustache that connects cleanly to the chin.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the chin beard 1.5–2.5 cm and trim the cheeks and jaw sides short.",
      cheekLine:
        "Keep the cheeks clean-shaven and stop the beard at the natural jaw angle.",
      neckline:
        "Define the neckline above the Adam's apple and clean the area below.",
      sideburns:
        "Trim the sideburns short and keep them disconnected from the goatee.",
      jawline:
        "Keep the jaw sides clean and narrow the beard toward the chin.",
      chin:
        "Extend the chin 2–2.5 cm downward and taper the end.",
      moustache:
        "Connect the moustache to the chin and trim it away from the lip.",
      fade:
        "No fade is required; keep the goatee edges clean with a trimmer.",
      blending:
        "Blend the moustache into the chin beard and keep both sides symmetrical.",
    },
    careNote:
      "Use a small comb for the chin and a trimmer for the cheek edges; check the extension in profile.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "round-angular-short-boxed",
    name: "Angular Short Boxed Beard",
    faceShapes: ["round"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "An angular short boxed beard creates straight edges and a firmer jaw, which contrasts with the softness of a round face. The compact length keeps the cheeks from looking fuller, while the squared chin adds direction. It works well for straight or dense growth that can hold a defined shape.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Dense", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 4–6 mm overall and maintain a slightly stronger line through the jaw.",
      cheekLine:
        "Carve a low, straight cheek line that angles toward the sideburn.",
      neckline:
        "Set the neckline above the Adam's apple with a clean, slightly squared finish.",
      sideburns:
        "Keep the sideburns short and blend them into the angular jaw.",
      jawline:
        "Square the jaw corners softly and avoid rounding the beard too much.",
      chin:
        "Leave the chin 5–6 mm and flatten the front edge into a controlled square.",
      moustache:
        "Trim the moustache to the lip line and keep the ends clean.",
      fade:
        "Use a low taper on the sideburns and neckline to keep the shape tight.",
      blending:
        "Blend the cheek line into the jaw with a trimmer and finish the corners with scissors.",
    },
    careNote:
      "Brush the beard flat and use a light balm; too much product will soften the angular outline.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "round-anchor",
    name: "Anchor Beard",
    faceShapes: ["round"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "The anchor beard narrows the beard toward the chin and keeps the cheeks clean, which helps a round face look longer and more structured. The outline frames the jaw and adds a controlled point without adding width. It suits medium growth that can hold a clean cheek and neck edge.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the anchor at 3–5 mm with a slightly fuller chin outline.",
      cheekLine:
        "Keep the cheeks clean and cut a narrow anchor line along the jaw.",
      neckline:
        "Clean the neckline above the Adam's apple and keep the underside tight.",
      sideburns:
        "Keep the sideburns short and disconnected from the anchor.",
      jawline:
        "Follow the jaw with a narrow strip and taper it toward the chin.",
      chin:
        "Leave the chin 5–8 mm and shape a soft point.",
      moustache:
        "Connect the moustache to the chin outline and trim it at the lip.",
      fade:
        "Use a low taper at the sideburn and neck edges only.",
      blending:
        "Keep both sides symmetrical and use scissors to refine the chin point.",
    },
    careNote:
      "A precision trimmer is more useful than a guard here; keep the neck and cheek edges sharp.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "round-tapered-full",
    name: "Tapered Full Beard",
    faceShapes: ["round"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A tapered full beard keeps volume at the chin while taking weight off the sides, which gives a round face more length and less width. The fuller chin draws the eye downward, and the tapered cheeks keep the face from looking circular. Dense or coarse growth gives the taper enough substance to look intentional.",
    beardLength: "Medium",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 2–3 cm at the chin and taper the sides to roughly 6–10 mm.",
      cheekLine:
        "Keep the upper cheek line natural and avoid a wide, high cheek beard.",
      neckline:
        "Clean the neckline one finger above the Adam's apple and taper the underside.",
      sideburns:
        "Blend the sideburns into the haircut and keep them shorter than the jaw.",
      jawline:
        "Taper the jaw toward the chin so the widest point is at the mouth, not the cheeks.",
      chin:
        "Leave the chin 2–3 cm and round it slightly.",
      moustache:
        "Trim the moustache away from the lip and keep the ends narrow.",
      fade:
        "Use a low-to-mid taper on the sides and keep the chin full.",
      blending:
        "Blend the short sides into the longer chin with scissors and keep the silhouette narrow.",
    },
    careNote:
      "Brush the beard toward the chin and use balm mainly on the longer front section.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "round-van-dyke",
    name: "Van Dyke Beard",
    faceShapes: ["round"],
    imageUrl: BEARD_IMAGES.vanDyke,
    whyItSuits:
      "A Van Dyke creates a strong vertical line from the moustache to the chin, which helps a round face look longer. Keeping the cheeks clean removes width, while the pointed chin adds a sharper finish. It works best with medium growth and a moustache that can be shaped neatly.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the chin beard 1.5–2.5 cm and trim the moustache separately.",
      cheekLine:
        "Keep the cheeks clean-shaven and remove any hair between the moustache and chin.",
      neckline:
        "Clean the neck and under-chin area so the goatee sits separately.",
      sideburns:
        "Trim the sideburns short and keep them disconnected.",
      jawline:
        "Keep the jaw clean and narrow the chin beard into a point.",
      chin:
        "Shape the chin 1.5–2.5 cm long and taper the bottom.",
      moustache:
        "Trim the moustache above the lip and train the ends outward.",
      fade:
        "No beard fade is needed; keep the edges crisp.",
      blending:
        "Finish the chin point with scissors and keep the moustache symmetrical.",
    },
    careNote:
      "Use a small brush for the moustache and chin and check the profile so the chin point does not look too long.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "round-extended-chin-goatee",
    name: "Goatee with Extended Chin",
    faceShapes: ["round"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "A goatee with an extended chin adds length at the bottom of a round face while keeping the cheeks clean. The narrow shape narrows the lower face visually and gives the jaw a more defined endpoint. It is best for medium growth and a chin beard that can be shaped into a soft point.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the chin beard 2–3 cm and taper the sides into a narrow goatee.",
      cheekLine:
        "Keep the cheeks clean and avoid widening the goatee toward the jaw.",
      neckline:
        "Define the neckline above the Adam's apple and clean below it.",
      sideburns:
        "Keep the sideburns short or clean and disconnected.",
      jawline:
        "Keep the jaw sides clean and taper the beard toward the extended chin.",
      chin:
        "Extend the chin 2–3 cm downward and finish with a soft point.",
      moustache:
        "Connect the moustache to the chin and trim it above the lip.",
      fade:
        "No fade is required; keep the edges neat with a trimmer.",
      blending:
        "Blend the moustache into the chin and keep the extension straight in profile.",
    },
    careNote:
      "Comb the chin downward and use a small amount of balm to keep the extension pointed rather than bushy.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "round-tapered-sides",
    name: "Short Beard with Tapered Sides",
    faceShapes: ["round"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short beard with tapered sides takes bulk away from the cheeks while leaving enough chin coverage to give a round face shape. The taper narrows the face at the sides, and the slightly fuller chin adds length. It suits medium growth and is easy to maintain because the outline stays close to the jaw.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Medium Density"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep the sides at 3–5 mm and the chin around 6–10 mm.",
      cheekLine:
        "Use a low natural cheek line and keep the upper cheeks light.",
      neckline:
        "Clean the neckline above the Adam's apple and follow the jaw.",
      sideburns:
        "Taper the sideburns into the haircut and keep them short.",
      jawline:
        "Taper the jaw toward the chin and avoid adding width at the corners.",
      chin:
        "Leave the chin slightly fuller and round the front edge.",
      moustache:
        "Trim the moustache above the lip and keep the ends neat.",
      fade:
        "Use a low taper on the sides to create the narrow silhouette.",
      blending:
        "Blend the sides into the chin with scissors and keep the neckline clean.",
    },
    careNote:
      "Brush the sides flat and apply balm mainly to the chin so the taper stays light.",
    trimmingFrequency: "Every 1–2 weeks",
  }),

  // SQUARE FACE
  makeBeard({
    id: "square-short-boxed",
    name: "Short Boxed Beard",
    faceShapes: ["square"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short boxed beard follows the strong lines of a square face without exaggerating them. The compact length adds definition to the jaw, while the softly squared chin keeps the face looking balanced rather than boxy. It works well for straight or dense growth that holds a clean outline.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Dense", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 4–6 mm overall with the chin only slightly fuller than the jaw.",
      cheekLine:
        "Keep a low natural cheek line and avoid making the upper cheeks too wide.",
      neckline:
        "Set the neckline one finger above the Adam's apple and follow the jaw.",
      sideburns:
        "Trim the sideburns into the haircut and keep the transition soft.",
      jawline:
        "Follow the jaw with a soft square edge rather than a hard right angle.",
      chin:
        "Leave the chin 5–6 mm and round the corners slightly.",
      moustache:
        "Trim the moustache above the lip and keep the ends tidy.",
      fade:
        "Use a low taper at the sideburns and neckline.",
      blending:
        "Blend the cheek and jaw edges so the beard supports the jaw without looking severe.",
    },
    careNote:
      "Brush the beard down and check the chin corners in the mirror; a little rounding keeps the shape modern.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "square-heavy-stubble",
    name: "Heavy Stubble",
    faceShapes: ["square"],
    imageUrl: BEARD_IMAGES.stubble,
    whyItSuits:
      "Heavy stubble softens the sharp corners of a square face while keeping its strong jaw visible. The short shadow adds texture without covering the natural structure, and it is easy to maintain. Dense or coarse growth gives the stubble the even coverage needed for a deliberate look.",
    beardLength: "Short",
    beardDensity: "Dense",
    beardTypes: ["Straight", "Coarse", "Dense"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep 3–5 mm across the beard and avoid leaving longer patches on the jaw.",
      cheekLine:
        "Let the cheek line fade naturally and avoid carving a hard edge.",
      neckline:
        "Clean the neck below the jaw and keep the stubble above the neckline.",
      sideburns:
        "Keep the sideburns short and blended.",
      jawline:
        "Follow the jaw with an even shadow and soften the corners slightly.",
      chin:
        "Keep the chin at 4 mm so the front stays balanced.",
      moustache:
        "Trim the moustache to 3 mm and keep it off the lip.",
      fade:
        "No fade is required; a neck clean-up is enough.",
      blending:
        "Use one guard length across the beard and check the jawline for uneven patches.",
    },
    careNote:
      "A light oil and a quick brush keep the stubble comfortable; avoid heavy balm on a square jaw.",
    trimmingFrequency: "Every 4–7 days",
  }),
  makeBeard({
    id: "square-corporate",
    name: "Corporate Beard",
    faceShapes: ["square"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A corporate beard gives a square face a clean, professional finish while preserving its natural strength. The medium-short length adds weight to the jaw and chin but keeps the cheeks tidy, so the face looks structured rather than heavy. It suits straight, wavy, or coarse growth that can be kept even.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Coarse"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Leave 6–10 mm overall and keep the density even from cheek to chin.",
      cheekLine:
        "Use a low natural cheek line that follows the jaw without becoming too wide.",
      neckline:
        "Define the neckline above the Adam's apple and clean the area below.",
      sideburns:
        "Blend the sideburns into the haircut and keep them slightly shorter than the jaw.",
      jawline:
        "Keep the jaw clean and softly squared, following the existing structure.",
      chin:
        "Leave the chin even with the jaw or 1 mm fuller.",
      moustache:
        "Trim the moustache at the lip line and keep the ends neat.",
      fade:
        "Use a low taper at the sideburns only.",
      blending:
        "Brush the beard forward and blend the edges with a trimmer.",
    },
    careNote:
      "Use a light balm to keep the corporate shape neat without making the beard look overly styled.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "square-rounded-full",
    name: "Rounded Full Beard",
    faceShapes: ["square"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A rounded full beard softens the hard corners of a square face and adds a fuller, more organic silhouette. The length at the chin and cheeks balances the strong jaw, while the rounded edge prevents the face from looking too angular. Dense or coarse growth is ideal for filling the shape evenly.",
    beardLength: "Medium",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 2–4 cm overall and build a rounded silhouette from cheek to chin.",
      cheekLine:
        "Set a high natural cheek line and round the upper edge.",
      neckline:
        "Clean the neckline one finger above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns into the beard and avoid a hard step.",
      jawline:
        "Round the jawline instead of squaring the corners.",
      chin:
        "Leave the chin 3 cm and round the front edge.",
      moustache:
        "Train the moustache to the sides and trim the lip line.",
      fade:
        "Use a soft side taper rather than a skin fade.",
      blending:
        "Brush the beard outward and trim the silhouette into a smooth curve.",
    },
    careNote:
      "Use a brush to round the beard while it dries and trim only the stray hairs outside the curve.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "square-circle",
    name: "Circle Beard",
    faceShapes: ["square"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "A circle beard combines a moustache and goatee into a rounded frame around the mouth, which softens a square jaw without hiding it. The clean cheeks keep the face open, and the rounded chin edge reduces the hard corners. It suits medium growth and works best when the moustache connects cleanly to the chin.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the circle at 4–6 mm with a slightly fuller chin.",
      cheekLine:
        "Keep the cheeks clean and remove all hair outside the circle.",
      neckline:
        "Clean the neck and under-chin area so the circle sits neatly.",
      sideburns:
        "Keep the sideburns short and disconnected.",
      jawline:
        "Keep the jaw clean and round the lower edge of the goatee.",
      chin:
        "Leave the chin 5–6 mm and round the front.",
      moustache:
        "Connect the moustache to the chin and trim it above the lip.",
      fade:
        "No fade is required; keep the circle edges sharp with a trimmer.",
      blending:
        "Check that the moustache and chin connect evenly on both sides.",
    },
    careNote:
      "Use a precision trimmer for the cheek and neck edges and a small comb for the moustache.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "square-natural-medium",
    name: "Natural Medium Beard",
    faceShapes: ["square"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A natural medium beard softens the square jaw while keeping the face's strong structure visible. The medium length adds movement and texture, and the natural outline avoids making the face look too geometric. It works best with wavy, coarse, or medium-density growth that fills in naturally.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Wavy", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 1.5–3 cm overall and leave the natural growth direction visible.",
      cheekLine:
        "Follow the natural cheek line and remove only stray hairs above it.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns into the beard with a soft blend.",
      jawline:
        "Follow the jaw without squaring or over-rounding the corners.",
      chin:
        "Leave the chin 2–3 cm and keep the front natural.",
      moustache:
        "Trim only the hairs that cross the lip and keep the natural direction.",
      fade:
        "Use a light side taper to avoid a heavy silhouette.",
      blending:
        "Brush the beard into its natural direction and trim the outline lightly.",
    },
    careNote:
      "Avoid over-trimming the natural shape; use a comb to check the outline and only remove stray hairs.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "square-light-stubble",
    name: "Light Stubble",
    faceShapes: ["square"],
    imageUrl: BEARD_IMAGES.stubble,
    whyItSuits:
      "Light stubble adds a subtle shadow that softens a square face without reducing its definition. The short length keeps the jaw visible, while the even coverage gives the skin a more textured finish. It is a good option for fine or light growth that would look patchy at longer lengths.",
    beardLength: "Short",
    beardDensity: "Light",
    beardTypes: ["Fine", "Straight", "Light Growth"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep 1–3 mm and trim evenly across the cheeks, jaw, and chin.",
      cheekLine:
        "Leave the cheek line natural with no hard outline.",
      neckline:
        "Clean the lower neck and keep the stubble above the jaw shadow.",
      sideburns:
        "Trim the sideburns to 2 mm and blend them into the hairline.",
      jawline:
        "Follow the jaw with an even shadow and avoid sharp edges.",
      chin:
        "Keep the chin at 2 mm so the front stays subtle.",
      moustache:
        "Trim the moustache to 2 mm and keep it off the lip.",
      fade:
        "No fade is needed; a neck clean-up is enough.",
      blending:
        "Use one short guard setting and check for patches in natural light.",
    },
    careNote:
      "Light stubble needs only a few drops of oil; keep the skin underneath moisturised.",
    trimmingFrequency: "Every 3–5 days",
  }),
  makeBeard({
    id: "square-short-tapered",
    name: "Short Tapered Beard",
    faceShapes: ["square"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short tapered beard keeps the jaw defined while removing weight from the sides, which prevents a square face from looking too wide. The slightly fuller chin adds balance, and the clean taper keeps the outline modern. It works well with straight, wavy, or medium-density growth.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Medium Density"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep the sides at 3–5 mm and the chin at 6–8 mm.",
      cheekLine:
        "Use a low natural cheek line and keep the upper cheeks light.",
      neckline:
        "Clean the neckline above the Adam's apple and follow the jaw.",
      sideburns:
        "Taper the sideburns into the haircut and keep them short.",
      jawline:
        "Taper the jaw toward the chin without cutting a hard step.",
      chin:
        "Leave the chin slightly fuller and round the front edge.",
      moustache:
        "Trim the moustache above the lip and keep the ends neat.",
      fade:
        "Use a low taper on the sides to create the narrow outline.",
      blending:
        "Blend the sides into the chin with scissors and finish the neckline cleanly.",
    },
    careNote:
      "Brush the tapered sides flat and use balm mainly on the chin to keep the shape light.",
    trimmingFrequency: "Every 1–2 weeks",
  }),

  // HEART FACE
  makeBeard({
    id: "heart-medium-full",
    name: "Medium Full Beard",
    faceShapes: ["heart"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A medium full beard adds weight to the lower face, which balances the wider forehead and narrower chin of a heart-shaped face. The fuller jaw and chin create a stronger lower silhouette, while the medium length keeps the cheeks from looking too narrow. Dense or wavy growth fills the shape best.",
    beardLength: "Medium",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 2–3 cm at the jaw and chin, with slightly shorter cheeks.",
      cheekLine:
        "Set a natural cheek line and avoid taking too much width away from the upper face.",
      neckline:
        "Clean the neckline one finger above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns into the beard and keep the transition soft.",
      jawline:
        "Build a fuller jawline that adds width to the lower face.",
      chin:
        "Leave the chin 2–3 cm and round the front.",
      moustache:
        "Keep the moustache medium length and trim it away from the lip.",
      fade:
        "Use a soft side taper rather than a high fade.",
      blending:
        "Blend the cheeks into the fuller jaw and keep the lower beard rounded.",
    },
    careNote:
      "Brush the beard outward at the jaw to add lower-face width and use balm to hold the shape.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "heart-short-boxed",
    name: "Short Boxed Beard",
    faceShapes: ["heart"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short boxed beard adds a compact block of weight to the jaw and chin, which helps balance a heart-shaped face's wider forehead. The squared lower edge gives the chin more presence, while the short sides keep the cheeks from looking too narrow. It suits straight or dense growth with a clean outline.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Dense", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 4–6 mm with a slightly fuller jaw and chin.",
      cheekLine:
        "Use a low, natural cheek line and leave enough width at the jaw.",
      neckline:
        "Set the neckline above the Adam's apple and follow the jaw.",
      sideburns:
        "Keep the sideburns short and blended into the haircut.",
      jawline:
        "Square the lower edge softly to add strength to the jaw.",
      chin:
        "Leave the chin 5–6 mm and round the corners slightly.",
      moustache:
        "Trim the moustache above the lip and keep the ends tidy.",
      fade:
        "Use a low taper at the sideburns and neckline.",
      blending:
        "Blend the cheek and jaw edges so the beard adds lower-face weight.",
    },
    careNote:
      "Use a light balm and brush the jawline outward to keep the lower face looking fuller.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "heart-corporate",
    name: "Corporate Beard",
    faceShapes: ["heart"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A corporate beard adds neat lower-face definition without overwhelming a heart-shaped face. The medium-short length strengthens the jaw and chin, balancing the wider forehead, while the clean cheeks keep the face looking open. It works well for straight, wavy, or coarse growth.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Coarse"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Leave 6–10 mm overall and keep the lower beard slightly fuller.",
      cheekLine:
        "Use a low natural cheek line and avoid narrowing the face further.",
      neckline:
        "Define the neckline above the Adam's apple and clean below it.",
      sideburns:
        "Blend the sideburns into the haircut and keep them tidy.",
      jawline:
        "Keep the jaw clean and softly squared to add lower-face strength.",
      chin:
        "Leave the chin even or 1 mm fuller than the jaw.",
      moustache:
        "Trim the moustache at the lip line and keep the ends neat.",
      fade:
        "Use a low taper at the sideburns only.",
      blending:
        "Brush the beard forward and blend the cheek and neckline edges.",
    },
    careNote:
      "Keep the chin and jaw slightly fuller with a small amount of balm; avoid a tight taper that narrows the lower face.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "heart-rounded-full",
    name: "Rounded Full Beard",
    faceShapes: ["heart"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A rounded full beard creates a fuller jaw and chin, which balances the narrower lower half of a heart-shaped face. The rounded edge avoids sharp angles and gives the face a softer, more even silhouette. Dense, wavy, or coarse growth provides the coverage needed for a rounded shape.",
    beardLength: "Medium",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 2–4 cm overall and build fullness through the jaw and chin.",
      cheekLine:
        "Set a high natural cheek line and keep the upper edge rounded.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns fully into the beard.",
      jawline:
        "Round the jaw and add width at the lower corners.",
      chin:
        "Leave the chin 3 cm and round the front edge.",
      moustache:
        "Train the moustache to the sides and trim the lip line.",
      fade:
        "Use a soft side taper rather than a high fade.",
      blending:
        "Brush the beard outward and trim the silhouette into a smooth curve.",
    },
    careNote:
      "Use a brush to create a rounded lower silhouette and trim only the stray hairs outside it.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "heart-heavy-stubble",
    name: "Heavy Stubble",
    faceShapes: ["heart"],
    imageUrl: BEARD_IMAGES.stubble,
    whyItSuits:
      "Heavy stubble adds a subtle layer of weight to the jaw and chin, helping a heart-shaped face look more balanced without covering the cheeks. The short shadow keeps the face open, and the even coverage gives the lower face more presence. It suits dense or coarse growth best.",
    beardLength: "Short",
    beardDensity: "Dense",
    beardTypes: ["Straight", "Coarse", "Dense"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep 3–5 mm across the beard and leave the jaw slightly fuller.",
      cheekLine:
        "Let the cheek line fade naturally and avoid a hard edge.",
      neckline:
        "Clean the neck below the jaw and keep the stubble above the neckline.",
      sideburns:
        "Keep the sideburns short and blended.",
      jawline:
        "Follow the jaw with an even shadow and keep the lower edge full.",
      chin:
        "Keep the chin at 4 mm so the lower face has weight.",
      moustache:
        "Trim the moustache to 3 mm and keep it off the lip.",
      fade:
        "No fade is required; a neck clean-up is enough.",
      blending:
        "Use one guard length and check the jaw for even coverage.",
    },
    careNote:
      "A few drops of oil and a brush are enough; keep the jawline slightly fuller than the cheeks.",
    trimmingFrequency: "Every 4–7 days",
  }),
  makeBeard({
    id: "heart-garibaldi",
    name: "Garibaldi Beard",
    faceShapes: ["heart"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A Garibaldi beard is wide and rounded at the bottom, which adds substantial lower-face weight to balance a heart-shaped face. The fuller jaw and chin create a stronger base, while the natural length softens the upper face. Dense or coarse growth is needed to carry the shape without gaps.",
    beardLength: "Long",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "High",
    barberInstructions: {
      overallLength:
        "Keep 4–6 cm overall with a wide, rounded chin and jaw.",
      cheekLine:
        "Set a high natural cheek line and keep the upper edge full.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns fully into the beard.",
      jawline:
        "Build width through the jaw and keep the lower edge rounded.",
      chin:
        "Leave the chin 5 cm and round the front generously.",
      moustache:
        "Keep a natural moustache and trim only the lip line.",
      fade:
        "Use a gentle side taper, not a skin fade.",
      blending:
        "Brush the beard outward and trim the outline into a wide oval.",
    },
    careNote:
      "Use beard butter and a brush to control the longer length and keep the lower edge rounded.",
    trimmingFrequency: "Every 3–4 weeks",
  }),
  makeBeard({
    id: "heart-natural-short-full",
    name: "Natural Short Full Beard",
    faceShapes: ["heart"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A natural short full beard adds soft weight to the jaw and chin without making the face look heavy. The shorter length keeps the cheeks open, while the full lower edge balances a wider forehead. It works well for wavy, coarse, or medium-density growth that fills naturally.",
    beardLength: "Short-Medium",
    beardDensity: "Medium",
    beardTypes: ["Wavy", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 1–2 cm overall with a slightly fuller jaw and chin.",
      cheekLine:
        "Follow the natural cheek line and remove only the stray hairs.",
      neckline:
        "Clean the neckline above the Adam's apple and keep the underside natural.",
      sideburns:
        "Connect the sideburns into the beard with a soft blend.",
      jawline:
        "Keep the jaw full and softly rounded.",
      chin:
        "Leave the chin 2 cm and keep the front natural.",
      moustache:
        "Trim only the hairs that cross the lip.",
      fade:
        "Use a light side taper to keep the shape natural.",
      blending:
        "Brush the beard into its growth direction and trim the outline lightly.",
    },
    careNote:
      "Avoid over-shaping; use a comb to keep the natural lower-face fullness.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "heart-natural-moustache",
    name: "Short Beard with Natural Moustache",
    faceShapes: ["heart"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "A short beard with a natural moustache adds balanced weight to the chin and jaw while the moustache frames the mouth. For a heart-shaped face, the lower-face coverage helps balance the forehead, and the short length keeps the cheeks from looking narrow. It suits medium growth with a moustache that fills in naturally.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the beard at 5–8 mm and leave the moustache slightly longer.",
      cheekLine:
        "Use a low natural cheek line and keep the upper cheeks clean.",
      neckline:
        "Set the neckline above the Adam's apple and follow the jaw.",
      sideburns:
        "Trim the sideburns short and blend them into the beard.",
      jawline:
        "Keep the jaw full enough to add lower-face weight.",
      chin:
        "Leave the chin 6–8 mm and round the front.",
      moustache:
        "Keep the moustache natural, trim the lip line, and avoid cutting the centre too short.",
      fade:
        "Use a low taper at the sideburns and neckline.",
      blending:
        "Blend the beard into the moustache and keep the cheek edges natural.",
    },
    careNote:
      "Use a small comb for the moustache and a light balm on the beard; avoid heavy wax on the moustache.",
    trimmingFrequency: "Every 1–2 weeks",
  }),

  // DIAMOND FACE
  makeBeard({
    id: "diamond-short-boxed",
    name: "Short Boxed Beard",
    faceShapes: ["diamond"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short boxed beard adds width to the jaw and chin, which balances the narrower forehead and chin of a diamond face. The squared lower edge gives the jaw more presence, while the compact sides keep the cheekbones from looking too dominant. It works well for straight or dense growth.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Dense", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 4–6 mm with a slightly fuller jaw and chin.",
      cheekLine:
        "Use a low natural cheek line and avoid taking width away from the jaw.",
      neckline:
        "Set the neckline above the Adam's apple and follow the jaw.",
      sideburns:
        "Keep the sideburns short and blended into the haircut.",
      jawline:
        "Square the lower edge softly to add width at the jaw.",
      chin:
        "Leave the chin 5–6 mm and round the corners slightly.",
      moustache:
        "Trim the moustache above the lip and keep the ends tidy.",
      fade:
        "Use a low taper at the sideburns and neckline.",
      blending:
        "Blend the cheek and jaw edges so the lower face looks wider.",
    },
    careNote:
      "Brush the jawline outward and use a light balm to keep the lower face looking full.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "diamond-rounded-full",
    name: "Rounded Full Beard",
    faceShapes: ["diamond"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A rounded full beard adds fullness to the jaw and chin, softening the angular cheekbones of a diamond face. The rounded lower edge prevents the chin from looking too pointed, while the fuller sides balance the face's narrow points. Dense or wavy growth gives the shape enough coverage.",
    beardLength: "Medium",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 2–4 cm overall and build a rounded jaw and chin.",
      cheekLine:
        "Set a natural cheek line and keep the upper edge rounded.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns into the beard and keep the transition soft.",
      jawline:
        "Round the jaw and add width at the lower corners.",
      chin:
        "Leave the chin 3 cm and round the front edge.",
      moustache:
        "Train the moustache to the sides and trim the lip line.",
      fade:
        "Use a soft side taper rather than a high fade.",
      blending:
        "Brush the beard outward and trim the silhouette into a smooth curve.",
    },
    careNote:
      "Use a brush to round the lower beard and keep the cheekbones from dominating the silhouette.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "diamond-corporate",
    name: "Corporate Beard",
    faceShapes: ["diamond"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A corporate beard gives a diamond face a clean lower-face frame without emphasising the cheekbones. The medium-short length strengthens the jaw and chin, while the tidy cheeks keep the face looking balanced. It suits straight, wavy, or coarse growth that can be kept even.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Coarse"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Leave 6–10 mm overall and keep the lower beard slightly fuller.",
      cheekLine:
        "Use a low natural cheek line and avoid cutting too high.",
      neckline:
        "Define the neckline above the Adam's apple and clean below it.",
      sideburns:
        "Blend the sideburns into the haircut and keep them tidy.",
      jawline:
        "Keep the jaw clean and softly squared to add lower-face strength.",
      chin:
        "Leave the chin even or 1 mm fuller than the jaw.",
      moustache:
        "Trim the moustache at the lip line and keep the ends neat.",
      fade:
        "Use a low taper at the sideburns only.",
      blending:
        "Brush the beard forward and blend the cheek and neckline edges.",
    },
    careNote:
      "Keep the jaw slightly fuller with a light balm and avoid over-tapering the lower face.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "diamond-heavy-stubble",
    name: "Heavy Stubble",
    faceShapes: ["diamond"],
    imageUrl: BEARD_IMAGES.stubble,
    whyItSuits:
      "Heavy stubble adds a subtle layer of width to the jaw and chin while keeping the cheekbones visible. For a diamond face, the short shadow creates a more even lower silhouette without covering the natural structure. It suits dense or coarse growth that looks even at short lengths.",
    beardLength: "Short",
    beardDensity: "Dense",
    beardTypes: ["Straight", "Coarse", "Dense"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep 3–5 mm across the beard and leave the jaw slightly fuller.",
      cheekLine:
        "Let the cheek line fade naturally and avoid a hard edge.",
      neckline:
        "Clean the neck below the jaw and keep the stubble above the neckline.",
      sideburns:
        "Keep the sideburns short and blended.",
      jawline:
        "Follow the jaw with an even shadow and keep the lower edge full.",
      chin:
        "Keep the chin at 4 mm so the lower face has weight.",
      moustache:
        "Trim the moustache to 3 mm and keep it off the lip.",
      fade:
        "No fade is required; a neck clean-up is enough.",
      blending:
        "Use one guard length and check the jaw for even coverage.",
    },
    careNote:
      "A few drops of oil and a brush are enough; keep the jawline slightly fuller than the cheeks.",
    trimmingFrequency: "Every 4–7 days",
  }),
  makeBeard({
    id: "diamond-natural-medium",
    name: "Natural Medium Beard",
    faceShapes: ["diamond"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A natural medium beard adds fullness to the lower face without sharp edges, which softens the angular points of a diamond face. The medium length gives the jaw and chin more presence, while the natural outline keeps the cheekbones from looking too prominent. It works best with wavy, coarse, or medium-density growth.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Wavy", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 1.5–3 cm overall and leave the natural growth direction visible.",
      cheekLine:
        "Follow the natural cheek line and remove only stray hairs above it.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns into the beard with a soft blend.",
      jawline:
        "Follow the jaw without squaring or over-rounding the corners.",
      chin:
        "Leave the chin 2–3 cm and keep the front natural.",
      moustache:
        "Trim only the hairs that cross the lip and keep the natural direction.",
      fade:
        "Use a light side taper to avoid a heavy silhouette.",
      blending:
        "Brush the beard into its natural direction and trim the outline lightly.",
    },
    careNote:
      "Avoid over-trimming the natural shape; use a comb to check the outline and only remove stray hairs.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "diamond-circle",
    name: "Circle Beard",
    faceShapes: ["diamond"],
    imageUrl: BEARD_IMAGES.goatee,
    whyItSuits:
      "A circle beard frames the mouth with a connected moustache and goatee, which adds presence to the chin and balances the narrow lower point of a diamond face. The clean cheeks keep the cheekbones visible, while the rounded chin edge softens the face's angularity. It suits medium growth with a moustache that connects cleanly.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep the circle at 4–6 mm with a slightly fuller chin.",
      cheekLine:
        "Keep the cheeks clean and remove all hair outside the circle.",
      neckline:
        "Clean the neck and under-chin area so the circle sits neatly.",
      sideburns:
        "Keep the sideburns short and disconnected.",
      jawline:
        "Keep the jaw clean and round the lower edge of the goatee.",
      chin:
        "Leave the chin 5–6 mm and round the front.",
      moustache:
        "Connect the moustache to the chin and trim it above the lip.",
      fade:
        "No fade is required; keep the circle edges sharp with a trimmer.",
      blending:
        "Check that the moustache and chin connect evenly on both sides.",
    },
    careNote:
      "Use a precision trimmer for the cheek and neck edges and a small comb for the moustache.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "diamond-rounded-chin",
    name: "Short Full Beard with Rounded Chin",
    faceShapes: ["diamond"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A short full beard with a rounded chin adds width and softness to the lower face, which balances the sharp cheekbones of a diamond shape. The rounded chin prevents the face from looking too pointed, while the short sides keep the beard controlled. It suits medium-dense or dense growth that fills evenly.",
    beardLength: "Short",
    beardDensity: "Medium-Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 1–2 cm overall and make the chin slightly fuller than the cheeks.",
      cheekLine:
        "Set a natural cheek line and keep the upper edge rounded.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns into the beard and keep them blended.",
      jawline:
        "Keep the jaw full and softly rounded.",
      chin:
        "Leave the chin 2 cm and round the front generously.",
      moustache:
        "Trim the moustache away from the lip and keep the ends natural.",
      fade:
        "Use a low side taper to keep the shape short and controlled.",
      blending:
        "Brush the beard outward and trim the chin into a smooth rounded finish.",
    },
    careNote:
      "Use a brush and a small amount of balm to keep the chin rounded and the sides compact.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "diamond-soft-taper",
    name: "Short Beard with Soft Taper",
    faceShapes: ["diamond"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short beard with a soft taper adds controlled width to the jaw without sharp edges, which helps balance a diamond face. The tapered sides keep the cheekbones from looking too dominant, and the slightly fuller chin softens the lower point. It suits straight, wavy, or medium-density growth.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Medium Density"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep the sides at 4–6 mm and the chin at 8–10 mm.",
      cheekLine:
        "Use a low natural cheek line and keep the upper cheeks light.",
      neckline:
        "Clean the neckline above the Adam's apple and follow the jaw.",
      sideburns:
        "Taper the sideburns into the haircut and keep them short.",
      jawline:
        "Taper the jaw softly toward the chin without a hard step.",
      chin:
        "Leave the chin slightly fuller and round the front edge.",
      moustache:
        "Trim the moustache above the lip and keep the ends neat.",
      fade:
        "Use a low taper on the sides to keep the silhouette narrow but soft.",
      blending:
        "Blend the sides into the chin with scissors and finish the neckline cleanly.",
    },
    careNote:
      "Brush the sides flat and use balm mainly on the chin so the taper stays light.",
    trimmingFrequency: "Every 1–2 weeks",
  }),

  // OBLONG FACE
  makeBeard({
    id: "oblong-short-boxed",
    name: "Short Boxed Beard",
    faceShapes: ["oblong"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short boxed beard adds width at the jaw without lengthening an oblong face. The compact shape keeps the chin from looking too long, while the squared edge gives the jaw more presence. It works well for straight or dense growth that can hold a clean outline.",
    beardLength: "Short",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Dense", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 4–6 mm overall and avoid extending the chin too far.",
      cheekLine:
        "Use a low natural cheek line and keep the jaw wide.",
      neckline:
        "Set the neckline above the Adam's apple and follow the jaw.",
      sideburns:
        "Keep the sideburns short and blended into the haircut.",
      jawline:
        "Square the lower edge softly to add width, not length.",
      chin:
        "Keep the chin 5–6 mm and slightly rounded so it does not look pointed.",
      moustache:
        "Trim the moustache above the lip and keep the ends tidy.",
      fade:
        "Use a low taper at the sideburns and neckline.",
      blending:
        "Blend the cheek and jaw edges so the beard looks wider rather than longer.",
    },
    careNote:
      "Brush the beard outward at the jaw and avoid stretching the chin length with styling.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "oblong-full-rounded",
    name: "Full Rounded Beard",
    faceShapes: ["oblong"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A full rounded beard adds width through the cheeks and jaw, which balances the length of an oblong face. The rounded silhouette keeps the beard from extending the chin, while the fuller sides create a more even overall shape. Dense or wavy growth is needed for a balanced, rounded outline.",
    beardLength: "Medium",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 2–3 cm overall and avoid building extra length at the chin.",
      cheekLine:
        "Set a high natural cheek line and keep the sides full.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns fully into the beard.",
      jawline:
        "Build width through the jaw and keep the lower edge rounded.",
      chin:
        "Keep the chin 2.5–3 cm and round the front so it does not extend the face.",
      moustache:
        "Train the moustache to the sides and trim the lip line.",
      fade:
        "Use a soft side taper, not a high fade.",
      blending:
        "Brush the beard outward and trim the silhouette into a wide oval.",
    },
    careNote:
      "Use a brush to widen the sides and keep the chin from looking longer than the jaw.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "oblong-heavy-stubble",
    name: "Heavy Stubble",
    faceShapes: ["oblong"],
    imageUrl: BEARD_IMAGES.stubble,
    whyItSuits:
      "Heavy stubble adds a short, even layer of width to the jaw and cheeks, helping an oblong face look less narrow. The shadow keeps the face fresh and does not extend the chin, while the short length makes maintenance easy. Dense or coarse growth gives the stubble a deliberate look.",
    beardLength: "Short",
    beardDensity: "Dense",
    beardTypes: ["Straight", "Coarse", "Dense"],
    maintenance: "Low",
    barberInstructions: {
      overallLength:
        "Keep 3–5 mm across the beard and avoid leaving the chin longer.",
      cheekLine:
        "Let the cheek line fade naturally and keep the upper cheeks even.",
      neckline:
        "Clean the neck below the jaw and keep the stubble above the neckline.",
      sideburns:
        "Keep the sideburns short and blended.",
      jawline:
        "Follow the jaw with an even shadow and keep the sides full.",
      chin:
        "Keep the chin at 4 mm so the face does not look longer.",
      moustache:
        "Trim the moustache to 3 mm and keep it off the lip.",
      fade:
        "No fade is required; a neck clean-up is enough.",
      blending:
        "Use one guard length and check for even coverage on the cheeks and jaw.",
    },
    careNote:
      "A few drops of oil and a brush are enough; keep the sides even to add width.",
    trimmingFrequency: "Every 4–7 days",
  }),
  makeBeard({
    id: "oblong-corporate",
    name: "Corporate Beard",
    faceShapes: ["oblong"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A corporate beard adds a neat layer of width to the jaw and chin without making an oblong face look longer. The medium-short length strengthens the lower face, while the tidy cheeks keep the shape balanced. It suits straight, wavy, or coarse growth that can be kept even.",
    beardLength: "Medium",
    beardDensity: "Medium",
    beardTypes: ["Straight", "Wavy", "Coarse"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Leave 6–10 mm overall and keep the jaw slightly fuller than the chin.",
      cheekLine:
        "Use a low natural cheek line and keep the sides wide enough.",
      neckline:
        "Define the neckline above the Adam's apple and clean below it.",
      sideburns:
        "Blend the sideburns into the haircut and keep them tidy.",
      jawline:
        "Keep the jaw clean and softly squared to add width.",
      chin:
        "Keep the chin even with the jaw or slightly shorter.",
      moustache:
        "Trim the moustache at the lip line and keep the ends neat.",
      fade:
        "Use a low taper at the sideburns only.",
      blending:
        "Brush the beard forward and blend the cheek and neckline edges.",
    },
    careNote:
      "Keep the jaw full with a light balm and avoid styling the chin into a point.",
    trimmingFrequency: "Every 1–2 weeks",
  }),
  makeBeard({
    id: "oblong-mutton-chops",
    name: "Mutton Chops",
    faceShapes: ["oblong"],
    imageUrl: null,
    whyItSuits:
      "Mutton chops add strong side width through the cheeks and jaw, which balances the length of an oblong face. The clean chin and neck keep the beard from extending the lower face, while the wide sideburns create a bolder horizontal line. This style needs dense or coarse growth along the cheeks and sideburns.",
    beardLength: "Medium",
    beardDensity: "Dense",
    beardTypes: ["Coarse", "Wavy", "Dense"],
    maintenance: "High",
    barberInstructions: {
      overallLength:
        "Leave the cheek pads 3–6 cm long and keep the chin and neck clean-shaven.",
      cheekLine:
        "Keep the upper cheek clean and let the chops widen from the sideburn downward.",
      neckline:
        "Shave the neck and under-chin clean so the chops stay separate.",
      sideburns:
        "Leave the sideburns wide and connect them to the cheek pads.",
      jawline:
        "Square the lower edge of the chops and keep the chin clear.",
      chin:
        "Keep the chin clean-shaven or no longer than 1–2 mm.",
      moustache:
        "Let the moustache connect to the chops if the growth allows, otherwise keep it separate and neat.",
      fade:
        "Blend the top of the sideburn into the haircut without thinning the cheek pad.",
      blending:
        "Trim the inner edge of the chops into a clean line and keep both sides symmetrical.",
    },
    careNote:
      "Use a strong balm or wax to keep the cheek pads shaped and a trimmer to maintain the clean chin.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "oblong-full-cheeks",
    name: "Short Beard with Full Cheeks",
    faceShapes: ["oblong"],
    imageUrl: BEARD_IMAGES.corporate,
    whyItSuits:
      "A short beard with full cheeks adds horizontal width to an oblong face without extending the chin. The fuller cheek line balances the face's length, while the short jaw keeps the outline controlled. It works well for medium-dense or dense growth that fills the cheeks evenly.",
    beardLength: "Short",
    beardDensity: "Medium-Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 6–10 mm overall and leave the cheeks slightly fuller.",
      cheekLine:
        "Set a higher cheek line than usual to add width through the cheeks.",
      neckline:
        "Clean the neckline above the Adam's apple and follow the jaw.",
      sideburns:
        "Connect the sideburns fully into the beard and keep them blended.",
      jawline:
        "Keep the jaw wide and softly rounded.",
      chin:
        "Keep the chin 6–8 mm and avoid extending it.",
      moustache:
        "Trim the moustache above the lip and keep the ends neat.",
      fade:
        "Use a low side taper to keep the cheeks full.",
      blending:
        "Brush the beard outward at the cheeks and trim the outline into a wide shape.",
    },
    careNote:
      "Brush the cheeks outward and use a light balm to keep the width without adding chin length.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "oblong-rounded-short-full",
    name: "Rounded Short Full Beard",
    faceShapes: ["oblong"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A rounded short full beard adds width through the jaw and cheeks while keeping the chin compact, which helps an oblong face look more balanced. The rounded edge softens the length without creating a long point. It suits medium-dense or dense growth that can fill the lower face evenly.",
    beardLength: "Short",
    beardDensity: "Medium-Dense",
    beardTypes: ["Wavy", "Coarse", "Medium Density"],
    maintenance: "Medium",
    barberInstructions: {
      overallLength:
        "Keep 1–2 cm overall and avoid building length at the chin.",
      cheekLine:
        "Set a high natural cheek line and keep the sides full.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns into the beard and keep the transition soft.",
      jawline:
        "Keep the jaw wide and round the lower corners.",
      chin:
        "Keep the chin 1.5 cm and round the front.",
      moustache:
        "Trim the moustache away from the lip and keep it natural.",
      fade:
        "Use a low side taper to keep the shape controlled.",
      blending:
        "Brush the beard outward and trim the silhouette into a short, wide oval.",
    },
    careNote:
      "Use a brush to keep the sides wide and a small amount of balm to round the chin.",
    trimmingFrequency: "Every 2–3 weeks",
  }),
  makeBeard({
    id: "oblong-natural-full",
    name: "Natural Full Beard",
    faceShapes: ["oblong"],
    imageUrl: BEARD_IMAGES.full,
    whyItSuits:
      "A natural full beard adds width through the cheeks and jaw, which balances the length of an oblong face. The fuller sides create a broader silhouette, while the natural chin length keeps the shape from becoming too pointed. Dense or coarse growth is needed to fill the sides evenly.",
    beardLength: "Long",
    beardDensity: "Dense",
    beardTypes: ["Wavy", "Coarse", "Dense"],
    maintenance: "High",
    barberInstructions: {
      overallLength:
        "Keep 4–6 cm overall and build width at the cheeks rather than length at the chin.",
      cheekLine:
        "Set a high natural cheek line and keep the upper edge full.",
      neckline:
        "Clean the neckline above the Adam's apple and taper the underside.",
      sideburns:
        "Connect the sideburns fully into the beard.",
      jawline:
        "Keep the jaw wide and softly rounded.",
      chin:
        "Keep the chin 4–5 cm and round the front so it does not extend the face.",
      moustache:
        "Keep a natural moustache and trim only the lip line.",
      fade:
        "Use a gentle side taper, not a skin fade.",
      blending:
        "Brush the beard outward and trim the outline into a wide, balanced shape.",
    },
    careNote:
      "Use beard butter and a brush to keep the sides full and the chin from becoming too long.",
    trimmingFrequency: "Every 3–4 weeks",
  }),
];

export const beardStylesByFaceShape = beardRecommendations.reduce(
  (groups, beard) => {
    const shape = beard.faceShapes[0];
    if (!groups[shape]) groups[shape] = [];
    groups[shape].push(beard);
    return groups;
  },
  {},
);

export const BEARD_REFERENCE_IMAGES = BEARD_IMAGES;
