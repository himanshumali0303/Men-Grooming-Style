// Calculate distance between two facial landmarks
const distance = (a, b) => {
  const dx = a.x - b.x;
  const dy = a.y - b.y;

  return Math.sqrt(dx * dx + dy * dy);
};

// Classify face shape using facial landmarks
export function classifyFaceShapeFromLandmarks(landmarks) {
  // Validate landmarks
  if (!Array.isArray(landmarks) || landmarks.length < 468) {
    return null;
  }

  // MediaPipe Face Mesh landmark indices
  const forehead = landmarks[10];
  const chin = landmarks[152];

  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];

  const leftJaw = landmarks[172];
  const rightJaw = landmarks[397];

  const leftTemple = landmarks[127];
  const rightTemple = landmarks[356];

  // Calculate facial measurements
  const faceLength = distance(forehead, chin);
  const cheekWidth = distance(leftCheek, rightCheek);
  const jawWidth = distance(leftJaw, rightJaw);
  const foreheadWidth = distance(leftTemple, rightTemple);

  // Prevent invalid calculations
  if (
    faceLength <= 0 ||
    cheekWidth <= 0 ||
    jawWidth <= 0 ||
    foreheadWidth <= 0
  ) {
    return null;
  }

  // Calculate ratios
  const lengthRatio = faceLength / cheekWidth;
  const jawToCheekRatio = jawWidth / cheekWidth;
  const foreheadToCheekRatio = foreheadWidth / cheekWidth;

  // ROUND FACE
  if (lengthRatio < 1.15 && jawToCheekRatio > 0.85) {
    return "Round";
  }

  // HEART FACE
  if (lengthRatio > 1.45 && jawToCheekRatio < 0.78) {
    return "Heart";
  }

  // OVAL FACE
  if (
    lengthRatio >= 1.2 &&
    lengthRatio <= 1.55 &&
    jawToCheekRatio >= 0.78 &&
    jawToCheekRatio <= 0.9
  ) {
    return "Oval";
  }

  // SQUARE FACE
  if (
    jawToCheekRatio > 0.9 &&
    foreheadToCheekRatio > 0.88
  ) {
    return "Square";
  }

  // OBLONG FACE
  if (lengthRatio > 1.55) {
    return "Oblong";
  }

  // Default result
  return "Oval";
}