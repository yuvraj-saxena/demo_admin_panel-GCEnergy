"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import "leaflet/dist/leaflet.css";

type Pin = { name: string; lat: number; lng: number; stock: number };

export default function LiveMap({ pins }: { pins: Pin[] }) {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Refresh dashboard data every 30 seconds
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 30_000);
    return () => clearInterval(t);
  }, [router]);

  // A string only changes when the data changes, unlike the array itself
  const key = JSON.stringify(pins);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    const list: Pin[] = JSON.parse(key);

    import("leaflet").then((L) => {
      if (cancelled || !el.current) return;

      // Zoom animation off: it can fire after the map has been removed
      map = L.map(el.current, { zoomAnimation: false }).setView([20.2, 85.8], 8);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      for (const p of list) {
        const text = document.createElement("span");
        text.textContent = `${p.name}: ${p.stock} in stock`;
        L.circleMarker([p.lat, p.lng], { radius: 10 })
          .bindTooltip(text, { permanent: false })
          .addTo(map);
      }

      if (list.length) {
        map.fitBounds(list.map((p) => [p.lat, p.lng] as [number, number]), {
          padding: [40, 40],
          maxZoom: 10,
          animate: false,
        });
      }
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [key]);

  return <div ref={el} style={{ height: 360, isolation: "isolate" }} />;
}