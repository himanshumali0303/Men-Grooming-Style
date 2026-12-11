const HAIRSTYLE_IMAGES = {
  straight: "/assets/Hairstyles/STRAIGHT.png",
  wavy: "/assets/Hairstyles/WAVY.png",
  curly: "/assets/Hairstyles/CURLY.png",
  coily: "/assets/Hairstyles/COILY.png",
  taper: "/assets/Hairstyles/TAPER.png",
  wolf: "/assets/Hairstyles/WOLF%20CUT.png",
};

const lengths = (top, front, sides, back, structure, volume, textureFinish) => ({
  top,
  front,
  sides,
  back,
  structure,
  volume,
  textureFinish,
});

const FAMILY_INSTRUCTIONS = {
  short: {
    sides:
      "Keep the sides short and proportionate, following the head shape instead of squaring off the corners.",
    fade:
      "Use a low-to-mid taper at the sideburns and nape; avoid a high skin fade unless the top has enough weight to balance it.",
    back:
      "Taper the nape cleanly and round it into the occipital bone without exposing too much skin.",
    blending:
      "Blend the top into the sides with a soft transition at the temples and crown.",
    hairline:
      "Keep the hairline natural; clean only the stray hairs and avoid a hard, straight edge.",
    neckline:
      "Keep the neckline clean and follow its natural shape rather than cutting a flat line.",
  },
  medium: {
    sides:
      "Keep the sides connected but lighter than the top, following the natural head shape.",
    fade:
      "Use a scissor taper or low clipper fade at the sideburns and nape so the sides stay soft.",
    back:
      "Layer the back gently into the nape and keep the outline natural.",
    blending:
      "Blend the longer top into the sides through the temple and crown so there is no shelf.",
    hairline:
      "Clean the hairline lightly and preserve the natural growth pattern.",
    neckline:
      "Leave a soft, natural neckline and refine only the stray hairs.",
  },
  long: {
    sides:
      "Keep the sides balanced with the length through the top and back rather than cutting them too tight.",
    fade:
      "Use a low taper at the sideburn and nape only; the length should stay connected through the sides.",
    back:
      "Layer the back and round the nape so the length falls naturally.",
    blending:
      "Blend the layers through the crown and sides so the length moves as one shape.",
    hairline:
      "Keep the hairline soft and natural, with only a light clean-up around the temples.",
    neckline:
      "Leave the neckline soft and avoid a tight, hard finish.",
  },
  curly: {
    sides:
      "Taper the sides conservatively while leaving enough curl visible to avoid a hard, blocky edge.",
    fade:
      "Use a low taper at the edges only; a high fade would strip away the curl pattern.",
    back:
      "Taper or layer the nape so the curls sit cleanly without flattening the pattern.",
    blending:
      "Blend the sides into the top without flattening the curls at the transition.",
    hairline:
      "Follow the natural curl pattern at the hairline and avoid cutting a straight line across the forehead.",
    neckline:
      "Clean the neckline with the curl direction and keep the edge soft.",
  },
};

function style(profile) {
  return {
    ...profile,
    barberInstructions: {
      ...FAMILY_INSTRUCTIONS[profile.family || "short"],
      ...profile.instructions,
    },
  };
}

