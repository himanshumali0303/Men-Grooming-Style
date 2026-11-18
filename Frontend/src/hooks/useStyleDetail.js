import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import {
  entitlementAccessKey,
  normalizeStyle,
  normalizeStyleType,
} from "../utils/catalog.js";

export default function useStyleDetail(type, slug, faceShape) {
  const { user, entitlements } = useAuth();
  const styleType = type ? normalizeStyleType(type) : null;
  const [resolvedShape, setResolvedShape] = useState(faceShape || "");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(type && slug));
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);
  const requestId = useRef(0);
  const accessKey = useMemo(
    () => entitlementAccessKey(entitlements),
    [entitlements],
  );

  useEffect(() => {
    setResolvedShape(faceShape || "");
  }, [type, slug, faceShape]);

  useEffect(() => {
    const currentRequest = ++requestId.current;

    if (!styleType || !slug) {
      setData(null);
      setError(null);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError(null);
    const endpoint = styleType === "beard" ? "beards" : "hairstyles";
    const query = resolvedShape
      ? `?faceShape=${encodeURIComponent(resolvedShape)}`
      : "";

    apiRequest(`/catalogue/${endpoint}/${slug}${query}`, {
      auth: Boolean(user),
    })
      .then((response) => {
        if (currentRequest !== requestId.current) return;
        setData(normalizeStyle(response));
        setLoading(false);
      })
      .catch((caught) => {
        if (currentRequest !== requestId.current) return;
        setData(null);
        setError(caught);
        setLoading(false);
      });

    return () => {
      requestId.current += 1;
    };
  }, [
    styleType,
    slug,
    resolvedShape,
    user,
    accessKey,
    reloadToken,
  ]);

  const reload = useCallback(() => setReloadToken((value) => value + 1), []);

  return { data, loading, error, reload, resolvedShape };
}
