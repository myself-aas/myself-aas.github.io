'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, RotateCcw, Sliders, Activity, Sparkles, Wind, Cpu, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

type SimulationMode = 'agrometeorology' | 'biometrics';

interface Preset {
  name: string;
  mode: SimulationMode;
  velocity: number;
  density: number;
  turbulence: number;
  tension: number;
  description: string;
}

const PRESETS: Preset[] = [
  {
    name: 'Monsoon Inflow Front',
    mode: 'agrometeorology',
    velocity: 1.8,
    density: 280,
    turbulence: 0.6,
    tension: 1.2,
    description: 'High-velocity moisture advection along tropical convergence zone',
  },
  {
    name: 'Heat Island Convection',
    mode: 'agrometeorology',
    velocity: 1.2,
    density: 220,
    turbulence: 2.1,
    tension: 1.8,
    description: 'Thermal boundary turbulence with high vertical vorticity',
  },
  {
    name: 'HEART-Net Muzzle Contour',
    mode: 'biometrics',
    velocity: 1.0,
    density: 64,
    turbulence: 0.4,
    tension: 2.2,
    description: 'Topological landmark extraction with elastic ridge constraints',
  },
  {
    name: 'Latent Space Manifold',
    mode: 'biometrics',
    velocity: 1.5,
    density: 80,
    turbulence: 1.4,
    tension: 0.9,
    description: 'Multidimensional feature deformation under synthetic sensor perturbation',
  },
];

