'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useTheme } from 'next-themes'
import SceneCanvas, { usePrefersReducedMotion } from './SceneCanvas'

const GAP = 1.0
const ASSEMBLE_DURATION = 1.4
const MODE_CYCLE_MS = 12000
const MATERIAL_EVENT_MS = 3500
const MANPOWER_EVENT_MS = 6500

const PALETTES = {
  dark: {
    fog: '#05080f',
    box: '#31426e',
    boxRoughness: 0.85,
    winDim: '#16324a',
    winBright: '#7dd3fc',
    progress: '#c2571b',
    progressBright: '#fb923c',
    blocked: '#9f1239',
    blockedBright: '#fb7185',
    ghost: '#22d3ee',
    ghostOpacity: 0.1,
    worker: '#fbbf24',
    stack: '#a8b6cc',
    blueprint: '#22d3ee',
    blueprintOpacity: [0.35, 0.28],
    grid: ['#2e4d7d', '#182542'],
    shadow: 0.55,
    ambient: { intensity: 0.65, color: '#8fb3ff' },
    directional: { intensity: 1.2, color: '#cfe0ff' },
    fill: { intensity: 0.7, color: '#4a6db5' },
    point: { intensity: 0.8, color: '#22d3ee' },
  },
  light: {
    fog: '#f7f5f0',
    box: '#cbd5e1',
    boxRoughness: 0.95,
    winDim: '#bfdbfe',
    winBright: '#0ea5e9',
    progress: '#f97316',
    progressBright: '#fdba74',
    blocked: '#e11d48',
    blockedBright: '#fb7185',
    ghost: '#0891b2',
    ghostOpacity: 0.14,
    worker: '#d97706',
    stack: '#64748b',
    blueprint: '#0891b2',
    blueprintOpacity: [0.4, 0.3],
    grid: ['#94a3b8', '#dbe3ec'],
    shadow: 0.28,
    ambient: { intensity: 0.95, color: '#ffffff' },
    directional: { intensity: 1.7, color: '#ffffff' },
    fill: { intensity: 0.4, color: '#dbeafe' },
    point: { intensity: 0.35, color: '#06b6d4' },
  },
}

// Two readings of the same building: the site team's and the sales team's.
// Labels can react to the site events (material received, manpower added).
const ANNOTATIONS = [
  {
    anchor: [-2.05, 8.3, 0],
    mode: 'site',
    get: () => ({ label: 'L7+ · PLANNED', tone: 'cyan' }),
  },
  {
    anchor: [2.05, 5.6, 0.6],
    mode: 'site',
    get: () => ({ label: 'L5 · L6 · IN PROGRESS', tone: 'orange' }),
  },
  {
    anchor: [-0.5, 5.7, 2.15],
    mode: 'site',
    get: (events) =>
      events.material
        ? { label: 'STEEL IN · RESUMING', tone: 'orange' }
        : { label: 'BLOCKED · STEEL PENDING', tone: 'rose' },
  },
  {
    anchor: [3.6, 4.35, 0],
    mode: 'site',
    get: (events) =>
      events.manpower
        ? { label: 'CREW 16/18 · ON TRACK', tone: 'cyan' }
        : { label: 'CREW 12/18 · BEHIND', tone: 'amber' },
  },
  {
    anchor: [1.0, 1.6, 3.3],
    mode: 'site',
    hidden: (events) => !events.material,
    get: () => ({ label: 'MATERIAL RECEIVED', tone: 'cyan' }),
  },
  {
    anchor: [-2.05, 8.3, 0],
    mode: 'sales',
    get: () => ({ label: 'TOWER A · READY', tone: 'cyan' }),
  },
  {
    anchor: [2.05, 5.6, 0.6],
    mode: 'sales',
    get: () => ({ label: '3BHK · SAMPLE FLAT', tone: 'cyan' }),
  },
  {
    anchor: [3.6, 5.35, 0],
    mode: 'sales',
    get: () => ({ label: 'TOWER B · UNITS OPEN', tone: 'cyan' }),
  },
]

