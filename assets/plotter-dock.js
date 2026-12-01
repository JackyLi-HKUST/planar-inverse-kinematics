// In board coordinates a wall is a line segment with round end caps.
window.PlotterDock = (() => {
  const point = (x, y) => ({ x, y });
  const wall = (a, b, radius) => ({ a, b, radius });
  const fish = point(-3.6, -1.45), basket = point(2.85, -.18), home = point(-3, .5);
  const turn = point(0, 4.7), payloadRadius = .28;
  function fromInk(ink, transform, fallback) {
    // The print store writes M x -y L x -y for each drawn segment.
    const tokens = (ink || fallback).trim().split(/\s+/);
    const segments = [];
    for (let i = 0; i + 5 < tokens.length; i += 6) {
      if (tokens[i] !== 'M' || tokens[i + 3] !== 'L') continue;
      const a = transform(Number(tokens[i+1]), -Number(tokens[i+2]));
      const b = transform(Number(tokens[i+4]), -Number(tokens[i+5]));
      if ([a.x,a.y,b.x,b.y].every(Number.isFinite)) segments.push(wall(a, b, .11));
    }
    return segments;
  }
  function builtDock(collection) {
    return [
      { ...wall(point(3.6,-.68),point(4.94,-.18),.11), gangway: true },
      ...fromInk(collection[3], (x,y) => point(1.375+1.1125*x, -1.53+1.7*y), 'M -2 .5 L -2 -.5 M 2 -.5 L 2 .5'),
      ...fromInk(collection[4], x => point(1.375+(x-3.3)*4.45/1.4, -.68), 'M 2.6 0 L 4 0')
    ];
  }
  // Both gulls have a visible circular keep-clear zone. Their poses stay fixed during a run.
  const hazards = [
    { ...wall(point(-2.75,-1.53),point(-2.1,-1.58),.07), net: true },
    { x: 1.6, y: 3, radius: .32, bird: 'flying' },
    { x: 1.52, y: -.28, radius: .28, bird: 'perched' }
  ];
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  function project(p,a,b) {
    const x=b.x-a.x, y=b.y-a.y;
    const t = x || y ? Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y))) : 0;
    return point(a.x+t*x,a.y+t*y);
  }
  // Return the point on the moving segment nearest the obstacle and their separation.
  function nearest(a,b,c,d) {
    const ux=b.x-a.x, uy=b.y-a.y, vx=d.x-c.x, vy=d.y-c.y;
    const dx=c.x-a.x, dy=c.y-a.y, det=ux*vy-uy*vx;
    if (Math.abs(det)>1e-12) {
      const t=(dx*vy-dy*vx)/det, u=(dx*uy-dy*ux)/det;
      if (t>=0 && t<=1 && u>=0 && u<=1) return { at:point(a.x+t*ux,a.y+t*uy), gap:0 };
    }
    const pairs=[[a,project(a,c,d)],[b,project(b,c,d)],[project(c,a,b),c],[project(d,a,b),d]];
    let best={gap:Infinity};
    for (const [at,other] of pairs) {
      const gap=distance(at,other);
      if (gap<best.gap) best={at,gap};
    }
    return best;
  }
  return { wall, fish, basket, home, turn, payloadRadius, hazards, builtDock, nearest };
})();
