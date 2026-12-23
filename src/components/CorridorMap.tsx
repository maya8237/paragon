import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { To } from 'react-router-dom'
import s from './CorridorMap.module.css'
import { useT } from '../i18n/useT'
import type { Location } from '../content/types'

/** The basemap and every marker share the OSM Web Mercator tile grid.
 * Coordinates identify the named city/port/airport, not surveyed office doors.
 * Geography remains north-up in every language, including RTL.
 */
const WIDTH = 400
const HEIGHT = 606
const ZOOM = 9
const TILE_SIZE = 256
const WORLD_SIZE = TILE_SIZE * 2 ** ZOOM
const TILE_URL = 'https://tile.openstreetmap.org'

function worldPoint(lat: number, lon: number) {
  const sin = Math.sin((lat * Math.PI) / 180)
  return {
    x: ((lon + 180) / 360) * WORLD_SIZE,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * WORLD_SIZE,
  }
}

// Coastal Israel: Haifa in the north through Ashdod in the south.
const center = worldPoint(32.32, 34.85)
const origin = { x: center.x - WIDTH / 2, y: center.y - HEIGHT / 2 }
function project(lat: number, lon: number) {
  const point = worldPoint(lat, lon)
  return { x: point.x - origin.x, y: point.y - origin.y }
}

const NODES: Record<Location['id'], { x: number; y: number; labelX: number; labelY: number }> = {
  haifa: { ...project(32.824, 34.999), labelX: 285, labelY: 48 },
  hq: { ...project(32.031, 34.852), labelX: 88, labelY: 365 },
  tlv: { ...project(32.000, 34.871), labelX: 295, labelY: 420 },
  ramla: { ...project(31.929, 34.871), labelX: 290, labelY: 497 },
  ashdod: { ...project(31.827, 34.635), labelX: 100, labelY: 560 },
}

const TILES: { x: number; y: number; left: number; top: number }[] = []
for (let x = Math.floor(origin.x / TILE_SIZE); x * TILE_SIZE < origin.x + WIDTH; x++) {
  for (let y = Math.floor(origin.y / TILE_SIZE); y * TILE_SIZE < origin.y + HEIGHT; y++) {
    TILES.push({ x, y, left: x * TILE_SIZE - origin.x, top: y * TILE_SIZE - origin.y })
  }
}

const VIEW_BOX = `0 0 ${WIDTH} ${HEIGHT}`
const shipmentStyle = { '--shipment-path': `path('${line('ashdod', 'ramla')}')` } as CSSProperties

type Corridor = {
  from: Location['id']
  to: Location['id']
  kind: 'road' | 'air' | 'ocean'
  /** Draw-in order. */
  delay: number
}

const CORRIDORS: Corridor[] = [
  { from: 'haifa', to: 'hq', kind: 'ocean', delay: 0 },
  { from: 'ashdod', to: 'hq', kind: 'ocean', delay: 120 },
  { from: 'hq', to: 'tlv', kind: 'road', delay: 240 },
  { from: 'hq', to: 'ramla', kind: 'road', delay: 360 },
  { from: 'tlv', to: 'ramla', kind: 'air', delay: 480 },
  { from: 'ashdod', to: 'ramla', kind: 'ocean', delay: 600 },
]

function line(from: Location['id'], to: Location['id']): string {
  const a = NODES[from]
  const b = NODES[to]
  return `M ${a.x} ${a.y} L ${b.x} ${b.y}`
}

/**
 * The coastal Israel network map.
 *
 * Above 48em this renders as an SVG whose corridors draw in sequence, with one
 * shipment pip running Ashdod → Ramla once before coming to rest. Below 48em
 * the same five nodes render as a plain stacked list, which is also what a
 * screen reader gets via the description on the figure.
 *
 * `linked` turns every node into an anchor pointing at that site's card
 * further down the page. The default `hrefForNode` jumps to the node's id on
 * the *current* route — a router `To` with only `hash` set, so it resolves
 * against whatever pathname is already active — while the home page supplies
 * a full `{ pathname, hash }` pointing at the localized contact page instead.
 * These go through router `Link`s rather than hand-built `<a href>`s so the
 * deployment's base path and the language prefix are always applied, while
 * real anchor elements (which `Link` renders) keep the nodes keyboard-operable.
 */