const CHIP_TONES = {
  cyan: 'border-cyan-600/30 text-cyan-700 dark:border-cyan-400/30 dark:text-cyan-300',
  orange: 'border-orange-600/40 text-orange-700 dark:border-orange-400/40 dark:text-orange-300',
  rose: 'border-rose-600/40 text-rose-700 dark:border-rose-400/40 dark:text-rose-300',
  amber: 'border-amber-600/40 text-amber-700 dark:border-amber-400/40 dark:text-amber-300',
}

const LEADER_TONES = {
  cyan: 'bg-cyan-600/40 dark:bg-cyan-400/40',
  orange: 'bg-orange-600/50 dark:bg-orange-400/50',
  rose: 'bg-rose-600/50 dark:bg-rose-400/50',
  amber: 'bg-amber-600/50 dark:bg-amber-400/50',
}

const DOT_TONES = {
  cyan: 'bg-cyan-600/80 dark:bg-cyan-400/80',
  orange: 'bg-orange-600/90 dark:bg-orange-400/90',
  rose: 'bg-rose-600/90 dark:bg-rose-400/90',
  amber: 'bg-amber-600/90 dark:bg-amber-400/90',
}

// Construction status per cell. Main tower: L0-4 built, L5-6 being cast
// (two cells on the front face blocked on steel), L7+ only planned.
// Tower B: three floors built, one in progress, one planned.
function buildCells() {
  const cells = []
  const push = (x, y, z, status) =>
    cells.push({ pos: [x, (y + 0.5) * GAP, z], status })

  for (let x = 0; x < 4; x++) {
    for (let z = 0; z < 4; z++) {
      for (let y = 0; y < 9; y++) {
        const corner = (x === 0 || x === 3) && (z === 0 || z === 3)
        if (y > 6 && corner) continue
        const px = (x - 1.5) * GAP
        const pz = (z - 1.5) * GAP
        let status = 'done'
        if (y >= 7) status = 'planned'
        else if (y >= 5) status = 'progress'
        if (y === 5 && z === 3 && (x === 1 || x === 2)) status = 'blocked'
        push(px, y, pz, status)
      }
    }
  }
  for (let x = 0; x < 3; x++) {
    for (let z = 0; z < 3; z++) {
      for (let y = 0; y < 5; y++) {
        let status = 'done'
        if (y === 4) status = 'planned'
        else if (y === 3) status = 'progress'
        push((x + 2.6) * GAP, y, (z - 1.0) * GAP, status)
      }
    }
  }
  return cells
}

// Crew dots wander the current work floor. The last three only turn up
// once manpower is added.
const WORKERS = [
  { center: [-0.8, 7.06, -0.6], range: [1.0, 0.9], speed: 0.5, phase: 0.0, extra: false },
  { center: [0.9, 7.06, 0.7], range: [0.8, 1.1], speed: 0.42, phase: 2.1, extra: false },
  { center: [0.1, 7.06, -1.1], range: [1.2, 0.5], speed: 0.6, phase: 4.2, extra: false },
  { center: [3.6, 4.06, 0.1], range: [0.7, 0.7], speed: 0.5, phase: 1.3, extra: false },
  { center: [-0.4, 7.06, 1.0], range: [1.1, 0.7], speed: 0.55, phase: 3.0, extra: true },
  { center: [1.2, 7.06, -0.7], range: [0.7, 1.0], speed: 0.47, phase: 5.1, extra: true },
  { center: [3.3, 4.06, -0.6], range: [0.8, 0.6], speed: 0.52, phase: 0.7, extra: true },
]

// The steel delivery: a small stack dropped at the staging area.
const STACK = [
  { size: [0.62, 0.5, 0.62], pos: [0.68, 0.25, 3.15] },
  { size: [0.62, 0.5, 0.62], pos: [1.36, 0.25, 3.42] },
  { size: [0.62, 0.5, 0.62], pos: [1.0, 0.77, 3.28] },
]

const easeOutCubic = (p) => 1 - Math.pow(1 - Math.min(Math.max(p, 0), 1), 3)

// Soft radial contact shadow that grounds the towers on the grid.
function ContactShadow({ opacity }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, 'rgba(0,0,0,1)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(canvas)
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.4, 0.02, 0]}>
      <planeGeometry args={[15, 10]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}

