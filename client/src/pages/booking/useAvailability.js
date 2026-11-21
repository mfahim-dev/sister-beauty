import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import { slotDayKey } from "./bookingUtils";

/**
 * All free future slots, grouped by studio day. One request covers the day
 * strip's "n free" counts and the time grid; the server already hides slots
 * that have started.
 */
export default function useAvailability() {
  const [state, setState] = useState({ byDay: new Map(), loading: true, error: false });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setState((previous) => ({ ...previous, loading: true, error: false }));
    api
      .get("/slots")
      .then((response) => {
        if (!active) return;
        const byDay = new Map();
        for (const slot of response.data) {
          const key = slotDayKey(slot);
          if (!byDay.has(key)) byDay.set(key, []);
          byDay.get(key).push(slot);
        }
        for (const list of byDay.values()) list.sort((a, b) => a.startTime.localeCompare(b.startTime));
        setState({ byDay, loading: false, error: false });
      })
      .catch(() => active && setState({ byDay: new Map(), loading: false, error: true }));
    return () => {
      active = false;
    };
  }, [version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { ...state, reload };
}