export default function GenerativeResearchLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // User-facing interactive state
  const [mode, setMode] = useState<SimulationMode>('agrometeorology');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [velocity, setVelocity] = useState<number>(1.4);
  const [density, setDensity] = useState<number>(240);
  const [turbulence, setTurbulence] = useState<number>(0.8);
  const [tension, setTension] = useState<number>(1.2);
  const [activePreset, setActivePreset] = useState<string>('Monsoon Inflow Front');

  // Real-time telemetry readouts
  const [telemetry, setTelemetry] = useState({
    activeUnits: 240,
    divergence: '0.042 ∇·V',
    convergence: '99.2%',
    fps: 60,
  });

  // Mutable animation references (zero-allocation physics loop)
  const animFrameId = useRef<number | null>(null);
  const isVisibleRef = useRef<boolean>(true);
  const paramsRef = useRef({
    mode: 'agrometeorology' as SimulationMode,
    isPlaying: true,
    velocity: 1.4,
    density: 240,
    turbulence: 0.8,
    tension: 1.2,
  });

  // Sync params to ref immediately for 60fps loop
  useEffect(() => {
    paramsRef.current = {
      mode,
      isPlaying,
      velocity,
      density,
      turbulence,
      tension,
    };
  }, [mode, isPlaying, velocity, density, turbulence, tension]);

  // Pointer position for interactive vector field perturbation
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  // Particle memory pool
  const MAX_PARTICLES = 450;
  const particlesRef = useRef<{
    x: Float32Array;
    y: Float32Array;
    vx: Float32Array;
    vy: Float32Array;
    age: Float32Array;
    life: Float32Array;
    seed: Float32Array;
  }>({
    x: new Float32Array(MAX_PARTICLES),
    y: new Float32Array(MAX_PARTICLES),
    vx: new Float32Array(MAX_PARTICLES),
    vy: new Float32Array(MAX_PARTICLES),
    age: new Float32Array(MAX_PARTICLES),
    life: new Float32Array(MAX_PARTICLES),
    seed: new Float32Array(MAX_PARTICLES),
  });

  // Biometric keypoints pool
  const MAX_KEYPOINTS = 90;
  const keypointsRef = useRef<{
    baseX: Float32Array;
    baseY: Float32Array;
    currX: Float32Array;
    currY: Float32Array;
    vx: Float32Array;
    vy: Float32Array;
  }>({
    baseX: new Float32Array(MAX_KEYPOINTS),
    baseY: new Float32Array(MAX_KEYPOINTS),
    currX: new Float32Array(MAX_KEYPOINTS),
    currY: new Float32Array(MAX_KEYPOINTS),
    vx: new Float32Array(MAX_KEYPOINTS),
    vy: new Float32Array(MAX_KEYPOINTS),
  });

  // Initialize particles & keypoints
  const initSimulationData = useCallback((w: number, h: number) => {
    const p = particlesRef.current;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      p.x[i] = Math.random() * w;
      p.y[i] = Math.random() * h;
      p.vx[i] = (Math.random() - 0.5) * 0.5;
      p.vy[i] = (Math.random() - 0.5) * 0.5;
      p.age[i] = Math.random() * 100;
      p.life[i] = 120 + Math.random() * 180;
      p.seed[i] = Math.random() * 100;
    }

    // Generate biometric landmark topology (concentric facial/muzzle keypoint lattice)
    const k = keypointsRef.current;
    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.min(w, h) * 0.38;

    for (let i = 0; i < MAX_KEYPOINTS; i++) {
      let bx = cx;
      let by = cy;

      if (i < 20) {
        // Outer ellipse contour
        const angle = (i / 20) * Math.PI * 2;
        bx = cx + Math.cos(angle) * scale * 1.1;
        by = cy + Math.sin(angle) * scale * 0.9;
      } else if (i < 45) {
        // Muzzle bridge and ridge points
        const t = (i - 20) / 25;
        const angle = t * Math.PI * 2;
        const r = scale * (0.4 + 0.3 * Math.sin(t * Math.PI * 3));
        bx = cx + Math.cos(angle) * r;
        by = cy + Math.sin(angle) * r + scale * 0.1;
      } else if (i < 70) {
        // Ocular & nasal ridge keypoints
        const side = i % 2 === 0 ? 1 : -1;
        const t = ((i - 45) / 25) * Math.PI;
        bx = cx + side * (scale * 0.35 + Math.cos(t) * scale * 0.2);
        by = cy - scale * 0.25 + Math.sin(t) * scale * 0.15;
      } else {
        // Internal structural nodes
        const angle = ((i - 70) / 20) * Math.PI * 2;
        bx = cx + Math.cos(angle) * scale * 0.2;
        by = cy + Math.sin(angle) * scale * 0.2;
      }

      k.baseX[i] = bx;
      k.baseY[i] = by;
      k.currX[i] = bx;
      k.currY[i] = by;
      k.vx[i] = 0;
      k.vy[i] = 0;
    }
  }, []);

  // Main canvas rendering & simulation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      if (!canvas || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = Math.max(rect.width * 0.52, 340);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);
      initSimulationData(width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    // Observe visibility to suspend RAF when scrolled off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0].isIntersecting;
      },
      { threshold: 0.05 }
    );
    if (containerRef.current) observer.observe(containerRef.current);

    let time = 0;
    let lastFrameTime = performance.now();
    let frameCounter = 0;
    let fpsHistoryTime = performance.now();

    const loop = (now: number) => {
      animFrameId.current = requestAnimationFrame(loop);

      if (!isVisibleRef.current || !paramsRef.current.isPlaying) {
        lastFrameTime = now;
        return;
      }

      const delta = (now - lastFrameTime) / 1000;
      lastFrameTime = now;
      time += delta * paramsRef.current.velocity;

      // Telemetry update every 500ms
      frameCounter++;
      if (now - fpsHistoryTime > 500) {
        const actualFps = Math.round((frameCounter * 1000) / (now - fpsHistoryTime));
        frameCounter = 0;
        fpsHistoryTime = now;

        const currentActive =
          paramsRef.current.mode === 'agrometeorology'
            ? Math.round(paramsRef.current.density)
            : Math.min(Math.round(paramsRef.current.density * 0.35), MAX_KEYPOINTS);

        const currentDiv = (
          0.02 +
          paramsRef.current.turbulence * 0.035 * Math.sin(time * 0.5)
        ).toFixed(3);

        const convPercent = (
          98.5 +
          1.4 * Math.cos(time * 0.3)
        ).toFixed(1);

        setTelemetry({
          activeUnits: currentActive,
          divergence: `${currentDiv} ∇·V`,
          convergence: `${convPercent}%`,
          fps: Math.min(actualFps, 60),
        });
      }

      // Check current theme colors
      const isDark = document.documentElement.classList.contains('dark');

      // Alpha trail fill: provides smooth particle retention
      ctx.fillStyle = isDark ? 'rgba(38, 38, 36, 0.22)' : 'rgba(250, 249, 245, 0.22)';
      ctx.fillRect(0, 0, width, height);

      // Render subtle isometric coordinate grid
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      ctx.beginPath();
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      const { mode: currentMode, density: curDensity, turbulence: curTurb, tension: curTension } =
        paramsRef.current;
      const pointer = pointerRef.current;

      // Palette mappings: terracotta (#b05730), iris (#9c87f5), primary (#c96442), burnt umber (#b4552d)
      const colors = isDark
        ? ['#d97757', '#9c87f5', '#dbd3f0', '#b4552d', '#ded8c4']
        : ['#c96442', '#7c64e6', '#b05730', '#83827d', '#535146'];

      // ==========================================
      // MODE 1: AGROMETEOROLOGY VECTOR FLOW FIELD
      // ==========================================
      if (currentMode === 'agrometeorology') {
        const p = particlesRef.current;
        const count = Math.min(Math.floor(curDensity), MAX_PARTICLES);

        for (let i = 0; i < count; i++) {
          p.age[i] += 1;
          if (p.age[i] > p.life[i] || p.x[i] < -20 || p.x[i] > width + 20 || p.y[i] < -20 || p.y[i] > height + 20) {
            p.x[i] = Math.random() * width;
            p.y[i] = Math.random() * height;
            p.vx[i] = 0;
            p.vy[i] = 0;
            p.age[i] = 0;
            p.life[i] = 100 + Math.random() * 150;
          }

          // Nonlinear flow vector calculation (curl noise proxy)
          const nx = p.x[i] * 0.0035;
          const ny = p.y[i] * 0.0035;
          const angle =
            Math.sin(nx + time * 0.4) * 1.6 +
            Math.cos(ny - time * 0.3) * 1.4 +
            curTurb * Math.sin((nx + ny) * 2.5 + p.seed[i]);

          let targetVx = Math.cos(angle) * (1.6 * curTension);
          let targetVy = Math.sin(angle) * (1.6 * curTension);

          // Pointer vortex disturbance
          if (pointer.active) {
            const dx = p.x[i] - pointer.x;
            const dy = p.y[i] - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 160 && dist > 1) {
              const force = (1 - dist / 160) * 4;
              targetVx += (-dy / dist) * force;
              targetVy += (dx / dist) * force;
            }
          }

          // Euler particle update with smoothing
          p.vx[i] += (targetVx - p.vx[i]) * 0.1;
          p.vy[i] += (targetVy - p.vy[i]) * 0.1;

          const prevX = p.x[i];
          const prevY = p.y[i];
          p.x[i] += p.vx[i];
          p.y[i] += p.vy[i];

          // Streamline rendering
          const progress = p.age[i] / p.life[i];
          const alpha = Math.sin(progress * Math.PI) * 0.75;
          const color = colors[i % colors.length];

          ctx.strokeStyle = color;
          ctx.globalAlpha = Math.max(0.1, alpha);
          ctx.lineWidth = i % 4 === 0 ? 2 : 1.2;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(p.x[i], p.y[i]);
          ctx.stroke();

          // Leading vector arrowhead or spark node
          if (i % 7 === 0) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(p.x[i], p.y[i], 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      // ==========================================
      // MODE 2: BIOMETRIC TOPOLOGICAL MESH (HEART-Net)
      // ==========================================
      else {
        const k = keypointsRef.current;
        const count = Math.min(Math.floor(curDensity * 0.35), MAX_KEYPOINTS);

        // Spring-damper physics towards latent base positions
        for (let i = 0; i < count; i++) {
          // Dynamic respiration/wave perturbation
          const oscX = Math.sin(time * 1.5 + i * 0.4) * (4 * curTurb);
          const oscY = Math.cos(time * 1.2 + i * 0.5) * (4 * curTurb);
          const targetX = k.baseX[i] + oscX;
          const targetY = k.baseY[i] + oscY;

          // Spring force towards target
          const kSpring = 0.08 * curTension;
          const damping = 0.85;

          let ax = (targetX - k.currX[i]) * kSpring;
          let ay = (targetY - k.currY[i]) * kSpring;

          // Pointer displacement force
          if (pointer.active) {
            const dx = k.currX[i] - pointer.x;
            const dy = k.currY[i] - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 140 && dist > 1) {
              const push = (1 - dist / 140) * 12;
              ax += (dx / dist) * push;
              ay += (dy / dist) * push;
            }
          }

          k.vx[i] = (k.vx[i] + ax) * damping;
          k.vy[i] = (k.vy[i] + ay) * damping;

          k.currX[i] += k.vx[i];
          k.currY[i] += k.vy[i];
        }

        // Render proximity Delaunay-like connective edges
        const maxDist = 75 * (curTension * 0.7 + 0.3);
        ctx.lineWidth = 1;

        for (let i = 0; i < count; i++) {
          for (let j = i + 1; j < count; j++) {
            const dx = k.currX[i] - k.currX[j];
            const dy = k.currY[i] - k.currY[j];
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < maxDist) {
              const alpha = (1 - dist / maxDist) * 0.55;
              ctx.strokeStyle = colors[(i + j) % colors.length];
              ctx.globalAlpha = alpha;
              ctx.beginPath();
              ctx.moveTo(k.currX[i], k.currY[i]);
              ctx.lineTo(k.currX[j], k.currY[j]);
              ctx.stroke();
            }
          }
        }

        // Render biometric keypoint nodes
        ctx.globalAlpha = 1;
        for (let i = 0; i < count; i++) {
          const color = colors[i % colors.length];
          const isAnchor = i < 20;

          // Glow outline
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(k.currX[i], k.currY[i], isAnchor ? 3.2 : 2.2, 0, Math.PI * 2);
          ctx.fill();

          // Outer halo
          if (i % 6 === 0) {
            ctx.strokeStyle = color;
            ctx.globalAlpha = 0.35;
            ctx.beginPath();
            ctx.arc(k.currX[i], k.currY[i], 7 + 2 * Math.sin(time * 3 + i), 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }
    };

    animFrameId.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, [initSimulationData]);

  // Pointer event handlers for interactive deformation
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  // Preset switch handler
  const handleSelectPreset = (p: Preset) => {
    setActivePreset(p.name);
    setMode(p.mode);
    setVelocity(p.velocity);
    setDensity(p.density);
    setTurbulence(p.turbulence);
    setTension(p.tension);
  };

  // Reset simulation particles
  const handleReset = () => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      initSimulationData(rect.width, rect.height);
    }
  };

  // Snapshot canvas to PNG
  const handleDownloadSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `research-lab-${mode}-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Header and description */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-rule pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded-[2px] bg-accent text-[0.75rem] font-sans font-medium text-accent-foreground mb-2">
            <Sparkles className="h-3 w-3 text-signal" aria-hidden="true" />
            <span>Interactive Scientific Simulation</span>
          </div>
          <h3 className="font-serif text-2xl font-[560] text-ink tracking-tight">
            Generative Research Simulation Lab
          </h3>
          <p className="text-[0.875rem] text-ink-soft max-w-2xl mt-1 leading-relaxed">
            Real-time generative UI simulating convective fluid dynamics in agrometeorology and
            topological latent manifold keypoints from the HEART-Net deep biometric model.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
            className="flex items-center gap-1.5"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 text-signal" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-signal" />
                <span>Resume</span>
              </>
            )}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleReset}
            aria-label="Reset simulation"
            className="flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5 text-ink-soft" />
            <span>Re-seed</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleDownloadSnapshot}
            aria-label="Download PNG snapshot"
            className="flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5 text-ink-soft" />
            <span className="hidden sm:inline">Export PNG</span>
          </Button>
        </div>
      </div>

      {/* Mode selection pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[0.8125rem] font-sans font-medium text-ink-soft mr-2">
          Simulation Domain:
        </span>
        <button
          type="button"
          onClick={() => {
            setMode('agrometeorology');
            setActivePreset('Monsoon Inflow Front');
          }}
          className={`px-3.5 py-1.5 text-[0.8125rem] font-sans rounded-[2px] transition-all flex items-center gap-2 border cursor-pointer ${
            mode === 'agrometeorology'
              ? 'bg-signal text-paper border-signal font-medium shadow-xs'
              : 'bg-band text-ink border-rule hover:border-signal/50'
          }`}
        >
          <Wind className="h-3.5 w-3.5" />
          <span>Agrometeorological Vector Flow</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('biometrics');
            setActivePreset('HEART-Net Muzzle Contour');
          }}
          className={`px-3.5 py-1.5 text-[0.8125rem] font-sans rounded-[2px] transition-all flex items-center gap-2 border cursor-pointer ${
            mode === 'biometrics'
              ? 'bg-signal text-paper border-signal font-medium shadow-xs'
              : 'bg-band text-ink border-rule hover:border-signal/50'
          }`}
        >
          <Cpu className="h-3.5 w-3.5" />
          <span>HEART-Net Biometric Mesh</span>
        </button>
      </div>

      {/* Preset scenario selection cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PRESETS.map((p) => {
          const isSelected = activePreset === p.name;
          return (
            <button
              key={p.name}
              type="button"
              onClick={() => handleSelectPreset(p)}
              className={`p-3 rounded-[2px] text-left border transition-all cursor-pointer ${
                isSelected
                  ? 'border-signal bg-accent/60 shadow-xs'
                  : 'border-rule bg-band/70 hover:border-signal/40'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[0.8125rem] font-sans font-medium text-ink">
                  {p.name}
                </span>
                {isSelected && (
                  <span className="h-2 w-2 rounded-full bg-signal inline-block" />
                )}
              </div>
              <p className="text-[0.75rem] text-ink-soft mt-1 line-clamp-2 leading-relaxed">
                {p.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Canvas Visualizer Viewport */}
      <div
        ref={containerRef}
        className="relative w-full rounded-[2px] border border-rule bg-card overflow-hidden shadow-xs cursor-crosshair group"
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="w-full block touch-none"
        />

        {/* Live interaction prompt overlay */}
        <div className="absolute top-3 right-3 pointer-events-none bg-background/85 backdrop-blur-xs border border-rule px-2.5 py-1 rounded-[2px] text-[0.75rem] font-mono text-ink-soft transition-opacity opacity-75 group-hover:opacity-100">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse" />
            <span>Pointer interacts with vector field</span>
          </span>
        </div>

        {/* Real-time scientific telemetry badges */}
        <div className="absolute bottom-3 left-3 right-3 pointer-events-none flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 bg-background/90 backdrop-blur-xs border border-rule p-1.5 rounded-[2px] text-[0.75rem] font-mono text-ink">
            <span className="px-2 py-0.5 rounded-[2px] bg-accent text-accent-foreground font-medium">
              Mode: {mode === 'agrometeorology' ? 'Advection Field' : 'Topological Mesh'}
            </span>
            <span className="px-2 py-0.5 tabular-nums">
              Units: <strong className="text-signal">{telemetry.activeUnits}</strong>
            </span>
            <span className="px-2 py-0.5 tabular-nums hidden sm:inline">
              Div: <strong>{telemetry.divergence}</strong>
            </span>
            <span className="px-2 py-0.5 tabular-nums hidden md:inline">
              Convergence: <strong>{telemetry.convergence}</strong>
            </span>
            <span className="px-2 py-0.5 tabular-nums text-ink-soft">
              {telemetry.fps} FPS
            </span>
          </div>

          <div className="bg-background/90 backdrop-blur-xs border border-rule px-2.5 py-1 rounded-[2px] text-[0.75rem] font-sans text-ink-soft hidden lg:block">
            {mode === 'agrometeorology'
              ? '∂u/∂x + ∂v/∂y convective continuum'
              : 'HEART-Net latent keypoint loss (λ = 0.04)'}
          </div>
        </div>
      </div>

      {/* Reactive Parameter Controls (Sliders) */}
      <div className="rounded-[2px] border border-rule bg-band p-4 sm:p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between border-b border-rule pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-signal" aria-hidden="true" />
            <h4 className="font-sans text-sm font-semibold text-ink">
              Generative Simulation Parameters
            </h4>
          </div>
          <span className="text-[0.75rem] font-mono text-ink-soft">
            Live slider modulation
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Slider 1: Velocity */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[0.8125rem]">
              <label htmlFor="param-velocity" className="font-sans text-ink">
                Flow Velocity / Step
              </label>
              <span className="font-mono text-[0.75rem] font-medium text-signal tabular-nums">
                {velocity.toFixed(2)}x
              </span>
            </div>
            <input
              id="param-velocity"
              type="range"
              min="0.2"
              max="3.0"
              step="0.1"
              value={velocity}
              onChange={(e) => {
                setVelocity(parseFloat(e.target.value));
                setActivePreset('Custom');
              }}
              className="w-full accent-signal cursor-pointer h-1.5 bg-border rounded-[2px]"
            />
            <p className="text-[0.6875rem] text-ink-soft">
              Temporal advancement scale of vector integration
            </p>
          </div>

          {/* Slider 2: Density / Nodes */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[0.8125rem]">
              <label htmlFor="param-density" className="font-sans text-ink">
                Vector Density / Nodes
              </label>
              <span className="font-mono text-[0.75rem] font-medium text-signal tabular-nums">
                {density}
              </span>
            </div>
            <input
              id="param-density"
              type="range"
              min="60"
              max="400"
              step="20"
              value={density}
              onChange={(e) => {
                setDensity(parseInt(e.target.value, 10));
                setActivePreset('Custom');
              }}
              className="w-full accent-signal cursor-pointer h-1.5 bg-border rounded-[2px]"
            />
            <p className="text-[0.6875rem] text-ink-soft">
              Number of concurrent fluid streamlines or keypoint nodes
            </p>
          </div>

          {/* Slider 3: Turbulence */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[0.8125rem]">
              <label htmlFor="param-turbulence" className="font-sans text-ink">
                Turbulence / Entropy
              </label>
              <span className="font-mono text-[0.75rem] font-medium text-signal tabular-nums">
                {turbulence.toFixed(2)}
              </span>
            </div>
            <input
              id="param-turbulence"
              type="range"
              min="0.1"
              max="2.5"
              step="0.1"
              value={turbulence}
              onChange={(e) => {
                setTurbulence(parseFloat(e.target.value));
                setActivePreset('Custom');
              }}
              className="w-full accent-signal cursor-pointer h-1.5 bg-border rounded-[2px]"
            />
            <p className="text-[0.6875rem] text-ink-soft">
              Curvature variance and thermal curl noise intensity
            </p>
          </div>

          {/* Slider 4: Tension */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[0.8125rem]">
              <label htmlFor="param-tension" className="font-sans text-ink">
                Field Elasticity / Tension
              </label>
              <span className="font-mono text-[0.75rem] font-medium text-signal tabular-nums">
                {tension.toFixed(2)}
              </span>
            </div>
            <input
              id="param-tension"
              type="range"
              min="0.4"
              max="2.5"
              step="0.1"
              value={tension}
              onChange={(e) => {
                setTension(parseFloat(e.target.value));
                setActivePreset('Custom');
              }}
              className="w-full accent-signal cursor-pointer h-1.5 bg-border rounded-[2px]"
            />
            <p className="text-[0.6875rem] text-ink-soft">
              Spring stiffness and proximity graph connectivity radius
            </p>
          </div>
        </div>
      </div>

      {/* Scientific context monograph footer */}
      <div className="rounded-[2px] border border-rule bg-card p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Activity className="h-5 w-5 text-signal shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h5 className="font-serif text-base font-[560] text-ink">
              Mathematical Underpinnings of the Simulation
            </h5>
            <p className="text-[0.8125rem] text-ink-soft mt-0.5 leading-relaxed">
              This visual engine maps directly to Ashif Ahmed Shuvo&apos;s research domains: combining atmospheric convective equations with deep topological landmark estimation architectures.
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-3 text-[0.75rem] font-mono text-ink-soft">
          <span className="px-2 py-1 bg-band rounded-[2px] border border-rule">
            Canvas 2D • 60 FPS
          </span>
          <span className="px-2 py-1 bg-band rounded-[2px] border border-rule">
            Zero-GC Pool
          </span>
        </div>
      </div>
    </div>
  );
}