// Projects the annotation anchors (group-local) to screen space every frame
// and moves the DOM labels to match.
function AnnotationTracker({ groupRef, labelRefs }) {
  const { camera, size } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    if (!groupRef.current) return
    ANNOTATIONS.forEach((annotation, index) => {
      const el = labelRefs.current[index]
      if (!el) return
      vec.set(...annotation.anchor)
      groupRef.current.localToWorld(vec)
      vec.project(camera)
      const x = (vec.x * 0.5 + 0.5) * size.width
      const y = (-vec.y * 0.5 + 0.5) * size.height
      el.style.transform = `translate(${x}px, ${y}px)`
    })
  })

  return null
}

function makeInstanceItem(cell) {
  return {
    target: new THREE.Vector3(...cell.pos),
    start: new THREE.Vector3(
      (Math.random() - 0.5) * 26,
      cell.pos[1] + 9 + Math.random() * 12,
      (Math.random() - 0.5) * 26
    ),
    delay: cell.pos[1] * 0.22 + Math.random() * 0.5,
    axis: new THREE.Vector3(
      Math.random() - 0.5,
      Math.random() - 0.5,
      Math.random() - 0.5
    ).normalize(),
    level: 1,
    flickTarget: 1,
    nextFlick: 4 + Math.random() * 8,
  }
}

