'use client';

import * as React from 'react';
import type { Zone, ZoneType } from '@/lib/zones';
import { cn } from '@/lib/cn';

/**
 * Clickable floor-plan schematic.
 *
 * Drawn as inline SVG rather than a map library: each zone is a real
 * <button>, so it is keyboard-reachable, screen-reader labelled and needs no
 * extra dependency. The geometry is a simplified version of the official
 * BINUS Syahdan plans, which is enough to pick a location.
 *
 * Zone type is conveyed by fill AND by the text label and the accessible
 * name, never by colour alone.
 */
const typeFill: Record<ZoneType, string> = {
  classroom: 'fill-blue-50',
  lab: 'fill-blue-50',
  office: 'fill-white',
  corridor: 'fill-white',
  lift_lobby: 'fill-blue-700',
  stairs: 'fill-white',
  toilet: 'fill-blue-700',
  parking: 'fill-white',
  clinic: 'fill-danger',
  support: 'fill-white',
  guard_post: 'fill-success',
  assembly_point: 'fill-success',
  outdoor: 'fill-white',
};

const darkFill: ZoneType[] = ['lift_lobby', 'toilet', 'clinic', 'guard_post', 'assembly_point'];

export function FloorPlan({
  zones,
  selectedId,
  onSelect,
  label,
  zoneLabel,
  typeLabel,
}: {
  zones: Zone[];
  selectedId: string | null;
  onSelect: (zone: Zone) => void;
  label: string;
  zoneLabel: (zone: Zone) => string;
  typeLabel: (type: ZoneType) => string;
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-white p-2">
      <svg
        viewBox="0 0 100 90"
        role="group"
        aria-label={label}
        className="h-auto w-full min-w-[32rem]"
      >
        {zones.map((zone) => {
          const isSelected = zone.id === selectedId;
          const isDark = darkFill.includes(zone.type);

          return (
            <g key={zone.id}>
              {/*
                SVG <a>/<button> is not reliable across browsers, so each zone
                is a focusable <g> with an explicit role and keyboard handler.
              */}
              <g
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                /*
                  The code leads the accessible name because it is the only
                  visible text in the shape. WCAG 2.5.3 (Label in Name)
                  requires visible text to be part of the accessible name, so
                  a voice-control user can say what they see.
                */
                aria-label={`${zone.code} ${zoneLabel(zone)}, ${typeLabel(zone.type)}`}
                onClick={() => onSelect(zone)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect(zone);
                  }
                }}
                className="cursor-pointer outline-offset-2 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-blue-500"
              >
                <rect
                  x={zone.x}
                  y={zone.y}
                  width={zone.w}
                  height={zone.h}
                  rx={0.8}
                  className={cn(
                    'stroke-border',
                    isSelected ? 'fill-blue-900' : typeFill[zone.type],
                  )}
                  strokeWidth={0.3}
                />
                <text
                  x={zone.x + zone.w / 2}
                  y={zone.y + zone.h / 2 + 0.5}
                  textAnchor="middle"
                  className={cn(
                    'pointer-events-none select-none',
                    isSelected || isDark ? 'fill-white' : 'fill-blue-900',
                  )}
                  style={{ fontSize: zone.h < 6 ? 1.6 : 2 }}
                >
                  {zone.code}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
