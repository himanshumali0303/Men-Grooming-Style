import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import {
  entitlementAccessKey,
  normalizeStyle,
  normalizeStyleType,
} from "../utils/catalog.js";

export default function useCatalogueList(type) {
  const { user, entitlements } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestId = useRef(0);
  const styleType = normalizeStyleType(type);
  const endpoint = styleType === "beard" ? "beards" : "hairstyles";
  const accessKey = useMemo(
    () => entitlementAccessKey(entitlements),
    [entitlements],
  );

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(null);

    try {
      const data = await apiRequest(
        `/catalogue/${endpoint}?pageSize=100`,
        { auth: Boolean(user) },
      );
      if (currentRequest !== requestId.current) return;
      setItems((Array.isArray(data?.results) ? data.results : []).map(normalizeStyle));
    } catch (caught) {
      if (currentRequest !== requestId.current) return;
      setError(caught);
      setItems([]);
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [endpoint, user, accessKey]);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  return { items, loading, error, reload: load };
}
