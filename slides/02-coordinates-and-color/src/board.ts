const cellsPerSide = 10;
const totalCells = cellsPerSide * cellsPerSide;
const board = document.querySelector<HTMLCanvasElement>("#board")!;
const context = board.getContext("2d")!;
const pulses = document.getElementById("cell-pulses")!;
const cellInterval = 60;
const pulseDuration = 210;
let filled = 0;
let frame = 0;
export const corners = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;
let visibleCorners = 0;

export function showCorners(count: number) {
  if (visibleCorners === count) return;
  visibleCorners = count;
  paintBoard();
}

export function isGridFilled() {
  return filled === totalCells;
}

function paintBoard() {
  const size = board.width;
  const cellSize = size / cellsPerSide;
  context.clearRect(0, 0, size, size);
  context.fillStyle = "#f00";
  if (filled === totalCells) {
    context.fillRect(0, 0, size, size);
    return;
  }
  for (let index = 0; index < filled; index++) {
    const column = index % cellsPerSide;
    const row = cellsPerSide - 1 - Math.floor(index / cellsPerSide);
    context.fillRect(column * cellSize, row * cellSize, cellSize, cellSize);
  }
  for (const [u, v] of corners.slice(0, visibleCorners)) {
    context.fillStyle = `rgb(${u * 255} ${v * 255} 0)`;
    context.fillRect(u * (size - cellSize), (1 - v) * (size - cellSize), cellSize, cellSize);
  }
  context.strokeStyle = getComputedStyle(board).getPropertyValue("--grid").trim();
  context.beginPath();
  for (let cell = 1; cell < cellsPerSide; cell++) {
    const position = Math.floor(cell * cellSize) + 0.5;
    context.moveTo(position, 0);
    context.lineTo(position, size);
    context.moveTo(0, position);
    context.lineTo(size, position);
  }
  context.stroke();
}

export function startGridFill() {
  if (filled) return;
  const start = performance.now();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tick(now: number) {
    const count = reducedMotion ? totalCells : Math.min(totalCells, 1 + Math.floor((now - start) / cellInterval));
    if (count !== filled) {
      for (let cell = Math.max(2, filled + 1); !reducedMotion && cell <= count; cell++) {
        const age = now - start - (cell - 1) * cellInterval;
        if (age >= pulseDuration) continue;
        const pulse = document.createElement("span");
        pulse.textContent = "+1";
        pulses.append(pulse);
        const motion = pulse.animate([
          { opacity: 0, transform: "translateY(.55em)" },
          { opacity: 1, offset: 0.18 },
          { opacity: 0, transform: "translateY(-3em)" },
        ], { duration: pulseDuration, delay: -age });
        motion.onfinish = () => pulse.remove();
      }
      filled = count;
      paintBoard();
    }
    if (filled < totalCells) frame = requestAnimationFrame(tick);
  }
  tick(start);
}

export function resetGridFill() {
  if (!filled) return false;
  cancelAnimationFrame(frame);
  pulses.replaceChildren();
  filled = 0;
  paintBoard();
  return true;
}

new ResizeObserver(([entry]) => {
  const size = Math.max(1, Math.round(entry.contentRect.width * devicePixelRatio));
  board.width = board.height = size;
  paintBoard();
}).observe(board);
