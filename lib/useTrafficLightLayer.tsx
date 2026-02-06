"use client";

import Feature from "ol/Feature";
import type { Geometry } from "ol/geom";
import Point from "ol/geom/Point";
import VectorLayer from "ol/layer/Vector";
import type OlMap from "ol/Map";
import VectorSource from "ol/source/Vector";
import { Circle, Fill, Stroke, Style } from "ol/style";
import { useEffect, useRef } from "react";
import { TrafficLightState, type TrafficLightStatus } from "@/lib/msgTypes";
import type { WSContextValue } from "@/lib/wsTypes";

// Placeholder coordinates - TODO: Replace with actual coordinates
const TRAFFIC_LIGHT_COORDINATES = [
  { id: "A1", x: -0.95, y: -0.75, type: "A" }, // Near intersection based on dest points
  { id: "A2", x: -0.20, y: -1.5, type: "A" },
  { id: "B1", x: -0.20, y: -0.75, type: "B" },
  { id: "B2", x: -0.95, y: -1.5, type: "B" },
];

export function useTrafficLightLayer(
  map: OlMap | null,
  subscribeTopic: WSContextValue["subscribeTopic"],
) {
  const sourceRef = useRef<VectorSource<Feature<Geometry>> | null>(null);

  useEffect(() => {
    if (!map) return;

    const source = new VectorSource<Feature<Geometry>>({ features: [] });
    sourceRef.current = source;

    const layer = new VectorLayer({
      source: source,
      zIndex: 15,
    });
    map.addLayer(layer);

    // Initialize features
    TRAFFIC_LIGHT_COORDINATES.forEach((tl) => {
      const feature = new Feature(new Point([tl.x, tl.y]));
      feature.setId(tl.id);
      feature.set("type", tl.type);
      feature.setStyle(createLightStyle("red")); // Default to red
      source.addFeature(feature);
    });

    let unsub: (() => void) | undefined;

    try {
      unsub = subscribeTopic<TrafficLightStatus>(
        "traffic_lights_status",
        (msg) => {
          if (msg && typeof msg.current_state === "number") {
            updateLights(source, msg.current_state);
          }
        },
      );
    } catch (e) {
      console.error("[useTrafficLightLayer] subscribe error", e);
    }

    return () => {
      try {
        unsub?.();
      } catch (e) {
        console.error("[useTrafficLightLayer] unsubscribe error", e);
      }
      try {
        map.removeLayer(layer);
      } catch (e) {
        console.error("[useTrafficLightLayer] removeLayer error", e);
      }
      sourceRef.current = null;
    };
  }, [map, subscribeTopic]);

  return { source: sourceRef };
}

function updateLights(source: VectorSource<Feature<Geometry>>, state: number) {
  const features = source.getFeatures();
  features.forEach((f) => {
    const type = f.get("type");
    let color: "red" | "green" | "orange" = "red";

    switch (state) {
      case TrafficLightState.A_GREEN:
        if (type === "A") color = "green";
        break;
      case TrafficLightState.A_ORANGE:
        if (type === "A") color = "orange";
        break;
      case TrafficLightState.B_GREEN:
        if (type === "B") color = "green";
        break;
      case TrafficLightState.B_ORANGE:
        if (type === "B") color = "orange";
        break;

      default:
        color = "red";
        break;
    }
    f.setStyle(createLightStyle(color));
  });
}

function createLightStyle(color: "red" | "green" | "orange") {
  let fill = "#ff0000";
  if (color === "green") fill = "#00ff00";
  if (color === "orange") fill = "#ffa500";

  return new Style({
    image: new Circle({
      radius: 6,
      fill: new Fill({ color: fill }),
      stroke: new Stroke({ color: "white", width: 1 }),
    }),
  });
}
