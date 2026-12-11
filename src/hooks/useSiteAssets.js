import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api.js";

let cache = null;
let inflight = null;

function loadSiteAssets() {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = apiRequest("/catalogue/site-assets")
      .then((data) => {
        cache = data?.assets || {};
        return cache;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export default function useSiteAssets() {
  const [assets, setAssets] = useState(cache || {});
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    loadSiteAssets()
      .then((data) => {
        if (active) setAssets(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError);
      });
    return () => {
      active = false;
    };
  }, []);

  return { assets, error };
}