const HAIRSTYLE_PROFILES = {
  "Classic Taper": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.taper,
    category: "Classic taper cut",
    description:
      "A clean short cut with a gradual taper through the sides and back and a soft, natural top.",
    maintenance: "Low Maintenance",
    hairLength: "Short",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that holds a clean tapered outline.",
    recommendedLengths: lengths(
      "3-5 cm",
      "3-4 cm",
      "3-9 mm graduated taper",
      "3-12 mm graduated taper",
      "Short, clean taper with a soft top and rounded neckline",
      "Low to medium",
      "Natural matte finish with a soft, touchable top",
    ),
    instructions: {
      top:
        "Leave 3-5 cm on top with a soft, natural direction and enough length to comb or finger-style.",
      texture:
        "Point-cut the top lightly for movement while keeping the sides clean and controlled.",
      front:
        "Cut a short, soft fringe that can be worn forward or slightly lifted.",
      finalStyling:
        "Apply a small amount of light cream to damp hair and finger-style the top forward or up.",
      sides:
        "Use a scissor or clipper taper that gets progressively shorter toward the nape and sideburns.",
      fade:
        "Choose a low-to-mid taper and keep the transition smooth rather than cutting a hard line.",
      blending:
        "Blend the top into the tapered sides with no visible ledge at the crown.",
    },
    stylingTips:
      "Towel-dry, work a pea-sized amount of light cream through damp hair, and push the top forward or up. Let the taper do the work and avoid over-styling.",
    products: ["Light styling cream", "Water-based pomade"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Textured Quiff": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Textured short quiff",
    description:
      "A short, textured quiff with tapered sides and lifted, piecey length through the front.",
    maintenance: "Mid Maintenance",
    hairLength: "Short to medium",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that can hold lift and respond to matte styling products.",
    recommendedLengths: lengths(
      "4-6 cm",
      "5-7 cm",
      "4-9 mm taper",
      "4-9 mm taper",
      "Short tapered sides with a textured, elevated front",
      "Moderate height, controlled width",
      "Matte, piecey texture with a lifted front",
    ),
    instructions: {
      top:
        "Leave 4-6 cm on top and keep extra length at the front for the quiff.",
      texture:
        "Point-cut and slice through the top so the hair separates into visible pieces instead of sitting flat.",
      front:
        "Direct the front up and slightly back, keeping the fringe irregular rather than blunt.",
      finalStyling:
        "Apply matte paste to damp or dry hair, push the front up, then pinch the ends for separation.",
      fade:
        "Keep the taper low at the sideburns and nape so the height at the front stays balanced.",
      blending:
        "Blend the short sides into the textured top without flattening the lift at the front.",
    },
    stylingTips:
      "Use a small amount of matte paste or clay. Work it through the top, lift the front with a blow dryer or fingers, and pinch the ends for texture.",
    products: ["Matte paste", "Texture clay", "Pre-styler spray"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Side Part": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Classic side part",
    description:
      "A neat, balanced side part with medium length on top and softly tapered sides.",
    maintenance: "Low Maintenance",
    hairLength: "Short to medium",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight, wavy, or medium-thick hair with enough length to lie flat and hold a part.",
    recommendedLengths: lengths(
      "4-6 cm",
      "5-7 cm",
      "6-12 mm taper",
      "6-12 mm taper",
      "Neat side part with a soft taper and balanced top",
      "Low to moderate",
      "Smooth, groomed finish with natural movement",
    ),
    instructions: {
      top:
        "Leave 4-6 cm on top and establish the part on its natural line.",
      texture:
        "Remove heavy bulk with scissor point-cutting while keeping the top smooth enough to comb.",
      front:
        "Cut a soft fringe that can be swept to one side without dropping into the eyes.",
      finalStyling:
        "Comb the hair into the part with a small amount of cream or pomade and smooth the sides.",
      sides:
        "Keep the sides neat but not tight, with a soft taper at the sideburns and nape.",
      blending:
        "Blend the side length into the longer top so the part looks intentional rather than stepped.",
    },
    stylingTips:
      "Apply a light cream or medium-hold pomade to damp hair, comb the part into place, and smooth the sides with your palms.",
    products: ["Light cream", "Medium-hold pomade", "Comb"],
    trimmingFrequency: "Every 4-5 weeks",
  }),

  Pompadour: style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Classic pompadour",
    description:
      "A polished pompadour with short tapered sides and volume swept up and back from the forehead.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium on top",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that can hold volume and a smooth sweep.",
    recommendedLengths: lengths(
      "6-9 cm",
      "7-10 cm",
      "4-8 mm taper",
      "4-8 mm taper",
      "Short tapered sides with a tall, rounded front",
      "High at the front, low at the sides",
      "Polished volume with a controlled sweep",
    ),
    instructions: {
      top:
        "Leave 6-9 cm on top, keeping the longest length through the front so it can be swept upward.",
      texture:
        "Keep the top smooth rather than heavily layered; remove bulk underneath so the pompadour holds its shape.",
      front:
        "Build the front into a rounded rise and direct it back, away from the forehead.",
      finalStyling:
        "Blow-dry the front upward with a round brush, then set it with pomade or strong cream.",
      fade:
        "Keep the sides short with a low-to-mid taper so the volume on top stands out.",
      blending:
        "Blend the short sides into the raised top and avoid a heavy shelf above the ears.",
    },
    stylingTips:
      "Apply a strong-hold pomade to damp hair, blow-dry the front up and back, then use a comb to shape the roll. Finish with light spray if needed.",
    products: ["Strong-hold pomade", "Round brush", "Light hairspray"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Crew Cut": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Classic short cut",
    description:
      "A compact, low-maintenance crew cut with short tapered sides and a neat, slightly longer top.",
    maintenance: "Low Maintenance",
    hairLength: "Short",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that holds a short, upright shape.",
    recommendedLengths: lengths(
      "2.5-4 cm",
      "2.5-3.5 cm",
      "3-6 mm taper",
      "3-6 mm taper",
      "Short, compact, and rounded through the crown",
      "Low",
      "Natural matte finish with a clean outline",
    ),
    instructions: {
      top:
        "Leave roughly 2.5-4 cm on top, slightly longer at the front, with a soft rounded silhouette.",
      texture:
        "Point-cut the top for subtle movement and avoid heavy layering so thick hair keeps a clean line.",
      front:
        "Cut a short, slightly uneven fringe that can be brushed forward or lifted with the fingers.",
      finalStyling:
        "Apply a small amount of light cream or pomade, push the top forward, and lift the front slightly.",
      fade:
        "Use a low taper at the sideburn and nape rather than a high fade so the cut keeps its classic grown-in look.",
      blending:
        "Connect the top to the sides with a soft taper at the temples and crown transition.",
    },
    stylingTips:
      "Towel-dry, work a pea-sized amount of light cream through damp hair, push the top forward, and lift the front slightly with your fingers.",
    products: ["Light cream", "Matte pomade"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Slick Back": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Classic slick back",
    description:
      "A smooth, controlled slick back with connected short-to-medium sides and a polished finish.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium on top",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight or wavy hair with enough length and density to lie flat when combed back.",
    recommendedLengths: lengths(
      "5-8 cm",
      "6-9 cm",
      "6-12 mm taper",
      "6-12 mm taper",
      "Smooth back-swept top with neat, connected sides",
      "Low at the sides, moderate at the crown",
      "Glossy or natural polished finish",
    ),
    instructions: {
      top:
        "Leave 5-8 cm on top so the hair can be combed back without standing up.",
      texture:
        "Keep the top smooth and remove excess bulk underneath so the hair lies flat.",
      front:
        "Leave enough front length to sweep back cleanly without a short fringe.",
      finalStyling:
        "Apply pomade or styling cream and comb the hair back in one direction, smoothing the sides.",
      fade:
        "Use a low taper or scissor taper rather than a high fade to keep the classic slick-back balance.",
      blending:
        "Blend the sides into the back-swept top so the silhouette stays smooth.",
    },
    stylingTips:
      "Apply a water-based pomade to damp hair, comb everything back, and use a little more product on the front to hold the sweep.",
    products: ["Water-based pomade", "Comb", "Light grooming cream"],
    trimmingFrequency: "Every 4-5 weeks",
  }),

  "Medium Length Layers": style({
    family: "long",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Layered medium cut",
    description:
      "A medium-length layered cut that adds movement and softness while keeping the outline controlled.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight, wavy, or medium-thick hair that responds to layering and natural movement.",
    recommendedLengths: lengths(
      "8-12 cm",
      "9-12 cm",
      "6-10 cm",
      "8-10 cm",
      "Soft layered shape with movement through the lengths",
      "Moderate, balanced around the face",
      "Natural, airy finish",
    ),
    instructions: {
      top:
        "Leave 8-12 cm on top and layer the crown so the length does not collapse into a heavy block.",
      texture:
        "Layer through the mid-lengths and point-cut the ends to create movement without thinning the outline.",
      front:
        "Cut a soft, layered fringe that can be worn forward or swept to the side.",
      finalStyling:
        "Apply a light cream or sea-salt spray and scrunch or brush the layers into place.",
      sides:
        "Keep the sides connected to the top and remove only enough weight to stop the cut looking wide.",
      fade:
        "Use a low taper at the sideburns and nape; keep the length connected through the sides.",
      blending:
        "Blend the shorter face-framing layers into the longer back so the cut moves as one shape.",
    },
    stylingTips:
      "Use a light cream or sea-salt spray on damp hair, scrunch the layers, and let the hair dry naturally for a soft, lived-in finish.",
    products: ["Light cream", "Sea-salt spray", "Heat protectant"],
    trimmingFrequency: "Every 6-8 weeks",
  }),

  "French Crop": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.taper,
    category: "Short textured crop",
    description:
      "A short French crop with a textured fringe, tapered sides, and a clean, modern outline.",
    maintenance: "Low Maintenance",
    hairLength: "Short",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that can support a short, textured fringe.",
    recommendedLengths: lengths(
      "2-4 cm",
      "3-4 cm",
      "3-6 mm taper",
      "3-6 mm taper",
      "Short, square-ish top with a textured forward fringe",
      "Low",
      "Matte, textured finish",
    ),
    instructions: {
      top:
        "Keep 2-4 cm on top with enough length at the front for a short, textured fringe.",
      texture:
        "Point-cut the top heavily so the fringe looks piecey rather than like a flat block.",
      front:
        "Cut the fringe just above the eyebrows and texture the edge so it sits forward naturally.",
      finalStyling:
        "Apply matte clay and push the fringe forward, pinching the ends for definition.",
      fade:
        "Use a low-to-mid taper at the sides and keep the transition clean.",
      blending:
        "Blend the tapered sides into the short textured top without leaving a heavy ledge.",
    },
    stylingTips:
      "Rub a small amount of matte clay between your fingers, push the fringe forward, and pinch the ends. Avoid heavy pomade, which flattens the texture.",
    products: ["Matte clay", "Texture powder"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "High Fade with Volume": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "High fade with volume",
    description:
      "A high fade with concentrated volume on top for a sharp, modern silhouette.",
    maintenance: "Mid Maintenance",
    hairLength: "Short to medium on top",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that can hold volume above a tight fade.",
    recommendedLengths: lengths(
      "5-8 cm",
      "6-9 cm",
      "1-4 mm fade",
      "1-6 mm fade",
      "High faded sides with a tall, textured top",
      "High on top, very low at the sides",
      "Matte or natural volume with a clean fade",
    ),
    instructions: {
      top:
        "Leave 5-8 cm on top and keep the volume centered so the head does not look wide.",
      texture:
        "Layer and point-cut the top so it holds volume without looking like a solid block.",
      front:
        "Build the front upward and slightly back for a controlled lift.",
      finalStyling:
        "Apply matte paste or clay, lift the top, and keep the faded sides flat.",
      sides:
        "Take the fade high but keep it blended; the skin should not show unless the top has enough weight.",
      fade:
        "Use a high fade with a smooth transition from skin or shadow to the longer top.",
      blending:
        "Blend the fade into the top so there is a clean, deliberate transition.",
    },
    stylingTips:
      "Apply matte paste to damp hair and lift the top with a blow dryer or fingers. Keep the sides flat and avoid adding product directly to the fade.",
    products: ["Matte paste", "Strong-hold clay", "Blow dryer"],
    trimmingFrequency: "Every 2-3 weeks",
  }),

  "Faux Hawk": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Short faux hawk",
    description:
      "A short faux hawk with tight sides and a central ridge of textured length.",
    maintenance: "Mid Maintenance",
    hairLength: "Short to medium on top",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that can be styled into a central ridge.",
    recommendedLengths: lengths(
      "5-7 cm",
      "5-7 cm",
      "3-6 mm taper",
      "3-6 mm taper",
      "Narrow central ridge with tight tapered sides",
      "High in the center, low at the sides",
      "Matte, directional finish",
    ),
    instructions: {
      top:
        "Leave 5-7 cm through the center and keep the sides shorter to create the central ridge.",
      texture:
        "Point-cut the top so the ridge separates into texture rather than a single flat fin.",
      front:
        "Direct the front upward and slightly back, keeping the ridge narrow.",
      finalStyling:
        "Apply strong matte paste and pinch the center into a ridge with your fingers.",
      fade:
        "Keep the sides tight with a low-to-mid taper so the central height stands out.",
      blending:
        "Blend the sides upward into the center so the hawk looks integrated, not pasted on.",
    },
    stylingTips:
      "Use a strong matte paste or clay. Press the sides down, pull the center upward, and pinch the ridge to keep it narrow.",
    products: ["Strong matte paste", "Texture clay"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Side Part with Height": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Side part with height",
    description:
      "A side part with extra height at the front and a clean, tapered side profile.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium on top",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight or wavy hair with enough length to hold a raised side part.",
    recommendedLengths: lengths(
      "6-9 cm",
      "7-10 cm",
      "5-9 mm taper",
      "5-9 mm taper",
      "Raised side part with a clean taper",
      "Moderate height at the front, low sides",
      "Smooth, polished finish",
    ),
    instructions: {
      top:
        "Leave 6-9 cm on top and keep extra length on the heavier side of the part.",
      texture:
        "Remove bulk underneath so the hair can rise without collapsing.",
      front:
        "Lift the front on the heavier side and sweep it into the part.",
      finalStyling:
        "Blow-dry the front up and across, then set it with pomade or cream.",
      fade:
        "Keep the sides short with a low taper so the height at the front is balanced.",
      blending:
        "Blend the short sides into the raised part without a hard shelf.",
    },
    stylingTips:
      "Blow-dry the front upward and across before applying medium-hold pomade. Keep the sides flat so the height reads clearly.",
    products: ["Medium-hold pomade", "Round brush", "Light cream"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Textured Brush Up": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Textured brush up",
    description:
      "A short textured cut styled upward and slightly back for a clean, energetic shape.",
    maintenance: "Low Maintenance",
    hairLength: "Short to medium on top",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that holds an upward brushed finish.",
    recommendedLengths: lengths(
      "4-6 cm",
      "5-7 cm",
      "3-6 mm taper",
      "3-6 mm taper",
      "Short tapered sides with a brushed-up textured top",
      "Moderate height, low width",
      "Matte, textured finish",
    ),
    instructions: {
      top:
        "Leave 4-6 cm on top and point-cut the ends so the hair brushes up easily.",
      texture:
        "Add light texture through the top and avoid cutting it too short to style upward.",
      front:
        "Keep the front long enough to brush up and slightly back without a flat fringe.",
      finalStyling:
        "Apply matte clay and brush the top upward and back, then pinch the ends.",
      fade:
        "Use a low-to-mid taper so the sides stay clean and the brushed top stands out.",
      blending:
        "Blend the short sides into the textured top with a soft transition.",
    },
    stylingTips:
      "Apply matte clay to dry hair, brush the top upward and back, and use your fingers to break up the front for texture.",
    products: ["Matte clay", "Texture powder"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Angular Fringe": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Angular fringe cut",
    description:
      "A modern cut with an angular, textured fringe and short tapered sides.",
    maintenance: "Low Maintenance",
    hairLength: "Short to medium",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight, wavy, or thick hair that can hold a strong fringe line.",
    recommendedLengths: lengths(
      "3-5 cm",
      "4-6 cm",
      "3-7 mm taper",
      "3-7 mm taper",
      "Short sides with an angled, textured fringe",
      "Low",
      "Matte, piecey finish",
    ),
    instructions: {
      top:
        "Keep 3-5 cm on top and leave extra length at the front for the angular fringe.",
      texture:
        "Point-cut the fringe and top so the angle looks deliberate rather than jagged.",
      front:
        "Cut the fringe on a diagonal and texture the edge so it sits forward across the forehead.",
      finalStyling:
        "Apply matte clay and direct the fringe across the forehead, keeping the angle visible.",
      fade:
        "Use a low-to-mid taper at the sides to keep the fringe as the focus.",
      blending:
        "Blend the sides into the fringe without rounding off the angular edge.",
    },
    stylingTips:
      "Use a small amount of matte clay and push the fringe across the forehead. Keep the sides flat so the angle remains sharp.",
    products: ["Matte clay", "Light texture spray"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Undercut with Volume": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Undercut with volume",
    description:
      "A disconnected undercut with short sides and a longer, voluminous top.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium on top",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that can carry volume above a disconnected side.",
    recommendedLengths: lengths(
      "6-9 cm",
      "7-10 cm",
      "2-5 mm undercut",
      "2-6 mm undercut",
      "Disconnected short sides with a tall, textured top",
      "High on top, very low at the sides",
      "Matte or polished volume with a sharp disconnect",
    ),
    instructions: {
      top:
        "Leave 6-9 cm on top and keep the volume centered so the top does not look too wide.",
      texture:
        "Layer and point-cut the top so it holds volume while staying movable.",
      front:
        "Lift the front upward and slightly back, keeping the outline controlled.",
      finalStyling:
        "Apply strong paste or clay, lift the top, and keep the undercut sides flat.",
      sides:
        "Cut the sides short and disconnected from the top, with a clean line around the head.",
      fade:
        "Use a short undercut or low fade; keep the disconnect intentional rather than blended away.",
      blending:
        "Keep the undercut line clean and let the top fall naturally over it.",
    },
    stylingTips:
      "Apply strong-hold paste to damp hair, lift the top with a blow dryer, and keep the undercut sides flat with a small amount of cream.",
    products: ["Strong-hold paste", "Blow dryer", "Matte clay"],
    trimmingFrequency: "Every 2-4 weeks",
  }),

  "Buzz Cut": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Short buzz cut",
    description:
      "A uniform short buzz cut with a clean, low-maintenance outline.",
    maintenance: "Low Maintenance",
    hairLength: "Short",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Most hair types, provided the growth is even enough for a uniform short length.",
    recommendedLengths: lengths(
      "3-6 mm",
      "3-6 mm",
      "1.5-4 mm",
      "1.5-4 mm",
      "Uniform short length with a clean neckline",
      "Very low",
      "Clean, matte finish",
    ),
    instructions: {
      top:
        "Use a consistent guard length across the top and keep the crown even.",
      texture:
        "Do not over-layer a buzz cut; keep the length uniform and remove only stray hairs.",
      front:
        "Follow the natural hairline and avoid cutting a hard straight line across the forehead.",
      finalStyling:
        "Apply a light moisturizer or matte cream only if the scalp feels dry; the cut needs little styling.",
      fade:
        "Blend the sides into the top with a short taper at the sideburns and nape.",
      blending:
        "Keep the transition between the top and sides smooth so the cut looks intentional.",
    },
    stylingTips:
      "Keep the scalp moisturized and use a small amount of matte cream if you want a little definition. Re-trim regularly to keep the length even.",
    products: ["Scalp moisturizer", "Matte cream", "Clipper"],
    trimmingFrequency: "Every 2-3 weeks",
  }),

  "Textured Crop": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.curly,
    category: "Textured crop",
    description:
      "A short crop with textured length on top and tapered sides for a soft, modern finish.",
    maintenance: "Low Maintenance",
    hairLength: "Short",
    hairTypes: ["Wavy", "Curly", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Wavy, curly, or thick hair with enough natural texture to hold a short crop.",
    recommendedLengths: lengths(
      "2.5-4 cm",
      "3-4 cm",
      "3-6 mm taper",
      "3-6 mm taper",
      "Short textured top with tapered sides",
      "Low",
      "Soft, matte texture",
    ),
    instructions: {
      top:
        "Leave 2.5-4 cm on top and cut with the natural texture rather than against it.",
      texture:
        "Point-cut and lightly slice the top so the crop looks soft and piecey.",
      front:
        "Keep the fringe textured and slightly uneven so it does not form a heavy block.",
      finalStyling:
        "Apply a light cream or texture paste and scrunch the top into place.",
      sides:
        "Taper the sides conservatively and avoid a hard line that would fight the texture.",
      blending:
        "Blend the tapered sides into the textured top without flattening the ends.",
    },
    stylingTips:
      "Apply a light cream or texture paste to damp hair and scrunch the top. Avoid heavy products that weigh down the texture.",
    products: ["Light cream", "Texture paste", "Sea-salt spray"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Classic Side Part": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Classic side part",
    description:
      "A tailored side part with a clean part line, medium top, and neatly tapered sides.",
    maintenance: "Low Maintenance",
    hairLength: "Short to medium",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight or wavy hair that can be combed into a clean part.",
    recommendedLengths: lengths(
      "4-6 cm",
      "5-7 cm",
      "5-10 mm taper",
      "5-10 mm taper",
      "Tailored side part with a neat taper",
      "Low to moderate",
      "Smooth, groomed finish",
    ),
    instructions: {
      top:
        "Leave 4-6 cm on top and cut the part on its natural line.",
      texture:
        "Keep the top smooth and remove only enough bulk to make it lie flat.",
      front:
        "Cut a soft fringe that sweeps into the part without covering the eyes.",
      finalStyling:
        "Apply light pomade or cream, comb the part, and smooth the sides.",
      fade:
        "Use a low taper at the sideburns and nape so the cut stays classic.",
      blending:
        "Blend the sides into the top so the part looks clean from every angle.",
    },
    stylingTips:
      "Comb the part into damp hair with a light pomade, then smooth the sides with your palms. Keep the finish natural rather than overly glossy.",
    products: ["Light pomade", "Comb", "Grooming cream"],
    trimmingFrequency: "Every 4-5 weeks",
  }),

  "Ivy League": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Ivy League cut",
    description:
      "A neat Ivy League cut with a short top, tapered sides, and a clean collegiate finish.",
    maintenance: "Low Maintenance",
    hairLength: "Short",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight or wavy hair that looks neat at a short-to-medium top length.",
    recommendedLengths: lengths(
      "3-5 cm",
      "4-5 cm",
      "3-7 mm taper",
      "3-7 mm taper",
      "Neat short top with tapered sides",
      "Low",
      "Clean, natural finish",
    ),
    instructions: {
      top:
        "Leave 3-5 cm on top and keep the front slightly longer so it can be combed.",
      texture:
        "Point-cut lightly for movement while keeping the top neat enough to comb.",
      front:
        "Cut a short, soft fringe that can be swept to the side.",
      finalStyling:
        "Apply a small amount of light cream and comb the top into place.",
      fade:
        "Use a low taper at the sideburns and nape for a clean but grown-in finish.",
      blending:
        "Blend the sides into the short top without a hard line.",
    },
    stylingTips:
      "Use a small amount of light cream or pomade on damp hair and comb the top slightly to the side. Keep the finish neat but not stiff.",
    products: ["Light cream", "Comb", "Matte pomade"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Medium Length Wavy Layers": style({
    family: "long",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Medium wavy layers",
    description:
      "A medium-length wavy cut with soft layers that add movement and balance around the face.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Wavy", "Curly", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Wavy, curly, or thick hair with natural movement and enough length to layer.",
    recommendedLengths: lengths(
      "9-13 cm",
      "10-13 cm",
      "7-10 cm",
      "8-11 cm",
      "Soft medium layers with visible wave movement",
      "Moderate, balanced around the face",
      "Natural, airy wave finish",
    ),
    instructions: {
      top:
        "Leave 9-13 cm on top and layer the crown so the waves can move without collapsing.",
      texture:
        "Cut layers through the mid-lengths and point-cut the ends to encourage the natural wave.",
      front:
        "Keep a soft face-framing fringe or side sweep that follows the wave pattern.",
      finalStyling:
        "Apply wave cream or sea-salt spray to damp hair and scrunch the layers into place.",
      sides:
        "Keep the sides connected and remove only enough weight to stop the cut looking wide.",
      blending:
        "Blend the face-framing layers into the back so the waves flow as one shape.",
    },
    stylingTips:
      "Apply a wave cream or sea-salt spray to damp hair, scrunch the layers, and let them air-dry or use a diffuser on low heat.",
    products: ["Wave cream", "Sea-salt spray", "Diffuser"],
    trimmingFrequency: "Every 6-8 weeks",
  }),

  "Short Pompadour": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Short pompadour",
    description:
      "A compact pompadour with short tapered sides and a controlled lift at the front.",
    maintenance: "Mid Maintenance",
    hairLength: "Short to medium",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that can hold a short, lifted front.",
    recommendedLengths: lengths(
      "4-6 cm",
      "5-7 cm",
      "3-6 mm taper",
      "3-6 mm taper",
      "Short tapered sides with a compact lifted front",
      "Moderate at the front, low at the sides",
      "Smooth, controlled finish",
    ),
    instructions: {
      top:
        "Leave 4-6 cm on top and keep the longest length at the front for the lift.",
      texture:
        "Remove bulk underneath so the short pompadour holds its shape without looking heavy.",
      front:
        "Build a compact lift and direct it up and back, keeping the height controlled.",
      finalStyling:
        "Apply medium-hold pomade and blow-dry the front up and back.",
      fade:
        "Keep the sides short with a low-to-mid taper so the front lift stays balanced.",
      blending:
        "Blend the sides into the raised front without a heavy step.",
    },
    stylingTips:
      "Apply medium-hold pomade to damp hair, blow-dry the front upward, and comb it back into a compact roll. Keep the sides flat.",
    products: ["Medium-hold pomade", "Round brush", "Comb"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Textured Fringe": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Textured fringe cut",
    description:
      "A medium-soft cut with a textured fringe that adds width and breaks up the forehead.",
    maintenance: "Low Maintenance",
    hairLength: "Short to medium",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight, wavy, or thick hair that can hold a textured forward fringe.",
    recommendedLengths: lengths(
      "5-7 cm",
      "6-8 cm",
      "5-10 mm taper",
      "5-10 mm taper",
      "Soft textured fringe with connected sides",
      "Low to moderate",
      "Matte, piecey finish",
    ),
    instructions: {
      top:
        "Leave 5-7 cm on top and keep the front long enough to form a soft fringe.",
      texture:
        "Point-cut the fringe and top so the ends separate and the fringe does not look like a solid block.",
      front:
        "Cut the fringe to sit just above the eyebrows and direct it forward across the forehead.",
      finalStyling:
        "Apply a light matte cream and push the fringe forward, separating the ends with your fingers.",
      sides:
        "Keep the sides connected and lightly tapered so the fringe remains the focus.",
      blending:
        "Blend the sides into the textured fringe without flattening the front.",
    },
    stylingTips:
      "Apply a light matte cream to damp hair and push the fringe forward. Pinch the ends for texture and keep the sides smooth.",
    products: ["Matte cream", "Texture spray", "Comb"],
    trimmingFrequency: "Every 4-5 weeks",
  }),

  "Side Swept Hair": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Side-swept medium cut",
    description:
      "A medium-length cut with a soft side sweep that frames the forehead and adds movement.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight, wavy, or medium-thick hair that can be swept across the forehead.",
    recommendedLengths: lengths(
      "7-10 cm",
      "8-11 cm",
      "5-9 cm",
      "7-9 cm",
      "Medium side-swept top with soft connected sides",
      "Moderate at the front, low at the sides",
      "Smooth, natural sweep",
    ),
    instructions: {
      top:
        "Leave 7-10 cm on top and keep the longest length on the side the hair sweeps toward.",
      texture:
        "Remove heavy bulk and point-cut the ends so the sweep stays soft and movable.",
      front:
        "Cut the fringe to sweep across the forehead without covering the eyes.",
      finalStyling:
        "Apply light cream or pomade and sweep the front across, keeping the finish natural.",
      sides:
        "Keep the sides connected and softly tapered so the sweep looks balanced.",
      blending:
        "Blend the sides into the swept top so there is no hard line at the temple.",
    },
    stylingTips:
      "Apply a light cream to damp hair, comb the front across the forehead, and use your fingers to keep the sweep soft rather than glued down.",
    products: ["Light cream", "Medium-hold pomade", "Comb"],
    trimmingFrequency: "Every 5-6 weeks",
  }),

  "Low Taper with Texture": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.taper,
    category: "Low taper with texture",
    description:
      "A low taper cut with textured length through the top and a soft, natural outline.",
    maintenance: "Low Maintenance",
    hairLength: "Short",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight, wavy, or thick hair that holds texture above a low taper.",
    recommendedLengths: lengths(
      "4-6 cm",
      "5-7 cm",
      "4-8 mm low taper",
      "4-8 mm low taper",
      "Low tapered sides with a textured top",
      "Low to moderate",
      "Natural matte finish",
    ),
    instructions: {
      top:
        "Leave 4-6 cm on top and point-cut the ends for movement.",
      texture:
        "Add texture through the top while keeping the sides smooth and tapered.",
      front:
        "Cut a soft, textured fringe that can be worn forward or slightly lifted.",
      finalStyling:
        "Apply light matte cream and finger-style the top, keeping the taper clean.",
      fade:
        "Keep the taper low at the sideburns and nape; avoid taking it too high.",
      blending:
        "Blend the low taper into the textured top with a soft transition.",
    },
    stylingTips:
      "Use a light matte cream on damp hair and finger-style the top. Keep the low taper clean and avoid adding product to the sides.",
    products: ["Light matte cream", "Texture paste"],
    trimmingFrequency: "Every 3-4 weeks",
  }),

  "Curtain Hairstyle": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Curtain hairstyle",
    description:
      "A medium-length curtain cut with a soft center or side part and face-framing length.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair with enough length to fall into a curtain shape.",
    recommendedLengths: lengths(
      "9-13 cm",
      "10-14 cm",
      "6-9 cm",
      "8-11 cm",
      "Medium curtain with face-framing length",
      "Moderate at the sides, controlled at the crown",
      "Soft, natural finish",
    ),
    instructions: {
      top:
        "Leave 9-13 cm on top and keep the front long enough to part into curtains.",
      texture:
        "Layer the front and mid-lengths so the curtains fall softly instead of hanging heavily.",
      front:
        "Cut a center or soft side part and direct the fringe away from the face on both sides.",
      finalStyling:
        "Apply light cream to damp hair, part the front, and let it dry naturally or use a low-heat diffuser.",
      sides:
        "Keep the sides connected to the front length and remove only enough weight to control width.",
      blending:
        "Blend the face-framing curtains into the back so the shape stays balanced.",
    },
    stylingTips:
      "Apply a light cream to damp hair, create the part, and push the front sections away from the face. Let them air-dry for a soft curtain.",
    products: ["Light cream", "Sea-salt spray", "Comb"],
    trimmingFrequency: "Every 6-8 weeks",
  }),

  "Natural Wavy Hair": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Natural wavy cut",
    description:
      "A medium-length cut that works with the natural wave pattern and keeps the outline soft.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Wavy", "Curly", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Wavy or curly hair with a natural pattern that holds shape without heavy styling.",
    recommendedLengths: lengths(
      "8-12 cm",
      "9-12 cm",
      "6-9 cm",
      "8-10 cm",
      "Medium natural wave with soft, connected layers",
      "Moderate at the sides",
      "Natural, airy wave finish",
    ),
    instructions: {
      top:
        "Leave 8-12 cm on top and cut with the natural wave direction.",
      texture:
        "Layer lightly and point-cut the ends so the wave pattern stays intact.",
      front:
        "Keep a soft, natural fringe that follows the wave rather than a straight-across line.",
      finalStyling:
        "Apply wave cream or leave-in conditioner to damp hair and scrunch gently.",
      sides:
        "Keep the sides connected and remove only enough bulk to stop the waves looking wide.",
      blending:
        "Blend the layers so the natural wave flows from the sides into the top.",
    },
    stylingTips:
      "Apply a wave cream or leave-in conditioner to damp hair, scrunch gently, and air-dry or diffuse on low heat.",
    products: ["Wave cream", "Leave-in conditioner", "Diffuser"],
    trimmingFrequency: "Every 6-8 weeks",
  }),

  "Layered Quiff": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Layered quiff",
    description:
      "A medium-layered quiff with soft height at the front and movement through the top.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that can hold a soft, layered lift.",
    recommendedLengths: lengths(
      "7-10 cm",
      "8-11 cm",
      "5-9 cm",
      "7-9 cm",
      "Layered top with a soft lifted front",
      "Moderate at the front, controlled at the sides",
      "Textured, natural finish",
    ),
    instructions: {
      top:
        "Leave 7-10 cm on top and layer the crown so the quiff has movement.",
      texture:
        "Point-cut the layers to create separation and stop the front from looking solid.",
      front:
        "Direct the front up and slightly back, keeping the lift soft and layered.",
      finalStyling:
        "Apply light paste or cream and lift the front with your fingers or a blow dryer.",
      sides:
        "Keep the sides connected and softly tapered so they do not compete with the front.",
      blending:
        "Blend the layered top into the sides without flattening the quiff.",
    },
    stylingTips:
      "Apply a light paste to damp hair, lift the front with a blow dryer, and use your fingers to separate the layers.",
    products: ["Light paste", "Blow dryer", "Texture spray"],
    trimmingFrequency: "Every 5-6 weeks",
  }),

  "Side Swept Hairstyle": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Side-swept cut",
    description:
      "A medium side-swept style with soft length across the forehead and a natural, balanced outline.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight or wavy hair with enough length to sweep across the forehead.",
    recommendedLengths: lengths(
      "7-10 cm",
      "8-11 cm",
      "5-9 cm",
      "7-9 cm",
      "Medium side-swept front with connected sides",
      "Moderate at the front, low at the sides",
      "Smooth, natural sweep",
    ),
    instructions: {
      top:
        "Leave 7-10 cm on top and keep the front long enough to sweep across.",
      texture:
        "Remove bulk and point-cut the ends so the sweep stays soft and movable.",
      front:
        "Cut the fringe to sweep across the forehead and stop before the eyes.",
      finalStyling:
        "Apply light cream and comb the front across, keeping the finish natural.",
      sides:
        "Keep the sides connected and softly tapered so the sweep looks balanced.",
      blending:
        "Blend the side length into the swept top without a hard temple line.",
    },
    stylingTips:
      "Apply a light cream to damp hair, comb the front across the forehead, and use your fingers to keep the sweep soft.",
    products: ["Light cream", "Comb", "Medium-hold pomade"],
    trimmingFrequency: "Every 5-6 weeks",
  }),

  "Messy Fringe": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Messy fringe cut",
    description:
      "A relaxed medium cut with a deliberately textured, messy fringe and soft sides.",
    maintenance: "Low Maintenance",
    hairLength: "Short to medium",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that looks good with a broken-up fringe.",
    recommendedLengths: lengths(
      "5-8 cm",
      "6-9 cm",
      "5-10 mm taper",
      "5-10 mm taper",
      "Textured messy fringe with soft, connected sides",
      "Low to moderate",
      "Matte, piecey finish",
    ),
    instructions: {
      top:
        "Leave 5-8 cm on top and keep the fringe long enough to break up naturally.",
      texture:
        "Point-cut and slice the fringe so it looks deliberately uneven rather than blunt.",
      front:
        "Cut the fringe to sit around the eyebrows and direct it forward with a slightly irregular edge.",
      finalStyling:
        "Apply matte clay or texture paste and push the fringe forward, pinching the ends.",
      sides:
        "Keep the sides softly tapered so the messy fringe stays the focus.",
      blending:
        "Blend the sides into the textured fringe without making the outline too neat.",
    },
    stylingTips:
      "Use a small amount of matte clay or texture paste, push the fringe forward, and pinch the ends. Keep the sides flat and the fringe loose.",
    products: ["Matte clay", "Texture paste", "Sea-salt spray"],
    trimmingFrequency: "Every 4-5 weeks",
  }),

  "Layered Medium Hair": style({
    family: "long",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Layered medium hair",
    description:
      "A medium-length layered cut with soft face-framing pieces and natural movement.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Straight", "Wavy", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Straight, wavy, or thick hair that benefits from soft layering.",
    recommendedLengths: lengths(
      "9-13 cm",
      "10-14 cm",
      "7-10 cm",
      "8-11 cm",
      "Soft layered medium shape with face-framing length",
      "Moderate, balanced through the sides",
      "Natural, airy finish",
    ),
    instructions: {
      top:
        "Leave 9-13 cm on top and layer the crown so the length moves.",
      texture:
        "Layer through the mid-lengths and point-cut the ends to keep the shape light.",
      front:
        "Cut soft face-framing pieces that can be worn forward or swept back.",
      finalStyling:
        "Apply light cream or sea-salt spray and scrunch or brush the layers into place.",
      sides:
        "Keep the sides connected and remove only enough weight to control width.",
      blending:
        "Blend the face-framing layers into the back so the cut flows as one shape.",
    },
    stylingTips:
      "Apply a light cream or sea-salt spray to damp hair, scrunch the layers, and let them dry naturally for a soft finish.",
    products: ["Light cream", "Sea-salt spray", "Comb"],
    trimmingFrequency: "Every 6-8 weeks",
  }),

  "Natural Side Part": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Natural side part",
    description:
      "A soft, natural side part with medium length and a relaxed, unforced finish.",
    maintenance: "Low Maintenance",
    hairLength: "Medium",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight or wavy hair that can hold a soft part without heavy product.",
    recommendedLengths: lengths(
      "6-9 cm",
      "7-10 cm",
      "5-8 cm",
      "6-9 cm",
      "Soft side part with natural movement",
      "Low to moderate",
      "Natural, slightly textured finish",
    ),
    instructions: {
      top:
        "Leave 6-9 cm on top and cut the part on its natural line.",
      texture:
        "Point-cut lightly so the top has movement rather than a flat, slick finish.",
      front:
        "Cut a soft fringe that follows the part and can fall naturally.",
      finalStyling:
        "Apply a small amount of light cream and comb the part into place without over-smoothing.",
      sides:
        "Keep the sides connected and softly tapered so the part looks relaxed.",
      blending:
        "Blend the sides into the top so the part looks natural from every angle.",
    },
    stylingTips:
      "Use a small amount of light cream on damp hair, comb the part, and let the hair dry naturally for a soft finish.",
    products: ["Light cream", "Comb", "Sea-salt spray"],
    trimmingFrequency: "Every 5-6 weeks",
  }),

  "Side Swept Fringe": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.straight,
    category: "Side-swept fringe",
    description:
      "A medium cut with a side-swept fringe that adds width and breaks up the forehead.",
    maintenance: "Low Maintenance",
    hairLength: "Short to medium",
    hairTypes: ["Straight", "Wavy", "Medium-thick"],
    hairDensity: "Medium",
    textureCompatibility:
      "Straight or wavy hair with enough length to sweep the fringe across.",
    recommendedLengths: lengths(
      "5-8 cm",
      "6-9 cm",
      "5-8 mm taper",
      "5-8 mm taper",
      "Side-swept fringe with soft connected sides",
      "Low to moderate",
      "Natural sweep with a soft finish",
    ),
    instructions: {
      top:
        "Leave 5-8 cm on top and keep the front long enough to sweep across.",
      texture:
        "Point-cut the fringe so it moves and does not sit as a heavy block.",
      front:
        "Cut the fringe to sweep diagonally across the forehead and stop before the eyes.",
      finalStyling:
        "Apply light cream and direct the fringe across, keeping the edge soft.",
      sides:
        "Keep the sides softly tapered so the fringe remains the focus.",
      blending:
        "Blend the sides into the swept fringe with a soft temple transition.",
    },
    stylingTips:
      "Apply a light cream to damp hair, sweep the fringe across the forehead, and use your fingers to keep it soft.",
    products: ["Light cream", "Comb", "Texture spray"],
    trimmingFrequency: "Every 4-5 weeks",
  }),

  "Natural Wavy Hairstyle": style({
    family: "medium",
    imageUrl: HAIRSTYLE_IMAGES.wavy,
    category: "Natural wavy hairstyle",
    description:
      "A medium-length cut that keeps the natural wave pattern and adds soft width through the sides.",
    maintenance: "Mid Maintenance",
    hairLength: "Medium",
    hairTypes: ["Wavy", "Curly", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Wavy or curly hair with a natural pattern that holds shape without heavy styling.",
    recommendedLengths: lengths(
      "8-12 cm",
      "9-13 cm",
      "6-9 cm",
      "8-10 cm",
      "Medium natural wave with soft layers",
      "Moderate through the sides",
      "Natural, airy finish",
    ),
    instructions: {
      top:
        "Leave 8-12 cm on top and cut with the natural wave direction.",
      texture:
        "Layer lightly and point-cut the ends so the wave stays intact.",
      front:
        "Keep a soft natural fringe that follows the wave rather than a straight line.",
      finalStyling:
        "Apply wave cream or leave-in conditioner to damp hair and scrunch gently.",
      sides:
        "Keep the sides connected and remove only enough weight to stop the waves looking wide.",
      blending:
        "Blend the layers so the wave flows from the sides into the top.",
    },
    stylingTips:
      "Apply a wave cream or leave-in conditioner to damp hair, scrunch gently, and air-dry or diffuse on low heat.",
    products: ["Wave cream", "Leave-in conditioner", "Diffuser"],
    trimmingFrequency: "Every 6-8 weeks",
  }),

  "Short Textured Hair": style({
    family: "short",
    imageUrl: HAIRSTYLE_IMAGES.curly,
    category: "Short textured cut",
    description:
      "A short textured cut with soft, piecey length on top and clean tapered sides.",
    maintenance: "Low Maintenance",
    hairLength: "Short",
    hairTypes: ["Wavy", "Curly", "Thick"],
    hairDensity: "Medium to thick",
    textureCompatibility:
      "Wavy, curly, or thick hair with enough texture to hold a short, piecey shape.",
    recommendedLengths: lengths(
      "3-5 cm",
      "4-5 cm",
      "3-6 mm taper",
      "3-6 mm taper",
      "Short textured top with clean tapered sides",
      "Low",
      "Matte, piecey finish",
    ),
    instructions: {
      top:
        "Leave 3-5 cm on top and cut with the natural texture rather than against it.",
      texture:
        "Point-cut and lightly slice the top so the texture separates and looks intentional.",
      front:
        "Keep the fringe short, textured, and slightly uneven so it sits naturally.",
      finalStyling:
        "Apply a light texture paste and pinch the top into place.",
      sides:
        "Taper the sides conservatively and avoid a hard line that fights the texture.",
      blending:
        "Blend the tapered sides into the textured top without flattening the ends.",
    },
    stylingTips:
      "Apply a light texture paste to damp hair and pinch the top into place. Avoid heavy products that flatten the texture.",
    products: ["Texture paste", "Light cream", "Sea-salt spray"],
    trimmingFrequency: "Every 3-4 weeks",
  }),
};

