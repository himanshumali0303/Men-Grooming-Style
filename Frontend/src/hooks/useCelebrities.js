import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api.js";
import { mergeFaceShapeCards } from "../utils/catalog.js";

export default function useCelebrities() {
  const [shapes, setShapes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest("/catalogue/celebrities")
      .then((data) => {
        if (!active) return;
        setShapes(
          mergeFaceShapeCards(Array.isArray(data?.shapes) ? data.shapes : []),
        );
        setError(null);
      })
      .catch((requestError) => {
        if (active) setError(requestError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { shapes, loading, error };
}
