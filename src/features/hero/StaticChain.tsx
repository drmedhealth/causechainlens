/**
 * 2D stand-in for the 3D chain (no WebGL, scene turned off, or while three.js loads): four
 * linked nodes from line a down to the underlying cause, in flat brand colours.
 */
export function StaticChain() {
  const nodes: readonly [number, number][] = [
    [120, 85],
    [175, 165],
    [230, 245],
    [285, 325],
  ];
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      {nodes.slice(0, -1).map(([x, y], i) => {
        const next = nodes[i + 1] ?? [x, y];
        return (
          <line
            key={`l-${i}`}
            x1={x}
            y1={y}
            x2={next[0]}
            y2={next[1]}
            stroke="rgb(var(--c-electric))"
            strokeWidth="9"
            strokeLinecap="round"
          />
        );
      })}
      {nodes.map(([x, y], i) => {
        const last = i === nodes.length - 1;
        return (
          <g key={`n-${i}`}>
            <circle
              cx={x}
              cy={y}
              r={last ? 40 : 32}
              fill={last ? "rgb(var(--c-sun) / 0.25)" : "rgb(var(--c-electric) / 0.2)"}
            />
            <circle
              cx={x}
              cy={y}
              r={last ? 26 : 21}
              fill={last ? "rgb(var(--c-sun))" : "rgb(var(--c-primary))"}
            />
          </g>
        );
      })}
      <circle cx="202" cy="205" r="11" fill="none" stroke="rgb(var(--c-pop))" strokeWidth="5" />
    </svg>
  );
}
