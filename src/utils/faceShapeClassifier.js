export function classifyFaceShapeFromLandmarks(landmarks) {
  if (!Array.isArray(landmarks)) return null;

  const required = [10, 103, 123, 152, 172, 234, 332, 352, 397, 454];

  for (const i of required) {
    const point = landmarks[i];

    if (
      !point ||
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y)
    ) {
      return null;
    }
  }

  const p = (i) => landmarks[i];

  // Landmark-based facial measurements
  const faceWidth = Math.abs(p(234).x - p(454).x);
  const foreheadWidth = Math.abs(p(103).x - p(332).x);
  const jawWidth = Math.abs(p(172).x - p(397).x);
  const cheekWidth = Math.abs(p(123).x - p(352).x);
  const faceHeight = Math.hypot(
  p(10).x - p(152).x,
  p(10).y - p(152).y
);

  if (
    faceWidth < 0.001 ||
    faceHeight < 0.001 ||
    foreheadWidth < 0.001 ||
    jawWidth < 0.001 ||
    cheekWidth < 0.001
  ) {
    return null;
  }

  const lengthRatio = faceHeight / faceWidth;
  const foreheadRatio = foreheadWidth / faceWidth;
  const jawRatio = jawWidth / faceWidth;
  const cheekRatio = cheekWidth / faceWidth;

  // Log measurements while testing in the browser console.
  console.log('Face measurements:', {
    lengthRatio: Number(lengthRatio.toFixed(2)),
    foreheadRatio: Number(foreheadRatio.toFixed(2)),
    jawRatio: Number(jawRatio.toFixed(2)),
    cheekRatio: Number(cheekRatio.toFixed(2)),
  });

  // Longer face proportions
  if (lengthRatio > 1.55) {
    return 'oblong';
  }

  // Cheekbones wider than both forehead and jaw
  // if (
  //   cheekRatio > foreheadRatio + 0.04 &&
  //   cheekRatio > jawRatio + 0.06
  // ) {
  //   return 'diamond';
  // }

  // Forehead wider than the jaw
  if (foreheadRatio - jawRatio > 0.12) {
    return 'heart';
  }

  // Broad jaw and forehead with similar proportions
  if (
    jawRatio > 0.75 &&
    foreheadRatio > 0.70 &&
    Math.abs(foreheadRatio - jawRatio) < 0.12
  ) {
    return 'square';
  }

  // Shorter face with relatively broad cheeks
  if (
    lengthRatio < 1.20 &&
    cheekRatio > 0.70 &&
    jawRatio > 0.65
  ) {
    return 'round';
  }

  // Balanced, moderately long proportions
  if (lengthRatio >= 1.20 && lengthRatio <= 1.55) {
    return 'oval';
  }

  return null;
}