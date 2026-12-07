
import { useRef } from 'react';
import { STATUS } from '../util';

export default function PlotMap({
  imageUrl,
  plots,
  selectedId,
  onSelect,
  editable = false,
  onChange,
  onCommit,
  placingPlot,
  onPlaceAt
}) {
  const box = useRef(null);
  const drag = useRef(null);

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

  // Place a selected unpositioned plot by clicking the image.
  const handleMapClick = (e) => {
    if (!editable || !placingPlot) return;

    // Do not place a plot when clicking an existing plot box.
    if (e.target.closest('[data-plot-box]')) return;

    const r = box.current.getBoundingClientRect();

    const w = 3.5;
    const h = 7;

    const clickX = ((e.clientX - r.left) / r.width) * 100;
    const clickY = ((e.clientY - r.top) / r.height) * 100;

    const pos = {
      posX: +clamp(clickX - w / 2, 0, 100 - w).toFixed(2),
      posY: +clamp(clickY - h / 2, 0, 100 - h).toFixed(2),
      posW: w,
      posH: h
    };

    onPlaceAt?.(placingPlot, pos);
  };

  const down = (e, p) => {
    e.stopPropagation();

    onSelect?.(p);

    if (!editable) return;

    const r = box.current.getBoundingClientRect();

    drag.current = {
      id: p.id,
      dx: ((e.clientX - r.left) / r.width) * 100 - p.posX,
      dy: ((e.clientY - r.top) / r.height) * 100 - p.posY,
      w: p.posW,
      h: p.posH,
      last: null
    };

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e) => {
    const d = drag.current;
    if (!d) return;

    const r = box.current.getBoundingClientRect();

    const x = clamp(
      ((e.clientX - r.left) / r.width) * 100 - d.dx,
      0,
      100 - d.w
    );

    const y = clamp(
      ((e.clientY - r.top) / r.height) * 100 - d.dy,
      0,
      100 - d.h
    );

    d.last = {
      posX: +x.toFixed(2),
      posY: +y.toFixed(2),
      posW: d.w,
      posH: d.h
    };

    onChange?.(d.id, d.last);
  };

  const up = () => {
    const d = drag.current;
    drag.current = null;

    if (d?.last) {
      onCommit?.(d.id, d.last);
    }
  };

  return (
    <div
      ref={box}
      onClick={handleMapClick}
      className={`relative w-full select-none overflow-hidden rounded-lg border border-line bg-white ${
        placingPlot ? 'cursor-crosshair' : ''
      }`}
    >
      <img
        src={imageUrl}
        alt="Soma Sai Gardens land layout"
        className="block w-full"
        draggable={false}
      />

      {plots
        .filter(
          (p) =>
            p.posX != null &&
            p.posY != null &&
            p.posW != null &&
            p.posH != null
        )
        .map((p) => {
          const status = STATUS[p.status] || STATUS.AVAILABLE;

          return (
            <div
              key={p.id}
              data-plot-box
              role="button"
              tabIndex={0}
              title={`Plot ${p.plotNumber} - ${status.label}`}
              onPointerDown={(e) => down(e, p)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSelect?.(p);
              }}
              style={{
                left: `${p.posX}%`,
                top: `${p.posY}%`,
                width: `${p.posW}%`,
                height: `${p.posH}%`
              }}
              className={`absolute flex items-center justify-center overflow-hidden border text-[8px] font-bold leading-none text-black sm:text-[10px] ${
                status.box
              } ${
                editable ? 'cursor-move touch-none' : 'cursor-pointer'
              } ${
                selectedId === p.id
                  ? 'z-10 ring-2 ring-ink ring-offset-1'
                  : ''
              }`}
            >
              {p.plotNumber}
            </div>
          );
        })}
    </div>
  );
}
