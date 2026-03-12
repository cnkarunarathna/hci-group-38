"use client";

import React, { useMemo } from "react";
import { useStore, DoorOpening, RoomNode, ShadingType } from "@/store/useStore";
import * as THREE from "three";

const WALL_HEIGHT = 250;
const WALL_THICKNESS = 10;
const MIN_SEGMENT_LENGTH = 20;

type AxisInterval = { start: number; end: number };

function subtractIntervals(
  base: AxisInterval,
  cuts: AxisInterval[],
): AxisInterval[] {
  const normalizedCuts = cuts
    .map((cut) => ({
      start: Math.max(base.start, cut.start),
      end: Math.min(base.end, cut.end),
    }))
    .filter((cut) => cut.end - cut.start > 0)
    .sort((a, b) => a.start - b.start);

  const segments: AxisInterval[] = [];
  let cursor = base.start;

  for (const cut of normalizedCuts) {
    if (cut.start > cursor) {
      segments.push({ start: cursor, end: cut.start });
    }
    cursor = Math.max(cursor, cut.end);
  }

  if (cursor < base.end) {
    segments.push({ start: cursor, end: base.end });
  }

  return segments.filter(
    (segment) => segment.end - segment.start >= MIN_SEGMENT_LENGTH,
  );
}

function overlapInterval(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): AxisInterval | null {
  const start = Math.max(aStart, bStart);
  const end = Math.min(aEnd, bEnd);
  if (end <= start) return null;
  return { start, end };
}

function getFloorShape(room: RoomNode) {
  const shape = new THREE.Shape();
  if (room.shape === "l-shaped") {
    shape.moveTo(0, room.length);
    shape.lineTo(room.width, room.length);
    shape.lineTo(room.width, room.length / 2);
    shape.lineTo(room.width / 2, room.length / 2);
    shape.lineTo(room.width / 2, 0);
    shape.lineTo(0, 0);
    shape.closePath();
    return shape;
  }

  shape.moveTo(0, 0);
  shape.lineTo(room.width, 0);
  shape.lineTo(room.width, room.length);
  shape.lineTo(0, room.length);
  shape.closePath();
  return shape;
}

function getSharedDoor(
  doors: DoorOpening[],
  roomAId: string,
  roomBId: string,
): DoorOpening | null {
  return (
    doors.find(
      (door) =>
        (door.roomAId === roomAId && door.roomBId === roomBId) ||
        (door.roomAId === roomBId && door.roomBId === roomAId),
    ) ?? null
  );
}

function createWallMaterial(color: string, shading: ShadingType) {
  if (shading === "flat") {
    return new THREE.MeshBasicMaterial({ color });
  }
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 1,
    metalness: 0,
    wireframe: shading === "wireframe",
  });
}

function createFloorMaterial(color: string, shading: ShadingType) {
  if (shading === "flat") {
    return new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  }
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 1,
    metalness: 0,
    wireframe: shading === "wireframe",
    side: THREE.DoubleSide,
  });
}

function wallOwner(roomAId: string, roomBId: string) {
  return roomAId < roomBId;
}

