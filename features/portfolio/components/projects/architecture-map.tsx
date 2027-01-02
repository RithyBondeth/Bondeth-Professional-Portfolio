"use client";

import { useMapCamera } from "./use-map-camera";
import { useState, useEffect, useRef } from "react";
import {
  Maximize,
  Minimize,
  Minus,
  Plus,
  Scan,
  ArrowLeft,
  ArrowRight,
  Network,
  Play,
  Pause,
  Monitor,
  Smartphone,
  Server,
  KeyRound,
  Users,
  BriefcaseBusiness,
  MessagesSquare,
  FileText,
  Bell,
  Database,
  VectorSquare,
  Bot,
  SquarePen,
  ShieldCheck,
  Table2,
  ChartColumn,
  Music,
  AudioLines,
  Globe,
  Radio,
  PanelsTopLeft,
  Activity,
  Compass,
  ScanSearch,
  Braces,
  Box,
  Cpu,
  type LucideIcon,
} from "lucide-react";
import type { Architecture } from "./architecture";
import "./architecture-map.css";

const symbols: Record<string, LucideIcon[][]> = {
  "apsara-talent": [
    [Monitor, Smartphone],
    [Server],
    [KeyRound, Users, BriefcaseBusiness, MessagesSquare, FileText, Bell],
    [Database, VectorSquare],
  ],
  askdb: [
    [Bot, SquarePen],
    [ShieldCheck],
    [Database, Database],
    [Table2, ChartColumn],
  ],
  "bondex-notch": [
    [Music, AudioLines, Globe],
    [Radio],
    [PanelsTopLeft],
    [Activity],
  ],
  "the-ghost-debt": [[Compass, ScanSearch], [Braces], [Box], [Cpu]],
};

// Each row has a 52px pitch. Route every port through a shared midpoint.
function Connections({ from, to }: { from: number; to: number }) {
  const paths = (count: number, incoming: boolean) =>
    Array.from({ length: count }, (_, i) => {
      const y = (i - (count - 1) / 2) * 52;
      const d = incoming
        ? `M50 0 C78 0 68 ${y} 100 ${y}`
        : `M0 ${y} C32 ${y} 22 0 50 0`;
      return (
        <g key={i}>
          <path d={d} />
          <path className="signal" d={d} />
        </g>
      );
    });
  return (
    <svg
      aria-hidden
      className="map-wires"
      viewBox="0 -150 100 300"
      preserveAspectRatio="none"
    >
      {paths(from, false)}
      {paths(to, true)}
      <ellipse className="map-direction" cx="50" cy="0" rx="15" ry="8" />
      <path className="map-direction" d="M47 -3 L53 0 L47 3" />
    </svg>
  );
}

