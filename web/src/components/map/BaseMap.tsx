import { setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import type { ReactNode } from "react";
import { Map, NavigationControl } from "react-map-gl/maplibre";
import { useColorScheme } from "@/hooks/useColorScheme";
import { cn } from "@/lib/utils";
import { INITIAL_VIEW, MAP_STYLES } from "./map-config";

// MapLibre 6 é só ESM: o bundler precisa fornecer a URL do worker, senão o mapa fica sem tiles.
// Configuração para Vite conforme https://maplibre.org/maplibre-gl-js/docs/#esm
setWorkerUrl(workerUrl);

interface BaseMapProps {
  className?: string;
  /** Rótulo acessível do mapa (o canvas não tem texto). */
  label: string;
  children?: ReactNode;
}

/**
 * Mapa base do app: estilo que acompanha o tema, controles de zoom e atribuição.
 * Não sabe nada de rotas; camadas, marcadores e câmera entram como `children`.
 */
export function BaseMap({ className, label, children }: BaseMapProps) {
  const scheme = useColorScheme();

  return (
    <div
      role="region"
      aria-label={label}
      className={cn(
        "relative overflow-hidden rounded-3xl border bg-muted",
        className,
      )}
    >
      <Map
        initialViewState={INITIAL_VIEW}
        mapStyle={MAP_STYLES[scheme]}
        style={{ position: "absolute", inset: 0 }}
        attributionControl={{ compact: true }}
      >
        <NavigationControl position="top-right" showCompass={false} />
        {children}
      </Map>
    </div>
  );
}
