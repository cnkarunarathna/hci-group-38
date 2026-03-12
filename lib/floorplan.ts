import type { FurnitureItem, RoomNode, DoorOpening } from "@/store/useStore";

export type RoomAttachSide = "top" | "right" | "bottom" | "left";

type ItemAABB = { halfW: number; halfH: number };

export function getItemAABB(item: FurnitureItem): ItemAABB {
  const rad = (item.rotation * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(rad));
  const absSin = Math.abs(Math.sin(rad));
  const hw = (item.width * item.scale) / 2;
  const hd = (item.depth * item.scale) / 2;

  return {
    halfW: hw * absCos + hd * absSin,
    halfH: hw * absSin + hd * absCos,
  };
}

export function isPointInRoom(x: number, y: number, room: RoomNode): boolean {
  const localX = x - room.x;
  const localY = y - room.y;

  if (localX < 0 || localY < 0 || localX > room.width || localY > room.length) {
    return false;
  }

  if (room.shape === "l-shaped") {
    const cutX = room.width / 2;
    const cutY = room.length / 2;
    if (localX > cutX && localY < cutY) {
      return false;
    }
  }

  return true;
}

export function isItemWithinRoom(item: FurnitureItem, room: RoomNode): boolean {
  const { halfW, halfH } = getItemAABB(item);
  return [
    [item.x - halfW, item.y - halfH],
    [item.x + halfW, item.y - halfH],
    [item.x - halfW, item.y + halfH],
    [item.x + halfW, item.y + halfH],
  ].every(([x, y]) => isPointInRoom(x, y, room));
}

export function clampItemToRoom(
  x: number,
  y: number,
  item: FurnitureItem,
  room: RoomNode,
): { x: number; y: number } {
  const { halfW, halfH } = getItemAABB(item);

  let cx = Math.max(room.x + halfW, Math.min(room.x + room.width - halfW, x));
  let cy = Math.max(room.y + halfH, Math.min(room.y + room.length - halfH, y));

  if (room.shape === "l-shaped") {
    const cutX = room.x + room.width / 2;
    const cutY = room.y + room.length / 2;
    if (cx + halfW > cutX && cy - halfH < cutY) {
      const pushLeft = cx + halfW - cutX;
      const pushDown = cutY - (cy - halfH);
      if (pushLeft <= pushDown) {
        cx = cutX - halfW;
      } else {
        cy = cutY + halfH;
      }
    }
  }

  return { x: cx, y: cy };
}

export function clampItemToRooms(
  x: number,
  y: number,
  item: FurnitureItem,
  rooms: RoomNode[],
  preferredRoomId?: string,
): { x: number; y: number } {
  if (rooms.length === 0) {
    return { x, y };
  }

  const orderedRooms = preferredRoomId
    ? [
        ...rooms.filter((room) => room.id === preferredRoomId),
        ...rooms.filter((room) => room.id !== preferredRoomId),
      ]
    : rooms;

  let bestCandidate = { x, y };
  let bestScore = Number.POSITIVE_INFINITY;

  for (const room of orderedRooms) {
    const candidate = clampItemToRoom(x, y, item, room);
    const candidateItem = { ...item, x: candidate.x, y: candidate.y };
    if (!isItemWithinRoom(candidateItem, room)) {
      continue;
    }

    const score = (candidate.x - x) ** 2 + (candidate.y - y) ** 2;
    if (score < bestScore) {
      bestCandidate = candidate;
      bestScore = score;
    }
  }

  return bestCandidate;
}

export function isItemOutOfRoomBounds(
  item: FurnitureItem,
  rooms: RoomNode[],
): boolean {
  return !rooms.some((room) => isItemWithinRoom(item, room));
}

export function getContainingRoomId(
  item: FurnitureItem,
  rooms: RoomNode[],
): string | null {
  const room = rooms.find((candidate) => isItemWithinRoom(item, candidate));
  return room?.id ?? null;
}