export function CorridorMap({
  linked = false,
  onNodeClick,
  hrefForNode = (id) => ({ hash: `#${id}` }),
}: {
  linked?: boolean
  onNodeClick?: (id: Location['id']) => void
  hrefForNode?: (id: Location['id']) => To
}) {
  const { t } = useT()
  const nodes = t.home.networkNodes
  const id = useId()
  const figureRef = useRef<HTMLElement>(null)
  const [showTiles, setShowTiles] = useState(false)
  useEffect(() => {
    // Do not request tiles for the mobile list. Browser cache and Referer use
    // their normal defaults, as required by OSM's public tile usage policy.
    const desktop = window.matchMedia('(min-width: 48em)')
    let visible = false
    const update = () => setShowTiles(desktop.matches && visible)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    if (figureRef.current) observer.observe(figureRef.current)
    update()
    desktop.addEventListener('change', update)
    return () => {
      desktop.removeEventListener('change', update)
      observer.disconnect()
    }
  }, [])

  // When the nodes are links the SVG is an interactive group, not a single
  // image, so it must not be collapsed to role="img".
  const svgRole = linked ? 'group' : 'img'

  return (
    <div className={s.wrap}>
      <figure className={s.figure} ref={figureRef}>
        <svg
          className={s.svg}
          viewBox={VIEW_BOX}
          role={svgRole}
          aria-labelledby={`${id}-title ${id}-desc`}
        >
          <title id={`${id}-title`}>{t.common.networkMapLabel}</title>
          <desc id={`${id}-desc`}>{t.common.networkMapDescription}</desc>

          <defs>
            <clipPath id={`${id}-bounds`}><rect width={WIDTH} height={HEIGHT} rx={8} /></clipPath>
          </defs>
          <g aria-hidden="true" clipPath={`url(#${id}-bounds)`}>
            <rect className={s.mapGround} width={WIDTH} height={HEIGHT} />
            {showTiles && TILES.map((tile) => (
              <image
                key={`${tile.x}-${tile.y}`}
                href={`${TILE_URL}/${ZOOM}/${tile.x}/${tile.y}.png`}
                x={tile.left} y={tile.top} width={TILE_SIZE} height={TILE_SIZE}
                className={s.mapTile}
              />
            ))}
          </g>
          <g className={s.diagram}>
            {CORRIDORS.map((c) => (
              <path
                key={`${c.from}-${c.to}`}
                d={line(c.from, c.to)}
                pathLength={1}
                className={[
                  s.corridor,
                  s.corridorDraw,
                  c.kind === 'air' ? s.corridorAir : '',
                  c.kind === 'road' ? s.corridorRoad : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ animationDelay: `${c.delay}ms` }}
              />
            ))}

            {/* The travelling shipment — the one saturated mark on the page. */}
            <circle className={s.pipHalo} style={shipmentStyle} r={7} cx={0} cy={0} />
            <circle className={s.pip} style={shipmentStyle} r={3} cx={0} cy={0} />

            {nodes.map((node, i) => {
              const pos = NODES[node.id]

              const marks = (
                <>
                  <path className={s.labelLeader}
                    d={`M ${pos.x} ${pos.y} L ${pos.labelX} ${pos.labelY + 9}`} />
                  {/*
                    Make the callout a comfortable target without overlapping
                    the closely grouped geographic markers.
                  */}
                  {linked ? <rect className={s.nodeHit} x={pos.labelX - 90}
                    y={pos.labelY - 19} width={180} height={44} rx={4} /> : null}
                  <circle className={s.nodeRing} cx={pos.x} cy={pos.y} r={6} />
                  <circle className={s.nodeCore} cx={pos.x} cy={pos.y} r={2.5} />
                  <text className={s.nodeLabel} x={pos.labelX} y={pos.labelY} textAnchor="middle">
                    {node.name}
                  </text>
                  <text className={s.nodeRole} x={pos.labelX} y={pos.labelY + 17} textAnchor="middle">
                    {node.role}
                  </text>
                </>
              )

              return (
                <g
                  key={node.id}
                  className={[s.node, node.id === 'hq' ? s.nodeHq : ''].filter(Boolean).join(' ')}
                  style={{ animationDelay: `${300 + i * 90}ms` }}
                >
                  {linked ? (
                    <Link
                      to={hrefForNode(node.id)}
                      className={s.nodeLink}
                      onClick={() => onNodeClick?.(node.id)}
                      aria-label={`${node.name} – ${node.role}. ${t.common.jumpToLocation}`}
                    >
                      {marks}
                    </Link>
                  ) : (
                    marks
                  )}
                </g>
              )
            })}
          </g>
        </svg>
        <figcaption className={s.attribution} dir="ltr">
          <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
        </figcaption>
      </figure>

      {/* Mobile fallback — same five nodes, no diagram. */}
      <ul className={s.nodeList}>
        {nodes.map((node) => {
          const rowContent = (
            <>
              <span className={s.nodeListDot} aria-hidden="true" />
              <span className={s.nodeListName}>{node.name}</span>
              <span className={s.nodeListRole}>{node.role}</span>
            </>
          )
          return (
            <li key={node.id} className={s.nodeListItem}>
              {linked ? (
                <Link
                  className={s.nodeListRow}
                  to={hrefForNode(node.id)}
                  onClick={() => onNodeClick?.(node.id)}
                >
                  {rowContent}
                </Link>
              ) : (
                <div className={s.nodeListRow}>{rowContent}</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
