import { useEffect, useState, type ReactNode } from "react";
import { HolidayProvider, useHoliday } from "./src/holidays/HolidayProvider";

const ordinaryDate = new Date(NaN);
const holidayNames = {
  spring: "春节", dragon: "端午", moon: "中秋",
  spooky: "万圣节", winter: "圣诞节", fools: "愚人节",
};

// Keep date detection, artwork and greetings in the synced launcher. Only the
// showcase adds a reversible override; no festival selector or simulated date.
function HolidayOverride({ children }: { children: ReactNode }) {
  const holiday = useHoliday();
  const [mutedOn, setMutedOn] = useState("");
  const today = new Date().toDateString();
  const daily = !!holiday && mutedOn === today;
  useEffect(() => {
    const toggle = (event: MessageEvent) => {
      if (event.source !== parent || event.origin !== location.origin ||
          event.data?.type !== "sfmcl-preview-holiday-toggle" ||
          typeof event.data.daily !== "boolean" || !holiday) return;
      setMutedOn(event.data.daily ? new Date().toDateString() : "");
    };
    window.addEventListener("message", toggle);
    return () => window.removeEventListener("message", toggle);
  }, [holiday]);
  useEffect(() => {
    const publish = () => parent.postMessage({
      type: "sfmcl-preview-holiday-state",
      name: holiday ? holidayNames[holiday] : null,
      daily,
    }, location.origin);
    const ready = (event: MessageEvent) => {
      if (event.source === parent && event.origin === location.origin &&
          event.data?.type === "sfmcl-preview-holiday-query") publish();
    };
    publish();
    window.addEventListener("message", ready);
    return () => window.removeEventListener("message", ready);
  }, [holiday, daily]);
  return <HolidayProvider date={daily ? ordinaryDate : undefined}>{children}</HolidayProvider>;
}

export function PreviewHolidayProvider({ children }: { children: ReactNode }) {
  return <HolidayProvider><HolidayOverride>{children}</HolidayOverride></HolidayProvider>;
}