export function getFloorPlanBounds(rooms: RoomNode[]) {
  if (rooms.length === 0) {
    return { minX: 0, minY: 0, maxX: 500, maxY: 500, width: 500, height: 500 };
  }

  const minX = Math.min(...rooms.map((room) => room.x));
  const minY = Math.min(...rooms.map((room) => room.y));
  const maxX = Math.max(...rooms.map((room) => room.x + room.width));
  const maxY = Math.max(...rooms.map((room) => room.y + room.length));

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function getRoomRect(room: RoomNode) {
  return {
    left: room.x,
    right: room.x + room.width,
    top: room.y,
    bottom: room.y + room.length,
  };
}

export function roomsShareWall(roomA: RoomNode, roomB: RoomNode): boolean {
  const a = getRoomRect(roomA);
  const b = getRoomRect(roomB);

  const verticalTouch =
    (a.right === b.left || a.left === b.right) &&
    Math.max(a.top, b.top) < Math.min(a.bottom, b.bottom);
  const horizontalTouch =
    (a.bottom === b.top || a.top === b.bottom) &&
    Math.max(a.left, b.left) < Math.min(a.right, b.right);

  return verticalTouch || horizontalTouch;
}

export function getAdjacentRooms(
  roomId: string,
  rooms: RoomNode[],
): RoomNode[] {
  const source = rooms.find((room) => room.id === roomId);
  if (!source) {
    return [];
  }

  return rooms.filter(
    (candidate) => candidate.id !== roomId && roomsShareWall(source, candidate),
  );
}

export function hasDoorBetweenRooms(
  doors: DoorOpening[],
  roomAId: string,
  roomBId: string,
): boolean {
  return doors.some(
    (door) =>
      (door.roomAId === roomAId && door.roomBId === roomBId) ||
      (door.roomAId === roomBId && door.roomBId === roomAId),
  );
}

export function createAdjacentRoom(
  source: RoomNode,
  side: RoomAttachSide,
  id: string,
): RoomNode {
  const nextRoom = {
    id,
    name: `Room ${id.slice(-4)}`,
    x: source.x,
    y: source.y,
    width: source.width,
    length: source.length,
    shape: source.shape === "l-shaped" ? "rectangular" : source.shape,
    colorScheme: source.colorScheme,
    wallColor: source.wallColor,
    shading: source.shading,
  } satisfies RoomNode;

  if (side === "right") {
    nextRoom.x = source.x + source.width;
  } else if (side === "left") {
    nextRoom.x = source.x - nextRoom.width;
  } else if (side === "bottom") {
    nextRoom.y = source.y + source.length;
  } else if (side === "top") {
    nextRoom.y = source.y - nextRoom.length;
  }

  return nextRoom;
}

export function buildDoorBetweenRooms(
  roomA: RoomNode,
  roomB: RoomNode,
  id: string,
  width = 90,
): DoorOpening | null {
  const a = getRoomRect(roomA);
  const b = getRoomRect(roomB);

  if (a.right === b.left || a.left === b.right) {
    const overlapStart = Math.max(a.top, b.top);
    const overlapEnd = Math.min(a.bottom, b.bottom);
    const overlap = overlapEnd - overlapStart;
    if (overlap <= 0) {
      return null;
    }
    const actualWidth = Math.min(width, overlap - 20);
    if (actualWidth <= 20) {
      return null;
    }
    return {
      id,
      roomAId: roomA.id,
      roomBId: roomB.id,
      orientation: "vertical",
      x: a.right === b.left ? a.right : a.left,
      y: overlapStart + overlap / 2,
      width: actualWidth,
    };
  }

  if (a.bottom === b.top || a.top === b.bottom) {
    const overlapStart = Math.max(a.left, b.left);
    const overlapEnd = Math.min(a.right, b.right);
    const overlap = overlapEnd - overlapStart;
    if (overlap <= 0) {
      return null;
    }
    const actualWidth = Math.min(width, overlap - 20);
    if (actualWidth <= 20) {
      return null;
    }
    return {
      id,
      roomAId: roomA.id,
      roomBId: roomB.id,
      orientation: "horizontal",
      x: overlapStart + overlap / 2,
      y: a.bottom === b.top ? a.bottom : a.top,
      width: actualWidth,
    };
  }

  return null;
}
