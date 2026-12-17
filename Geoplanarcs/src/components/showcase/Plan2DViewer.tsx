"use client";

import { useState, useRef } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Ruler,
  Tag,
  Armchair,
  Grid3X3,
  Image as ImageIcon,
  FileSpreadsheet,
  Compass,
  Download,
  FileText,
} from "lucide-react";
import type { ArchitecturalProject, PlanPlate, RoomSpec } from "@/data/projects";

export interface DownloadablePlanPlate extends PlanPlate {
  fileName?: string;
  mimeType?: string;
}

interface Plan2DViewerProps {
  project: ArchitecturalProject;
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string | null) => void;
  customPlates?: DownloadablePlanPlate[];
  initialMode?: "cad" | "plates";
}

const roomFillPalette: Record<RoomSpec["zoneType"], string> = {
  living: "#eef6f0",
  bedroom: "#f4f1ea",
  kitchen: "#f7efe4",
  courtyard: "#e3f0e0",
  pool: "#d8eff7",
  terrace: "#ecebe4",
  study: "#edf2f7",
  utility: "#eaecef",
  gallery: "#eef3ef",
};

function buildDownloadHref(src: string): string {
  if (src.startsWith("/api/files/")) {
    return src.includes("?") ? `${src}&download=1` : `${src}?download=1`;
  }
  return src;
}

