import { useEffect, useState } from "react";
import api from "../api/axios";

export const CATEGORY_ORDER = ["lashes", "brows", "other"];

/** Active services from the API, plus loading/error state. */
export default function useServices() {
  const [state, setState] = useState({ services: [], loading: true, error: false });

  useEffect(() => {
    let active = true;
    api
      .get("/services")
      .then((response) => active && setState({ services: response.data, loading: false, error: false }))
      .catch(() => active && setState({ services: [], loading: false, error: true }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}

export function groupByCategory(services) {
  return CATEGORY_ORDER.map((category) => ({
    category,
    items: services.filter((service) => (service.category || "other") === category),
  })).filter((group) => group.items.length > 0);
}