export function ArchitectureMap({
  slug,
  layers,
  km,
}: {
  slug: string;
  layers: Architecture["layers"];
  km: boolean;
}) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (active === layers.length - 1) setPlaying(false);
      else setActive(active + 1);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [playing, active, layers.length]);
  function select(index: number) {
    setPlaying(false);
    setActive((index + layers.length) % layers.length);
  }
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fallback, setFallback] = useState(false);
  const expanded = fullscreen || fallback;
  const { viewport, board, view, handlers, move, reset } =
    useMapCamera(expanded);
  const title = km ? "ស្ថាបត្យកម្មប្រព័ន្ធ" : "System architecture";
  const zoomIn = km ? "ពង្រីក" : "Zoom in";
  const zoomOut = km ? "បង្រួម" : "Zoom out";
  const fit = km ? "បង្ហាញគំនូសតាងទាំងមូល" : "Fit diagram";
  const expand = expanded
    ? km
      ? "ចាកចេញពីអេក្រង់ពេញ"
      : "Exit fullscreen"
    : km
      ? "ពេញអេក្រង់"
      : "Fullscreen";
  useEffect(() => {
    const el = root.current;
    function update() {
      setFullscreen(document.fullscreenElement === el);
    }
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  useEffect(() => {
    if (fallback) dialog.current?.showModal();
  }, [fallback]);
  async function toggleFullscreen() {
    if (fallback) {
      dialog.current?.close();
      return;
    }
    if (document.fullscreenElement === root.current) {
      await document.exitFullscreen();
      return;
    }
    try {
      await root.current?.requestFullscreen();
    } catch {
      setFallback(true);
    }
  }
  const content = (
    <div
      className="architecture-map"
      data-expanded={expanded}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        switch (e.key) {
          case "+":
          case "=":
            move(1.25);
            break;
          case "-":
            move(0.8);
            break;
          case "0":
            reset();
            break;
          case "ArrowRight":
            move(1, undefined, -50);
            break;
          case "ArrowLeft":
            move(1, undefined, 50);
            break;
          case "ArrowUp":
            move(1, undefined, 0, 50);
            break;
          case "ArrowDown":
            move(1, undefined, 0, -50);
            break;
          case "Escape":
            if (!expanded) return;
            void toggleFullscreen();
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <div className="map-header">
        <h2>
          <Network size={21} aria-hidden />
          {title}
        </h2>
        <button
          type="button"
          className="map-play"
          onClick={() => {
            if (!playing && active === layers.length - 1) setActive(0);
            setPlaying(!playing);
          }}
        >
          {playing ? (
            <Pause size={14} fill="currentColor" aria-hidden />
          ) : (
            <Play size={14} fill="currentColor" aria-hidden />
          )}
          {playing ? (km ? "ផ្អាក" : "Pause") : km ? "ចាក់បង្ហាញ" : "Play flow"}
        </button>
        <div className="map-tools">
          <button
            type="button"
            title={zoomOut}
            aria-label={zoomOut}
            disabled={view.scale <= 0.5}
            onClick={() => move(0.8)}
          >
            <Minus size={17} />
          </button>
          <output>{Math.round(view.scale * 100)}%</output>
          <button
            type="button"
            title={zoomIn}
            aria-label={zoomIn}
            disabled={view.scale >= 4}
            onClick={() => move(1.25)}
          >
            <Plus size={17} />
          </button>
          <button type="button" title={fit} aria-label={fit} onClick={reset}>
            <Scan size={17} />
          </button>
          <button
            ref={toggle}
            type="button"
            title={expand}
            aria-label={expand}
            onClick={toggleFullscreen}
          >
            {expanded ? <Minimize size={17} /> : <Maximize size={17} />}
          </button>
        </div>
      </div>
      <div
        className="map-viewport"
        ref={viewport}
        {...handlers}
        style={{
          touchAction: expanded || view.scale > 1 ? "none" : "pan-y",
          backgroundPosition: `calc(50% + ${view.x}px) calc(50% + ${view.y}px), center`,
        }}
      >
        <ol
          ref={board}
          style={{
            transform: `translate(${view.x}px,${view.y}px) scale(${view.scale})`,
          }}
          className="map-board"
          data-playing={playing}
        >
          {layers.map(([label, nodes, description], index) => {
            const selected = active === index;
            return (
              <li
                key={label}
                data-layer={index}
                data-active={selected}
                data-connected={index === active || index === active - 1}
              >
                {index < layers.length - 1 && (
                  <Connections
                    from={nodes.length}
                    to={layers[index + 1][1].length}
                  />
                )}
                <button
                  type="button"
                  className="map-layer"
                  aria-pressed={selected}
                  onClick={() => select(index)}
                >
                  <span className="map-label">
                    <span>0{index + 1}</span>
                    {label}
                  </span>
                  <span className="map-stack">
                    {nodes.map((node, i) => {
                      const Icon = symbols[slug]?.[index]?.[i] ?? Server;
                      return (
                        <span key={node} className="map-node">
                          <Icon aria-hidden size={17} />
                          {node}
                        </span>
                      );
                    })}
                  </span>
                </button>
                <p className="map-mobile-description">{description}</p>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="map-inspector" data-layer={active}>
        <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
          <strong>
            <span>
              0{active + 1} / 0{layers.length}
            </span>
            {layers[active][0]}
          </strong>
          <p>{layers[active][2]}</p>
        </div>
        <div className="map-controls">
          <button
            type="button"
            aria-label={km ? "ស្រទាប់មុន" : "Previous layer"}
            onClick={() => select(active - 1)}
          >
            <ArrowLeft size={17} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={km ? "ស្រទាប់បន្ទាប់" : "Next layer"}
            onClick={() => select(active + 1)}
          >
            <ArrowRight size={17} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div ref={root} className="map-root">
      {fallback ? (
        <dialog
          className="map-dialog"
          ref={dialog}
          aria-label={title}
          onClose={() => {
            setFallback(false);
            requestAnimationFrame(() => toggle.current?.focus());
          }}
        >
          {content}
        </dialog>
      ) : (
        content
      )}
    </div>
  );
}