export default function Plan2DViewer({
  project,
  selectedRoomId,
  onSelectRoom,
  customPlates,
  initialMode = "cad",
}: Plan2DViewerProps) {
  const plates: DownloadablePlanPlate[] =
    customPlates && customPlates.length > 0 ? customPlates : project.planPlates;

  const [subMode, setSubMode] = useState<"cad" | "plates">(initialMode);
  const [activePlateIndex, setActivePlateIndex] = useState(0);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showFurniture, setShowFurniture] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const safePlateIndex = Math.min(
    activePlateIndex,
    Math.max(0, plates.length - 1)
  );
  const activePlate = plates[safePlateIndex];

  const pad = 2.6;
  const vbW = project.cadWidth + pad * 2;
  const vbH = project.cadDepth + pad * 2;

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-room-interactive='true']")) {
      return;
    }
    setIsDragging(true);
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    setPan({
      x: draggingRef.current.origX + dx,
      y: draggingRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
    setIsDragging(false);
  };

  const handleDownloadCadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const rawSvg = serializer.serializeToString(svgRef.current);
    const blob = new Blob([rawSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.code.toLowerCase()}-2d-blueprint.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCadPng = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = 120;
      canvas.width = Math.round(vbW * scale);
      canvas.height = Math.round(vbH * scale);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `${project.code.toLowerCase()}-2d-blueprint.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      URL.revokeObjectURL(svgUrl);
    };
    img.src = svgUrl;
  };

  const isPdfPlate =
    activePlate?.mimeType === "application/pdf" ||
    activePlate?.src.toLowerCase().endsWith(".pdf");

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-[#dfe4dc] overflow-hidden shadow-xs">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-[#e5e9e3] bg-[#f8f9f6] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-[#eaede7] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setSubMode("cad")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subMode === "cad"
                ? "bg-white text-[#111814] shadow-xs"
                : "text-[#4b5750] hover:text-[#111814]"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#1f7a44]" />
            2D CAD Blueprint
          </button>
          <button
            type="button"
            onClick={() => setSubMode("plates")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subMode === "plates"
                ? "bg-white text-[#111814] shadow-xs"
                : "text-[#4b5750] hover:text-[#111814]"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#1f7a44]" />
            Plan Plates ({plates.length})
          </button>
        </div>

        {subMode === "cad" ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowDimensions((v) => !v)}
              title="Toggle CAD Dimensions"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showDimensions
                  ? "bg-[#e7f3eb] border-[#1f7a44]/30 text-[#175e34]"
                  : "bg-white border-[#dfe4dc] text-[#4b5750]"
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dims</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              title="Toggle Room Labels"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showLabels
                  ? "bg-[#e7f3eb] border-[#1f7a44]/30 text-[#175e34]"
                  : "bg-white border-[#dfe4dc] text-[#4b5750]"
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Labels</span>
            </button>
            <button
              type="button"
              onClick={() => setShowFurniture((v) => !v)}
              title="Toggle Furniture Symbols"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showFurniture
                  ? "bg-[#e7f3eb] border-[#1f7a44]/30 text-[#175e34]"
                  : "bg-white border-[#dfe4dc] text-[#4b5750]"
              }`}
            >
              <Armchair className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              title="Toggle Architectural Grid"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showGrid
                  ? "bg-[#e7f3eb] border-[#1f7a44]/30 text-[#175e34]"
                  : "bg-white border-[#dfe4dc] text-[#4b5750]"
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
            </button>

            <div className="h-4 w-px bg-[#dfe4dc] mx-0.5" />

            <button
              type="button"
              onClick={handleDownloadCadSvg}
              title="Download 2D CAD Blueprint as SVG"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#111814] text-white hover:bg-[#1f7a44] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              SVG
            </button>
            <button
              type="button"
              onClick={handleDownloadCadPng}
              title="Download 2D CAD Blueprint as PNG"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1f7a44] text-white hover:bg-[#175e34] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG
            </button>
          </div>
        ) : (
          activePlate && (
            <a
              href={buildDownloadHref(activePlate.src)}
              download={activePlate.fileName || `${project.code}-plan`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1f7a44] text-white hover:bg-[#175e34] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download Active Plan
            </a>
          )
        )}
      </div>

      {/* Canvas Area */}
      {subMode === "cad" ? (
        <div
          className="relative flex-1 min-h-[420px] bg-[#fcfcfa] overflow-hidden select-none cursor-grab active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Zoom Controls */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1 bg-white/95 backdrop-blur-sm border border-[#dfe4dc] rounded-xl p-1 shadow-xs">
            <button
              type="button"
              aria-label="Zoom in 2D plan"
              onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(2)))}
              className="p-1.5 rounded-lg hover:bg-[#e7f3eb] text-[#111814] cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Zoom out 2D plan"
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.2).toFixed(2)))}
              className="p-1.5 rounded-lg hover:bg-[#e7f3eb] text-[#111814] cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Reset 2D plan view"
              onClick={resetView}
              className="p-1.5 rounded-lg hover:bg-[#e7f3eb] text-[#111814] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Scale & Coordinate HUD */}
          <div className="absolute bottom-3 left-3 z-20 flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-sm border border-[#dfe4dc] text-[11px] font-mono-cad text-[#4b5750]">
            <span className="font-semibold text-[#1f7a44]">{project.code}</span>
            <span>SCALE {project.specs.scale}</span>
            <span>ZOOM {Math.round(zoom * 100)}%</span>
          </div>

          <div
            className="w-full h-full flex items-center justify-center p-3"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: isDragging ? "none" : "transform 160ms ease-out",
            }}
          >
            <svg
              ref={svgRef}
              xmlns="http://www.w3.org/2000/svg"
              viewBox={`${-pad} ${-pad} ${vbW} ${vbH}`}
              className="w-full h-full max-h-[500px]"
              role="img"
              aria-label={`2D architectural floor plan for ${project.title}`}
            >
              <defs>
                <pattern
                  id="cad-minor-grid"
                  width="1"
                  height="1"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 1 0 L 0 0 0 1"
                    fill="none"
                    stroke="#1f7a44"
                    strokeOpacity="0.1"
                    strokeWidth="0.03"
                  />
                </pattern>
                <pattern
                  id="cad-water-hatch"
                  width="0.6"
                  height="0.6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(35)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="0.6"
                    stroke="#0284c7"
                    strokeOpacity="0.22"
                    strokeWidth="0.06"
                  />
                </pattern>
              </defs>

              {showGrid && (
                <rect
                  x={-pad}
                  y={-pad}
                  width={vbW}
                  height={vbH}
                  fill="url(#cad-minor-grid)"
                />
              )}

              <rect
                x={0}
                y={0}
                width={project.cadWidth}
                height={project.cadDepth}
                fill="#ffffff"
                stroke="#94a398"
                strokeWidth="0.06"
                strokeDasharray="0.3 0.2"
              />

              {project.rooms.map((room) => {
                const isSelected = selectedRoomId === room.id;
                const baseFill = roomFillPalette[room.zoneType];
                return (
                  <g
                    key={room.id}
                    data-room-interactive="true"
                    className="cursor-pointer"
                    onClick={() =>
                      onSelectRoom(isSelected ? null : room.id)
                    }
                  >
                    <rect
                      x={room.x}
                      y={room.z}
                      width={room.w}
                      height={room.d}
                      fill={isSelected ? "#c7ebd3" : baseFill}
                      stroke={isSelected ? "#1f7a44" : "#cbd5ce"}
                      strokeWidth={isSelected ? 0.14 : 0.04}
                    />
                    {room.zoneType === "pool" && (
                      <rect
                        x={room.x}
                        y={room.z}
                        width={room.w}
                        height={room.d}
                        fill="url(#cad-water-hatch)"
                      />
                    )}
                  </g>
                );
              })}

              {showFurniture &&
                project.rooms.flatMap((room) =>
                  (room.furniture ?? []).map((item, idx) => (
                    <g
                      key={`${room.id}-f-${idx}`}
                      pointerEvents="none"
                      opacity={0.75}
                    >
                      <rect
                        x={item.x - item.w / 2}
                        y={item.z - item.d / 2}
                        width={item.w}
                        height={item.d}
                        rx={0.08}
                        fill="#ffffff"
                        stroke="#526057"
                        strokeWidth={0.05}
                      />
                      {item.type === "bed" && (
                        <>
                          <rect
                            x={item.x - item.w / 2 + 0.15}
                            y={item.z - item.d / 2 + 0.12}
                            width={item.w / 2 - 0.22}
                            height={0.35}
                            rx={0.05}
                            fill="#e2e8e4"
                            stroke="#526057"
                            strokeWidth={0.03}
                          />
                          <rect
                            x={item.x + 0.07}
                            y={item.z - item.d / 2 + 0.12}
                            width={item.w / 2 - 0.22}
                            height={0.35}
                            rx={0.05}
                            fill="#e2e8e4"
                            stroke="#526057"
                            strokeWidth={0.03}
                          />
                        </>
                      )}
                      {item.type === "sofa" && (
                        <line
                          x1={item.x - item.w / 2 + 0.1}
                          y1={item.z - item.d / 2 + 0.22}
                          x2={item.x + item.w / 2 - 0.1}
                          y2={item.z - item.d / 2 + 0.22}
                          stroke="#526057"
                          strokeWidth={0.04}
                        />
                      )}
                    </g>
                  ))
                )}

              {project.trees.map((tree, idx) => (
                <g key={`tree-${idx}`} pointerEvents="none">
                  <circle
                    cx={tree.x}
                    cy={tree.z}
                    r={0.65 * (tree.scale ?? 1)}
                    fill="#2db32d"
                    fillOpacity={0.16}
                    stroke="#1f7a44"
                    strokeWidth={0.05}
                    strokeDasharray="0.16 0.1"
                  />
                  <circle
                    cx={tree.x}
                    cy={tree.z}
                    r={0.12}
                    fill="#1f7a44"
                  />
                </g>
              ))}

              {project.walls.map((wall, idx) => {
                const thickness = wall.thickness ?? 0.2;
                const hasGlass = (wall.windowRatio ?? 0) > 0;
                return (
                  <g key={`wall-${idx}`} pointerEvents="none">
                    <line
                      x1={wall.x1}
                      y1={wall.z1}
                      x2={wall.x2}
                      y2={wall.z2}
                      stroke="#111814"
                      strokeWidth={thickness}
                      strokeLinecap="square"
                    />
                    {hasGlass && (
                      <line
                        x1={wall.x1 + (wall.x2 - wall.x1) * 0.22}
                        y1={wall.z1 + (wall.z2 - wall.z1) * 0.22}
                        x2={wall.x1 + (wall.x2 - wall.x1) * 0.78}
                        y2={wall.z1 + (wall.z2 - wall.z1) * 0.78}
                        stroke="#7dd3fc"
                        strokeWidth={thickness * 0.45}
                      />
                    )}
                  </g>
                );
              })}

              {showLabels &&
                project.rooms.map((room) => {
                  const isSelected = selectedRoomId === room.id;
                  return (
                    <g
                      key={`lbl-${room.id}`}
                      data-room-interactive="true"
                      className="cursor-pointer"
                      onClick={() =>
                        onSelectRoom(isSelected ? null : room.id)
                      }
                    >
                      <text
                        x={room.x + room.w / 2}
                        y={room.z + room.d / 2 - 0.12}
                        textAnchor="middle"
                        fontSize={0.42}
                        fontWeight="700"
                        fill={isSelected ? "#14532d" : "#111814"}
                      >
                        {room.name}
                      </text>
                      <text
                        x={room.x + room.w / 2}
                        y={room.z + room.d / 2 + 0.42}
                        textAnchor="middle"
                        fontSize={0.34}
                        fill="#4b5750"
                        fontFamily="monospace"
                      >
                        {room.areaSqm} m²
                      </text>
                    </g>
                  );
                })}

              {showDimensions && (
                <g pointerEvents="none" fill="#1f7a44" stroke="#1f7a44">
                  <line
                    x1={0}
                    y1={-1.0}
                    x2={project.cadWidth}
                    y2={-1.0}
                    strokeWidth={0.04}
                  />
                  <line x1={0} y1={-1.25} x2={0} y2={-0.75} strokeWidth={0.05} />
                  <line
                    x1={project.cadWidth}
                    y1={-1.25}
                    x2={project.cadWidth}
                    y2={-0.75}
                    strokeWidth={0.05}
                  />
                  <text
                    x={project.cadWidth / 2}
                    y={-1.3}
                    textAnchor="middle"
                    fontSize={0.46}
                    stroke="none"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    {project.cadWidth.toFixed(1)} m
                  </text>

                  <line
                    x1={-1.0}
                    y1={0}
                    x2={-1.0}
                    y2={project.cadDepth}
                    strokeWidth={0.04}
                  />
                  <line x1={-1.25} y1={0} x2={-0.75} y2={0} strokeWidth={0.05} />
                  <line
                    x1={-1.25}
                    y1={project.cadDepth}
                    x2={-0.75}
                    y2={project.cadDepth}
                    strokeWidth={0.05}
                  />
                  <text
                    x={-1.4}
                    y={project.cadDepth / 2}
                    textAnchor="middle"
                    fontSize={0.46}
                    stroke="none"
                    fontFamily="monospace"
                    fontWeight="600"
                    transform={`rotate(-90, -1.4, ${project.cadDepth / 2})`}
                  >
                    {project.cadDepth.toFixed(1)} m
                  </text>
                </g>
              )}

              <g
                transform={`translate(${project.cadWidth + 1.35}, 1.2) rotate(${project.northAngleDeg})`}
                pointerEvents="none"
              >
                <circle
                  cx={0}
                  cy={0}
                  r={0.8}
                  fill="#ffffff"
                  stroke="#1f7a44"
                  strokeWidth={0.05}
                />
                <polygon points="0,-0.6 0.25,0.25 0,0.08 -0.25,0.25" fill="#1f7a44" />
                <text
                  x={0}
                  y={0.62}
                  textAnchor="middle"
                  fontSize={0.34}
                  fontWeight="700"
                  fill="#111814"
                >
                  N
                </text>
              </g>
            </svg>
          </div>
        </div>
      ) : (
        /* Architectural Reference Plan Plates Gallery */
        <div className="flex-1 flex flex-col bg-[#141a16] text-white min-h-[420px]">
          <div className="flex-1 relative flex items-center justify-center p-4 overflow-hidden">
            {activePlate ? (
              isPdfPlate ? (
                <div className="w-full h-[380px] flex flex-col items-center justify-center gap-4 bg-[#1c251f] rounded-xl border border-white/10 p-6">
                  <FileText className="w-12 h-12 text-[#6ee77a]" />
                  <div className="text-center">
                    <p className="font-display font-semibold text-base">
                      {activePlate.title}
                    </p>
                    <p className="text-xs text-white/60 mt-1">
                      PDF Architectural Drawing Sheet
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <a
                      href={activePlate.src}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold"
                    >
                      Open PDF Preview
                    </a>
                    <a
                      href={buildDownloadHref(activePlate.src)}
                      download={activePlate.fileName || "plan.pdf"}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2db32d] text-[#08120a] text-xs font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PDF
                    </a>
                  </div>
                </div>
              ) : (
                <img
                  src={activePlate.src}
                  alt={activePlate.title}
                  className="max-h-[380px] w-auto object-contain rounded-xl shadow-lg"
                />
              )
            ) : (
              <p className="text-sm text-white/60">No 2D plan plates uploaded yet.</p>
            )}
            {activePlate && (
              <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-black/70 backdrop-blur-sm border border-white/10 text-[11px] font-mono-cad text-[#6ee77a] flex items-center gap-2">
                <Compass className="w-3.5 h-3.5" />
                <span>{activePlate.type}</span>
              </div>
            )}
          </div>

          {activePlate && (
            <div className="px-4 py-3 bg-black/40 border-t border-white/10 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-display font-semibold text-sm text-white">
                    {activePlate.title}
                  </h4>
                  <p className="text-xs text-white/65 mt-0.5">
                    {activePlate.caption}
                  </p>
                </div>
                <a
                  href={buildDownloadHref(activePlate.src)}
                  download={activePlate.fileName || `${project.code}-plate-${safePlateIndex + 1}`}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#2db32d] hover:text-[#08120a] text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save
                </a>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {plates.map((plate, index) => {
                  const thumbIsPdf =
                    plate.mimeType === "application/pdf" ||
                    plate.src.toLowerCase().endsWith(".pdf");
                  return (
                    <button
                      key={plate.src + index}
                      type="button"
                      onClick={() => setActivePlateIndex(index)}
                      className={`shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        index === safePlateIndex
                          ? "border-[#2db32d] scale-[1.03]"
                          : "border-white/15 opacity-70 hover:opacity-100"
                      }`}
                    >
                      {thumbIsPdf ? (
                        <div className="w-16 h-12 bg-white/10 flex flex-col items-center justify-center text-[10px] font-mono-cad text-[#6ee77a]">
                          <FileText className="w-4 h-4" />
                          PDF
                        </div>
                      ) : (
                        <img
                          src={plate.src}
                          alt={plate.title}
                          className="w-16 h-12 object-cover bg-white/5"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
