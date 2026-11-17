import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "../lib/api.js";
import { normalizeFaceShapes } from "../utils/catalog.js";

let cachedShapes = null;
let pendingRequest = null;

export function clearFaceShapesCache() {
  cachedShapes = null;
  pendingRequest = null;
}

function fetchFaceShapes(force = false) {
  if (!force && cachedShapes) return Promise.resolve(cachedShapes);
  if (!force && pendingRequest) return pendingRequest;

  const request = apiRequest("/catalogue/face-shapes")
    .then((data) => {
      const shapes = normalizeFaceShapes(data?.results);
      if (shapes.length === 0) {
        throw new Error("No face shapes are available right now.");
      }
      cachedShapes = shapes;
      return shapes;
    })
    .finally(() => {
      if (pendingRequest === request) pendingRequest = null;
    });

  pendingRequest = request;
  return request;
}

export default function useFaceShapes() {
  const [faceShapes, setFaceShapes] = useState(cachedShapes || []);
  const [loading, setLoading] = useState(!cachedShapes);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const load = useCallback(async (force = false) => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(null);

    try {
      const shapes = await fetchFaceShapes(force);
      if (currentRequest !== requestId.current) return;
      setFaceShapes(shapes);
    } catch (caught) {
      if (currentRequest !== requestId.current) return;
      setError(caught);
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, []);

  const reload = useCallback(() => load(true), [load]);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  return { faceShapes, loading, error, reload };
}
