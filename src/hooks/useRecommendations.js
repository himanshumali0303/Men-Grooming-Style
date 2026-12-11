import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { entitlementAccessKey, normalizeStyle } from "../utils/catalog.js";

export default function useRecommendations(faceShape) {
  const { user, entitlements } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(faceShape));
  const [error, setError] = useState(null);
  const requestId = useRef(0);
  const accessKey = useMemo(
    () => entitlementAccessKey(entitlements),
    [entitlements],
  );

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;

    if (!faceShape) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest(
        `/catalogue/recommendations?faceShape=${encodeURIComponent(faceShape)}`,
        { auth: Boolean(user) },
      );
      if (currentRequest !== requestId.current) return;
      setData({
        ...response,
        hairstyles: (response?.hairstyles || []).map(normalizeStyle),
        beards: (response?.beards || []).map(normalizeStyle),
      });
    } catch (caught) {
      if (currentRequest !== requestId.current) return;
      setData(null);
      setError(caught);
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [faceShape, user, accessKey]);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  return {
    data,
    hairstyles: data?.hairstyles || [],
    beards: data?.beards || [],
    loading,
    error,
    reload: load,
  };
}