const SHAPE_HAIRSTYLES = {
  oval: [
    {
      name: "Classic Taper",
      why: "The gradual taper trims weight from the sides while the soft top preserves the oval face's natural balance. The clean neckline keeps the silhouette neat without making the face look longer or wider.",
      advice:
        "Keep the taper gradual and the neckline clean; avoid a heavy shelf at the crown.",
    },
    {
      name: "Textured Quiff",
      why: "A textured quiff adds controlled height and movement at the front, which gives an oval face a sharper modern edge without disturbing its symmetry. The short sides keep the width in check.",
      advice:
        "Keep the front lift moderate and texture the ends; avoid over-fading the sides.",
    },
    {
      name: "Side Part",
      why: "The side part works with the oval face's balanced proportions and adds a clean, classic structure. A moderate top and softly tapered sides keep the look polished rather than narrow.",
      advice:
        "Follow the natural part line, keep the sides neat, and avoid too much volume at the crown.",
    },
    {
      name: "Pompadour",
      why: "The pompadour's front volume creates a strong, polished profile that an oval face can carry without looking unbalanced. Tight sides stop the extra height from turning into width.",
      advice:
        "Keep the sides short and the front lift controlled; do not sweep the volume too far to one side.",
    },
    {
      name: "Crew Cut",
      why: "A crew cut keeps the oval face's proportions intact with a compact top and clean tapered sides. It is a low-effort shape that looks deliberate rather than flat.",
      advice:
        "Keep the top short, soften the temple corners, and preserve a natural hairline.",
    },
    {
      name: "Slick Back",
      why: "Slicked-back length exposes the oval face's balanced structure and creates a smooth, confident outline. The connected sides keep the look classic instead of severe.",
      advice:
        "Keep the sides neat and the finish controlled; avoid excessive shine or an overly tall front.",
    },
    {
      name: "Medium Length Layers",
      why: "Soft layers add movement around an oval face without changing its symmetry. The medium length frames the face and keeps the outline relaxed rather than boxy.",
      advice:
        "Layer around the face, keep the ends light, and avoid adding bulk at the sides.",
    },
    {
      name: "French Crop",
      why: "The short French crop frames an oval face with a textured fringe and clean tapered sides. It keeps the forehead balanced and adds a modern finish without extra height.",
      advice:
        "Keep the fringe textured rather than blunt and taper the sides cleanly.",
    },
  ],
  round: [
    {
      name: "Textured Quiff",
      why: "The quiff's vertical lift and tight sides create a longer visual line through a round face. Texture at the front adds definition without widening the cheeks.",
      advice:
        "Build height at the front and keep the sides tight; avoid adding width around the ears.",
    },
    {
      name: "High Fade with Volume",
      why: "A high fade removes weight from the sides while the voluminous top draws the eye upward. Together they make a round face look narrower and more structured.",
      advice:
        "Keep the volume centered on top and the fade clean; do not leave bulk above the ears.",
    },
    {
      name: "Pompadour",
      why: "The pompadour's tall front adds vertical length to a round face and keeps the cheeks from dominating. Short sides stop the style from looking wide.",
      advice:
        "Sweep the volume up and back rather than out to the sides, and keep the sides close.",
    },
    {
      name: "Faux Hawk",
      why: "A faux hawk creates a narrow central ridge that elongates a round face. Tight sides reduce width and make the face look more angular.",
      advice:
        "Keep the ridge narrow and the sides tight; avoid making the center too tall or wide.",
    },
    {
      name: "Side Part with Height",
      why: "A raised side part adds diagonal lift that breaks up the roundness of the face. The shorter sides keep the overall shape compact.",
      advice:
        "Direct the height up and across, and keep the sides flat rather than rounded.",
    },
    {
      name: "Textured Brush Up",
      why: "Brushing the textured top upward and back adds length to a round face. The short, clean sides stop the cut from adding width.",
      advice:
        "Brush the top up and slightly back, and keep the sides short and neat.",
    },
    {
      name: "Angular Fringe",
      why: "An angular fringe introduces straight lines and corners that contrast with a round face. The textured edge adds definition without covering the whole forehead.",
      advice:
        "Keep the fringe angled and piecey rather than rounded, and taper the sides cleanly.",
    },
    {
      name: "Undercut with Volume",
      why: "The disconnected undercut removes side bulk while the longer top adds height. This combination gives a round face a sharper, more elongated silhouette.",
      advice:
        "Keep the undercut clean and the top volume centered; avoid a wide, rounded top.",
    },
  ],
  square: [
    {
      name: "Buzz Cut",
      why: "A buzz cut keeps the square jaw visible without adding bulk around it. The uniform short length looks clean, confident, and low-maintenance.",
      advice:
        "Keep the sides blended and soften the temple corners; do not cut a hard square line.",
    },
    {
      name: "Crew Cut",
      why: "The crew cut's short top and tapered sides keep the focus on a strong square jaw instead of adding bulk around it. A soft taper at the temples stops the cut from looking too blocky.",
      advice:
        "Keep the top compact and soften the temple corners rather than cutting a hard square line.",
    },
    {
      name: "Textured Crop",
      why: "A textured crop softens the strong angles of a square face with a broken-up fringe and tapered sides. The texture keeps the cut from looking like a solid block.",
      advice:
        "Keep the fringe textured and the sides tapered; avoid heavy, boxy corners.",
    },
    {
      name: "Classic Side Part",
      why: "The structure of a classic side part complements a square jaw without competing with it. A neat top and tapered sides keep the face looking balanced and polished.",
      advice:
        "Keep the part clean and the sides moderate; avoid adding extra width at the temples.",
    },
    {
      name: "Textured Brush Up",
      why: "Brushing a textured top upward draws attention away from the width of the jaw and adds a modern edge. Tight sides keep the square shape from looking heavier.",
      advice:
        "Keep the sides tight and focus the texture upward; avoid a flat, helmet-like top.",
    },
    {
      name: "Ivy League",
      why: "The Ivy League's neat short top and tapered sides suit a square face's strong structure. It looks intentional and collegiate without exaggerating the jaw.",
      advice:
        "Keep the top short and the sideburns neat; preserve a natural hairline.",
    },
    {
      name: "Medium Length Wavy Layers",
      why: "Soft waves and layers add movement that balances a square jaw. The medium length keeps the face from looking too hard or angular.",
      advice:
        "Keep the layers soft around the jaw and avoid adding bulk at the sides.",
    },
    {
      name: "Short Pompadour",
      why: "A short pompadour adds controlled height that balances a strong square jaw. The compact sides keep the cut sharp without making the face look wider.",
      advice:
        "Keep the sides short and the front lift moderate; avoid a heavy, wide roll.",
    },
  ],
  heart: [
    {
      name: "Textured Fringe",
      why: "On a heart-shaped face, a textured fringe softens a wider forehead and adds visual weight across the upper face. The piecey finish keeps the fringe from looking heavy or helmet-like.",
      advice:
        "Keep the fringe full but textured, and avoid a blunt, straight-across cut.",
    },
    {
      name: "Side Swept Hair",
      why: "On a heart-shaped face, a side sweep breaks up the width of the forehead and draws attention across the face rather than down to a narrower chin. Soft volume keeps the look balanced.",
      advice:
        "Sweep the front across the forehead and keep the volume at the sides, not the crown.",
    },
    {
      name: "Medium Length Layers",
      why: "Soft medium layers add width around the jaw and chin, which balances a heart-shaped face. The movement keeps the lower face from looking too narrow.",
      advice:
        "Start the layers around the chin and avoid adding volume at the temples.",
    },
    {
      name: "Classic Side Part",
      why: "A classic side part breaks up a wider forehead on a heart-shaped face and creates a clean, balanced frame. The tapered sides keep the face from looking top-heavy.",
      advice:
        "Keep the part low and the sides moderate; avoid a tight, severe finish.",
    },
    {
      name: "Low Taper with Texture",
      why: "A low taper keeps some weight through the sides, which helps balance a heart-shaped face. The textured top adds interest without widening the forehead.",
      advice:
        "Keep the taper low, leave soft weight through the sides, and texture the top.",
    },
    {
      name: "Curtain Hairstyle",
      why: "Curtains frame the forehead of a heart-shaped face and soften its wider upper half while adding movement around the cheekbones. The center or side part keeps the look balanced.",
      advice:
        "Keep the curtains parted and the length around the cheekbones; avoid a wide, heavy fringe.",
    },
    {
      name: "Natural Wavy Hair",
      why: "On a heart-shaped face, natural waves add soft width through the lower face and reduce the contrast between a wider forehead and a narrower chin. The relaxed texture keeps the shape friendly.",
      advice:
        "Keep the waves natural and avoid building too much height at the crown.",
    },
    {
      name: "Layered Quiff",
      why: "A layered quiff adds soft height while the layers keep the front from looking too heavy. It gives a heart-shaped face movement and balance without extra width.",
      advice:
        "Keep the front lift soft and use layers to frame the face rather than widening the temples.",
    },
  ],
  diamond: [
    {
      name: "Textured Fringe",
      why: "A textured fringe adds width across the forehead and softens prominent cheekbones, which balances a diamond face. The broken-up edge keeps the fringe from looking severe.",
      advice:
        "Keep the fringe forward and textured, and avoid cutting it too short.",
    },
    {
      name: "Side Swept Hairstyle",
      why: "On a diamond-shaped face, a side sweep adds width at the forehead and moves attention away from the cheekbones. Soft volume through the front keeps the face from looking too narrow at the top.",
      advice:
        "Keep the volume at the front and side, not directly over the cheekbones.",
    },
    {
      name: "Medium Length Wavy Layers",
      why: "Soft waves and layers add width at the forehead and jaw, balancing a diamond face's cheekbones. The medium length keeps the silhouette relaxed.",
      advice:
        "Keep the layers light around the cheekbones and add soft width at the ends.",
    },
    {
      name: "Classic Taper",
      why: "On a diamond-shaped face, a classic taper keeps the sides clean while leaving enough softness at the temples to balance prominent cheekbones. The natural top keeps the face from looking top-heavy.",
      advice:
        "Keep the taper soft at the temples and the top moderate; avoid cutting the sides too tight.",
    },
    {
      name: "Messy Fringe",
      why: "A messy fringe adds width and texture across the forehead, which distracts from a diamond face's cheekbones. The relaxed finish makes the shape look less angular.",
      advice:
        "Keep the fringe piecey and soft, and avoid exposing too much forehead.",
    },
    {
      name: "Textured Crop",
      why: "The textured crop adds a soft fringe and keeps the sides clean, giving a diamond face more width at the forehead. It also stops the cheekbones from dominating.",
      advice:
        "Keep the fringe textured and slightly forward; avoid taking the sides too tight.",
    },
    {
      name: "Layered Medium Hair",
      why: "Layered medium hair adds soft width at the forehead and jaw, balancing the widest part of a diamond face. The layers keep the outline from looking sharp.",
      advice:
        "Keep the layers around the cheekbones light and add movement at the ends.",
    },
    {
      name: "Natural Side Part",
      why: "A natural side part adds a soft diagonal line that balances a diamond face and draws attention to the eyes. The relaxed finish keeps the cheekbones from looking too prominent.",
      advice:
        "Keep the part soft and the sides natural; avoid a tight, slick finish.",
    },
  ],
  oblong: [
    {
      name: "French Crop",
      why: "The French crop's low fringe shortens the visual length of an oblong face. A compact top and clean sides keep the shape from looking stretched.",
      advice:
        "Keep the fringe low and the top compact; avoid building height at the crown.",
    },
    {
      name: "Textured Fringe",
      why: "A textured fringe covers part of the forehead and breaks up the vertical line of an oblong face. The soft edge adds width without extra height.",
      advice:
        "Keep the fringe forward and textured, and avoid a tall front.",
    },
    {
      name: "Side Swept Fringe",
      why: "A side-swept fringe creates a diagonal line across an oblong face, making it look shorter and wider. The soft sweep keeps the look balanced.",
      advice:
        "Sweep the fringe across the forehead and keep the crown flat.",
    },
    {
      name: "Crew Cut",
      why: "A crew cut keeps the top short and the sides clean, which prevents an oblong face from looking longer. The compact shape adds structure without extra height.",
      advice:
        "Keep the top short and the front low; avoid a high, vertical lift.",
    },
    {
      name: "Classic Side Part",
      why: "A classic side part adds width through the sides and breaks up the length of an oblong face. The controlled top keeps the shape balanced.",
      advice:
        "Keep the volume at the sides rather than the crown, and avoid a tall front.",
    },
    {
      name: "Medium Length Layers",
      why: "Soft layers add width around the cheeks and jaw, which balances the length of an oblong face. The movement keeps the silhouette from looking narrow.",
      advice:
        "Keep the layers around the cheek and jaw, and avoid vertical volume at the top.",
    },
    {
      name: "Natural Wavy Hairstyle",
      why: "Natural waves add soft width through the sides and reduce the visual length of an oblong face. The relaxed texture keeps the shape from looking rigid.",
      advice:
        "Keep the waves at the sides and avoid a tall, narrow crown.",
    },
    {
      name: "Short Textured Hair",
      why: "Short textured hair keeps the top compact while the texture adds width and interest. It stops an oblong face from looking longer without requiring high styling.",
      advice:
        "Keep the top compact and the texture directed sideways; avoid extra height.",
    },
  ],
};

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function makeHairstyle(shape, entry) {
  const profile = HAIRSTYLE_PROFILES[entry.name];
  if (!profile) {
    throw new Error(`Missing hairstyle profile: ${entry.name}`);
  }

  return {
    ...profile,
    id: `hair-${shape}-${slugify(entry.name)}`,
    name: entry.name,
    type: "hairstyle",
    faceShapes: [shape],
    compatibility: "Face-Shape Match",
    faceShapeWhy: { [shape]: entry.why },
    faceShapeAdvice: { [shape]: entry.advice },
    whyItSuits: entry.why,
    cut: profile.barberInstructions.top,
    blend: profile.barberInstructions.blending,
    upkeep: `${profile.trimmingFrequency}.`,
  };
}

export const hairstyleRecommendations = Object.entries(SHAPE_HAIRSTYLES).flatMap(
  ([shape, entries]) => entries.map((entry) => makeHairstyle(shape, entry)),
);

export const hairstyleNamesByShape = Object.fromEntries(
  Object.entries(SHAPE_HAIRSTYLES).map(([shape, entries]) => [
    shape,
    entries.map((entry) => entry.name),
  ]),
);
