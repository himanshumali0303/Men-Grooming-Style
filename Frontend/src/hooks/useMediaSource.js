import { useEffect, useState } from "react";
import { fetchMediaBlob, isProtectedMediaUrl } from "../lib/api.js";

export default function useMediaSource(src) {
  const [resolved, setResolved] = useState(
    src && !isProtectedMediaUrl(src) ? src : "",
  );

  useEffect(() => {
    if (!src) {
      setResolved("");
      return undefined;
    }
    if (!isProtectedMediaUrl(src)) {
      setResolved(src);
      return undefined;
    }

    let active = true;
    let objectUrl = "";
    setResolved("");
    fetchMediaBlob(src)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setResolved(objectUrl);
      })
      .catch(() => {
        if (active) setResolved("");
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  return resolved;
}