export const Room3D = () => {
  const { rooms, doorOpenings } = useStore();

  const roomMap = useMemo(() => {
    const map = new Map<string, RoomNode>();
    for (const room of rooms) {
      map.set(room.id, room);
    }
    return map;
  }, [rooms]);

  const wallSegments = useMemo(() => {
    const segments: Array<{
      id: string;
      orientation: "horizontal" | "vertical";
      centerX: number;
      centerZ: number;
      length: number;
      color: string;
      shading: ShadingType;
    }> = [];

    for (const room of rooms) {
      const horizontalWalls = [
        {
          key: "top",
          y: room.y,
          interval: { start: room.x, end: room.x + room.width },
        },
        {
          key: "bottom",
          y: room.y + room.length,
          interval: { start: room.x, end: room.x + room.width },
        },
      ] as const;
      const verticalWalls = [
        {
          key: "left",
          x: room.x,
          interval: { start: room.y, end: room.y + room.length },
        },
        {
          key: "right",
          x: room.x + room.width,
          interval: { start: room.y, end: room.y + room.length },
        },
      ] as const;

      for (const wall of horizontalWalls) {
        const overlappingCuts: AxisInterval[] = [];

        for (const other of rooms) {
          if (other.id === room.id) continue;

          const touching =
            (wall.key === "top" && other.y + other.length === wall.y) ||
            (wall.key === "bottom" && other.y === wall.y);
          if (!touching) continue;

          const overlap = overlapInterval(
            wall.interval.start,
            wall.interval.end,
            other.x,
            other.x + other.width,
          );
          if (!overlap) continue;

          overlappingCuts.push(overlap);

          if (!wallOwner(room.id, other.id)) continue;

          const door = getSharedDoor(doorOpenings, room.id, other.id);
          const doorCut =
            door && door.orientation === "horizontal"
              ? overlapInterval(
                  overlap.start,
                  overlap.end,
                  door.x - door.width / 2,
                  door.x + door.width / 2,
                )
              : null;

          const segmentsAlongWall = subtractIntervals(
            overlap,
            doorCut ? [doorCut] : [],
          );
          for (const segment of segmentsAlongWall) {
            segments.push({
              id: `${room.id}-${other.id}-${wall.key}-${segment.start}-${segment.end}`,
              orientation: "horizontal",
              centerX: (segment.start + segment.end) / 2,
              centerZ: wall.y,
              length: segment.end - segment.start,
              color: room.wallColor,
              shading: room.shading,
            });
          }
        }

        const exposedSegments = subtractIntervals(
          wall.interval,
          overlappingCuts,
        );
        for (const segment of exposedSegments) {
          segments.push({
            id: `${room.id}-outer-${wall.key}-${segment.start}-${segment.end}`,
            orientation: "horizontal",
            centerX: (segment.start + segment.end) / 2,
            centerZ: wall.y,
            length: segment.end - segment.start,
            color: room.wallColor,
            shading: room.shading,
          });
        }
      }

      for (const wall of verticalWalls) {
        const overlappingCuts: AxisInterval[] = [];

        for (const other of rooms) {
          if (other.id === room.id) continue;

          const touching =
            (wall.key === "left" && other.x + other.width === wall.x) ||
            (wall.key === "right" && other.x === wall.x);
          if (!touching) continue;

          const overlap = overlapInterval(
            wall.interval.start,
            wall.interval.end,
            other.y,
            other.y + other.length,
          );
          if (!overlap) continue;

          overlappingCuts.push(overlap);

          if (!wallOwner(room.id, other.id)) continue;

          const door = getSharedDoor(doorOpenings, room.id, other.id);
          const doorCut =
            door && door.orientation === "vertical"
              ? overlapInterval(
                  overlap.start,
                  overlap.end,
                  door.y - door.width / 2,
                  door.y + door.width / 2,
                )
              : null;

          const segmentsAlongWall = subtractIntervals(
            overlap,
            doorCut ? [doorCut] : [],
          );
          for (const segment of segmentsAlongWall) {
            segments.push({
              id: `${room.id}-${other.id}-${wall.key}-${segment.start}-${segment.end}`,
              orientation: "vertical",
              centerX: wall.x,
              centerZ: (segment.start + segment.end) / 2,
              length: segment.end - segment.start,
              color: room.wallColor,
              shading: room.shading,
            });
          }
        }

        const exposedSegments = subtractIntervals(
          wall.interval,
          overlappingCuts,
        );
        for (const segment of exposedSegments) {
          segments.push({
            id: `${room.id}-outer-${wall.key}-${segment.start}-${segment.end}`,
            orientation: "vertical",
            centerX: wall.x,
            centerZ: (segment.start + segment.end) / 2,
            length: segment.end - segment.start,
            color: room.wallColor,
            shading: room.shading,
          });
        }
      }
    }

    return segments;
  }, [rooms, doorOpenings]);

  return (
    <group>
      {rooms.map((room) => {
        const floorMaterial = createFloorMaterial(
          room.colorScheme,
          room.shading,
        );
        const floorShape = getFloorShape(room);

        return (
          <mesh
            key={`floor-${room.id}`}
            receiveShadow
            rotation={[Math.PI / 2, 0, 0]}
            position={[room.x, 0, room.y]}
          >
            <shapeGeometry args={[floorShape]} />
            <primitive object={floorMaterial} attach="material" />
          </mesh>
        );
      })}

      {wallSegments.map((segment) => {
        const wallMaterial = createWallMaterial(segment.color, segment.shading);

        return (
          <mesh
            key={segment.id}
            position={[segment.centerX, WALL_HEIGHT / 2, segment.centerZ]}
            castShadow={false}
            receiveShadow={false}
          >
            <boxGeometry
              args={
                segment.orientation === "horizontal"
                  ? [segment.length, WALL_HEIGHT, WALL_THICKNESS]
                  : [WALL_THICKNESS, WALL_HEIGHT, segment.length]
              }
            />
            <primitive object={wallMaterial} attach="material" />
          </mesh>
        );
      })}

      {doorOpenings.map((door) => {
        const roomA = roomMap.get(door.roomAId);
        if (!roomA) return null;

        return (
          <mesh
            key={`door-${door.id}`}
            position={[door.x, 2, door.y]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <planeGeometry
              args={
                door.orientation === "horizontal"
                  ? [door.width, WALL_THICKNESS]
                  : [WALL_THICKNESS, door.width]
              }
            />
            <meshBasicMaterial
              color="#f59e0b"
              opacity={0.65}
              transparent
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};