function CityBlock({ reduced, palette, groupRef, modeRef, eventsRef }) {
  const structureRef = useRef()
  const windowRef = useRef()
  const progressRef = useRef()
  const blockedRef = useRef()
  const ghostRef = useRef()
  const workerRef = useRef()
  const stackRefs = useRef([])
  const settledRef = useRef(false)
  const dragRef = useRef({ active: false, lastX: 0, velocity: 0, offset: 0 })
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tmpColor = useMemo(() => new THREE.Color(), [])
  const dimColor = useMemo(() => new THREE.Color(palette.winDim), [palette])
  const brightColor = useMemo(() => new THREE.Color(palette.winBright), [palette])
  const progressColors = useMemo(
    () => [new THREE.Color(palette.progress), new THREE.Color(palette.progressBright)],
    [palette]
  )
  const blockedColors = useMemo(
    () => [new THREE.Color(palette.blocked), new THREE.Color(palette.blockedBright)],
    [palette]
  )
  const { gl } = useThree()

  // Instance groups. Structure holds every non-window cell: built cells are
  // always solid, the rest only materialize in sales view. Status meshes
  // (progress, blocked, ghost) exist only in site view.
  const groups = useMemo(() => {
    const cells = buildCells()
    const structure = []
    const windows = []
    const progress = []
    const blocked = []
    const ghost = []
    for (const cell of cells) {
      const item = makeInstanceItem(cell)
      const isWindow = Math.random() < 0.2
      if (cell.status === 'done') {
        item.siteScale = 1
        item.salesScale = 1
        if (isWindow) windows.push(item)
        else structure.push(item)
        continue
      }
      item.siteScale = 0
      item.salesScale = 1
      if (isWindow) windows.push(item)
      else structure.push(item)
      const twin = makeInstanceItem(cell)
      twin.start.copy(item.start)
      twin.delay = item.delay
      twin.axis.copy(item.axis)
      twin.siteScale = 1
      twin.salesScale = 0
      if (cell.status === 'progress') progress.push(twin)
      else if (cell.status === 'blocked') blocked.push(twin)
      else ghost.push(twin)
    }
    return { structure, windows, progress, blocked, ghost }
  }, [])

  // Drag to orbit, with inertia and a soft spring back to the framed angle.
  useEffect(() => {
    const el = gl.domElement
    const drag = dragRef.current
    el.style.touchAction = 'pan-y'
    el.style.cursor = 'grab'

    const onDown = (event) => {
      drag.active = true
      drag.lastX = event.clientX
      drag.velocity = 0
      el.setPointerCapture?.(event.pointerId)
      el.style.cursor = 'grabbing'
    }
    const onMove = (event) => {
      if (!drag.active) return
      const dx = event.clientX - drag.lastX
      drag.lastX = event.clientX
      drag.velocity = dx * 0.005
      drag.offset += dx * 0.005
    }
    const onUp = () => {
      drag.active = false
      el.style.cursor = 'grab'
    }

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [gl])

  const applyInstances = (mesh, items, time, mix) => {
    if (!mesh) return
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      const p = reduced ? 1 : easeOutCubic((time - item.delay) / ASSEMBLE_DURATION)
      const modeScale =
        item.siteScale === undefined
          ? 1
          : item.siteScale + (item.salesScale - item.siteScale) * mix
      dummy.position.lerpVectors(item.start, item.target, p)
      dummy.quaternion.setFromAxisAngle(item.axis, (1 - p) * 2.4)
      const s = Math.max(0.001, (0.001 + p * 0.92) * modeScale)
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime()
    const drag = dragRef.current
    const mode = modeRef.current
    const events = eventsRef.current

    // Ease the site/sales mix and the event mixes toward their targets.
    mode.mix += (mode.target - mode.mix) * Math.min(delta * 2.2, 1)
    events.materialMix += (events.materialTarget - events.materialMix) * Math.min(delta * 3, 1)
    events.manpowerMix += (events.manpowerTarget - events.manpowerMix) * Math.min(delta * 3, 1)

    if (groupRef.current) {
      if (!drag.active) {
        drag.velocity *= 0.94
        drag.offset += drag.velocity
        drag.offset *= 0.97
      }
      const spin = reduced ? -0.35 : t * 0.05
      groupRef.current.rotation.y = spin + drag.offset
    }

    const assembleDone = reduced || t > 5.5
    const transitioning = Math.abs(mode.mix - mode.target) > 0.001
    if (!settledRef.current || !assembleDone || transitioning) {
      applyInstances(structureRef.current, groups.structure, t, mode.mix)
      applyInstances(windowRef.current, groups.windows, t, mode.mix)
      applyInstances(progressRef.current, groups.progress, t, mode.mix)
      applyInstances(blockedRef.current, groups.blocked, t, mode.mix)
      applyInstances(ghostRef.current, groups.ghost, t, mode.mix)
      if (assembleDone && !transitioning) settledRef.current = true
      else settledRef.current = false
    }

    // Active work pulses cell by cell; blocked cells blink a slower warning
    // until the steel arrives, then they join the work front.
    if (progressRef.current) {
      for (let i = 0; i < groups.progress.length; i++) {
        const pulse = 0.5 + Math.sin(t * 2.4 + i * 0.9) * 0.5
        tmpColor.copy(progressColors[0]).lerp(progressColors[1], pulse)
        progressRef.current.setColorAt(i, tmpColor)
      }
      progressRef.current.instanceColor.needsUpdate = true
    }
    if (blockedRef.current) {
      for (let i = 0; i < groups.blocked.length; i++) {
        const blink = 0.5 + Math.sin(t * 1.3 + i * 1.7) * 0.5
        tmpColor.copy(blockedColors[0]).lerp(blockedColors[1], blink)
        const pulse = 0.5 + Math.sin(t * 2.4 + i * 0.9) * 0.5
        const workColor = progressColors[0].clone().lerp(progressColors[1], pulse)
        tmpColor.lerp(workColor, events.materialMix)
        blockedRef.current.setColorAt(i, tmpColor)
      }
      blockedRef.current.instanceColor.needsUpdate = true
    }

    // Windows stay dim on the site, and flick on like dusk in sales view.
    if (windowRef.current) {
      const windows = groups.windows
      for (let i = 0; i < windows.length; i++) {
        const item = windows[i]
        if (!reduced && t > item.nextFlick) {
          item.flickTarget = item.flickTarget > 0.5 ? 0.12 : 1
          item.nextFlick = t + 2.5 + Math.random() * 9
        }
        const target = 0.15 + (item.flickTarget - 0.15) * mode.mix
        item.level += (target - item.level) * Math.min(delta * 4, 1)
        tmpColor.copy(dimColor).lerp(brightColor, item.level)
        windowRef.current.setColorAt(i, tmpColor)
      }
      windowRef.current.instanceColor.needsUpdate = true
    }

    // Crew dots wander the work floor; extras arrive with the manpower event.
    if (workerRef.current) {
      const siteVisible = (1 - mode.mix) * (reduced ? 1 : easeOutCubic((t - 3.2) / 1))
      for (let i = 0; i < WORKERS.length; i++) {
        const worker = WORKERS[i]
        const wobble = reduced ? 0 : 1
        const wx = worker.center[0] + Math.sin(t * worker.speed + worker.phase) * worker.range[0] * wobble
        const wz = worker.center[2] + Math.sin(t * worker.speed * 1.4 + worker.phase * 2) * worker.range[1] * wobble
        dummy.position.set(wx, worker.center[1], wz)
        dummy.quaternion.identity()
        const presence = worker.extra ? events.manpowerMix : 1
        dummy.scale.setScalar(Math.max(0.001, 0.16 * siteVisible * presence))
        dummy.updateMatrix()
        workerRef.current.setMatrixAt(i, dummy.matrix)
      }
      workerRef.current.instanceMatrix.needsUpdate = true
    }

    // The steel stack drops onto the staging area when material is received.
    const stackPresence = events.materialMix * (1 - mode.mix)
    stackRefs.current.forEach((mesh, index) => {
      if (!mesh) return
      const drop = easeOutCubic(Math.min(stackPresence * 1.15, 1))
      mesh.position.y = STACK[index].pos[1] + (1 - drop) * 2.5
      const s = Math.max(0.001, drop)
      mesh.scale.setScalar(s)
    })
  })

  return (
    <group ref={groupRef} position={[-0.6, 0, 0]}>
      <instancedMesh ref={structureRef} args={[null, null, groups.structure.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={palette.box}
          roughness={palette.boxRoughness}
          metalness={0.15}
        />
      </instancedMesh>
      <instancedMesh ref={windowRef} args={[null, null, groups.windows.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={progressRef} args={[null, null, groups.progress.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={blockedRef} args={[null, null, groups.blocked.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={ghostRef} args={[null, null, groups.ghost.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color={palette.ghost}
          transparent
          opacity={palette.ghostOpacity}
          depthWrite={false}
        />
      </instancedMesh>

      {/* crew */}
      <instancedMesh ref={workerRef} args={[null, null, WORKERS.length]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color={palette.worker} />
      </instancedMesh>

      {/* steel delivery at the staging area */}
      {STACK.map((box, index) => (
        <mesh
          key={index}
          ref={(el) => (stackRefs.current[index] = el)}
          position={box.pos}
          scale={0.001}
        >
          <boxGeometry args={box.size} />
          <meshStandardMaterial color={palette.stack} roughness={0.5} metalness={0.5} />
        </mesh>
      ))}

      {/* Blueprint outlines the towers assemble into */}
      <lineSegments position={[0, 4.5 * GAP, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(4 * GAP, 9 * GAP, 4 * GAP)]} />
        <lineBasicMaterial
          color={palette.blueprint}
          transparent
          opacity={palette.blueprintOpacity[0]}
        />
      </lineSegments>
      <lineSegments position={[3.6 * GAP, 2.5 * GAP, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(3 * GAP, 5 * GAP, 3 * GAP)]} />
        <lineBasicMaterial
          color={palette.blueprint}
          transparent
          opacity={palette.blueprintOpacity[1]}
        />
      </lineSegments>

      <ContactShadow opacity={palette.shadow} />
      <gridHelper args={[46, 46, palette.grid[0], palette.grid[1]]} position={[0, 0, 0]} />
    </group>
  )
}

export function useScenePalette(palettes) {
  const { resolvedTheme } = useTheme()
  return palettes[resolvedTheme === 'light' ? 'light' : 'dark']
}

export default function HeroScene({ className }) {
  const reduced = usePrefersReducedMotion()
  const palette = useScenePalette(PALETTES)
  const groupRef = useRef()
  const labelRefs = useRef([])
  const modeRef = useRef({ target: 0, mix: 0 })
  const eventsRef = useRef({
    materialTarget: 0,
    materialMix: 0,
    manpowerTarget: 0,
    manpowerMix: 0,
  })
  const [mode, setMode] = useState('site')
  const [userLocked, setUserLocked] = useState(false)
  const [labelsVisible, setLabelsVisible] = useState(false)
  const [siteEvents, setSiteEvents] = useState({ material: false, manpower: false })

  modeRef.current.target = mode === 'sales' ? 1 : 0
  eventsRef.current.materialTarget = siteEvents.material ? 1 : 0
  eventsRef.current.manpowerTarget = siteEvents.manpower ? 1 : 0

  useEffect(() => {
    const timer = setTimeout(() => setLabelsVisible(true), reduced ? 600 : 3400)
    return () => clearTimeout(timer)
  }, [reduced])

  // Alternate between the two readings until the visitor picks one.
  useEffect(() => {
    if (reduced || userLocked) return
    const interval = setInterval(() => {
      setMode((current) => (current === 'site' ? 'sales' : 'site'))
    }, MODE_CYCLE_MS)
    return () => clearInterval(interval)
  }, [reduced, userLocked])

  // Each visit to site view replays the day's events: steel arrives,
  // then extra hands turn up and the schedule recovers.
  useEffect(() => {
    if (mode !== 'site') return
    setSiteEvents({ material: false, manpower: false })
    const materialTimer = setTimeout(
      () => setSiteEvents((s) => ({ ...s, material: true })),
      MATERIAL_EVENT_MS
    )
    const manpowerTimer = setTimeout(
      () => setSiteEvents((s) => ({ ...s, manpower: true })),
      MANPOWER_EVENT_MS
    )
    return () => {
      clearTimeout(materialTimer)
      clearTimeout(manpowerTimer)
    }
  }, [mode])

  const pickMode = (next) => {
    setUserLocked(true)
    setMode(next)
  }

  return (
    <div className={className}>
      <SceneCanvas
        className="absolute inset-0"
        camera={{ position: [14.5, 8.5, 14.5], fov: 33 }}
        onCreated={({ camera }) => camera.lookAt(-1.8, 3.6, 0)}
      >
        <fog attach="fog" args={[palette.fog, 26, 56]} />
        <ambientLight intensity={palette.ambient.intensity} color={palette.ambient.color} />
        <directionalLight
          position={[9, 14, 6]}
          intensity={palette.directional.intensity}
          color={palette.directional.color}
        />
        <directionalLight
          position={[-9, 6, -8]}
          intensity={palette.fill.intensity}
          color={palette.fill.color}
        />
        <pointLight
          position={[-7, 4, -5]}
          intensity={palette.point.intensity}
          color={palette.point.color}
        />
        <CityBlock
          reduced={reduced}
          palette={palette}
          groupRef={groupRef}
          modeRef={modeRef}
          eventsRef={eventsRef}
        />
        <AnnotationTracker groupRef={groupRef} labelRefs={labelRefs} />
      </SceneCanvas>

      {/* Blueprint labels, projected from the 3D anchors */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block" aria-hidden="true">
        {ANNOTATIONS.map((annotation, index) => {
          const { label, tone } = annotation.get(siteEvents)
          const hidden = annotation.hidden ? annotation.hidden(siteEvents) : false
          return (
            <div
              key={`${annotation.mode}-${index}`}
              ref={(el) => (labelRefs.current[index] = el)}
              className="absolute left-0 top-0"
              style={{ willChange: 'transform' }}
            >
              <div
                className={`flex -translate-x-1/2 -translate-y-full flex-col items-center transition-opacity duration-700 ${
                  labelsVisible && annotation.mode === mode && !hidden
                    ? 'opacity-100'
                    : 'opacity-0'
                }`}
              >
                <span
                  className={`whitespace-nowrap rounded border bg-white/70 px-2 py-1 font-mono text-[10px] tracking-[0.2em] backdrop-blur-sm dark:bg-ink/70 ${CHIP_TONES[tone]}`}
                >
                  {label}
                </span>
                <span className={`h-7 w-px ${LEADER_TONES[tone]}`} />
                <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONES[tone]}`} />
              </div>
            </div>
          )
        })}
      </div>

      {/* View switch: the site team's reading vs the sales team's */}
      <div className="absolute bottom-10 right-8 z-10 hidden items-center gap-1 rounded-full border border-slate-900/10 bg-white/70 p-1 backdrop-blur-sm dark:border-white/10 dark:bg-ink/70 md:flex">
        <button
          onClick={() => pickMode('site')}
          aria-pressed={mode === 'site'}
          className={`rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.15em] transition ${
            mode === 'site'
              ? 'bg-orange-500/15 text-orange-700 dark:text-orange-300'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          SITE VIEW
        </button>
        <button
          onClick={() => pickMode('sales')}
          aria-pressed={mode === 'sales'}
          className={`rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.15em] transition ${
            mode === 'sales'
              ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          SALES VIEW
        </button>
      </div>
    </div>
  )
}
