// Editable animation master. Call IKTitle.draw(ctx, seconds) on a 640 × 350 canvas,
// or scale the context uniformly for export. Uses the site's two-link solver and renderer.
window.IKTitle = (() => {
  const K = window.Kinematics;
  const penBase = {x:116, y:255};
  const clampBase = {x:558, y:268};
  const point = (x, y) => ({x, y});
  const penHome = point(218, 76);
  const clampHome = point(500, 179);
  const pickup = point(441, 139);
  const placement = point(392, 179);
  const jawLength = 19, pinRadius = 3.6;
  const closed = 2 * Math.asin(pinRadius / jawLength);
  const open = K.toRadians(58);
  const mix = (a, b, u) => a + (b - a) * u;
  const between = (a, b, u) => point(mix(a.x, b.x, u), mix(a.y, b.y, u));
  const fraction = (t, start, end) => K.clamp((t-start)/(end-start), 0, 1);
  const ease = u => u*u*(3-2*u);
  const travel = (t, start, end) => ease(fraction(t, start, end));

  function solve(base, tip, l1, l2, branch) {
    const pose = K.inverse(tip.x-base.x, base.y-tip.y, l1, l2).solutions[branch];
    return { elbow:point(base.x+pose.elbow.x, base.y-pose.elbow.y),
      direction:-(pose.theta1+pose.theta2), shoulder:-pose.theta1, bend:pose.theta2 };
  }
  function clampPose(target, opening) {
    // The solver targets the midpoint of the two jaw tips. The rigid forearm ends
    // at the jaw hinge, one projected finger length behind that midpoint.
    const projection = jawLength * Math.cos(opening/2);
    const pose = solve(clampBase, target, 98, 90 + projection, 0);
    return { ...pose, hinge:point(target.x-projection*Math.cos(pose.direction),
      target.y-projection*Math.sin(pose.direction)) };
  }
  const alignedDirection = clampPose(placement, closed).direction;
  const pickupRotation = clampPose(pickup, closed).direction - alignedDirection;
  function onTile(p, anchor, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    return point(anchor.x+c*p.x-s*p.y, anchor.y+s*p.x+c*p.y);
  }
  const inkI = [
    [point(226,134),point(272,134)], [point(249,134),point(249,224)],
    [point(226,224),point(272,224)]
  ];
  const inkK = [
    [point(-67,-45),point(-67,45)], [point(-23,-45),point(-67,5)],
    [point(-54,-10),point(-20,45)]
  ];
  const timeline = [[.65,1.22],[1.48,2.45],[2.72,3.28],[3.92,4.88],[5.14,5.93],[6.13,6.93]];
  const strokes = [...inkI, ...inkK.map(segment => segment.map(p=>onTile(p,pickup,pickupRotation)))];
  const endTime = 11.1;

  function penTarget(t) {
    let previous = penHome, previousTime = 0;
    for (let i=0;i<strokes.length;i++) {
      const [a,b] = strokes[i], [start,end] = timeline[i];
      if (t<start) return between(previous, a, travel(t,previousTime,start));
      if (t<=end) return between(a,b,travel(t,start,end));
      previous = b; previousTime = end;
    }
    return between(previous,penHome,travel(t,previousTime,7.95));
  }

  function frame(t) {
    const pen = penTarget(t);
    const carry = travel(t,8.15,9.55);
    const target = between(pickup,placement,carry);
    // A shallow arc lifts the slug away from its starting position during transport.
    target.y -= 13*Math.sin(Math.PI*carry);
    const opening = open + (closed-open)*travel(t,7.75,8.15)
      + (open-closed)*travel(t,9.55,10.0);
    const grip = t<7.75 ? between(clampHome,pickup,travel(t,6.98,7.75))
      : t>10.0 ? between(placement,clampHome,travel(t,10.0,10.9)) : target;
    const clamp = clampPose(grip,opening);
    const rotation = t<8.15 ? pickupRotation : t>=9.55 ? 0 : clamp.direction-alignedDirection;
    return { pen, writer:solve(penBase,pen,174,185,1), clamp, grip, opening,
      anchor:target, rotation, progress:timeline.map(([a,b])=>travel(t,a,b)) };
  }
  const metal='#304953', ink='#1c3039', ochre='#a86628', red='#bd392b';
  function line(ctx,a,b,color,width) {
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function disc(ctx,p,r,color) {
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
  }
  function paper(ctx,x,y,w,h) {
    ctx.beginPath();ctx.roundRect(x,y,w,h,3);ctx.fillStyle='#fdfcf9';ctx.fill();
    ctx.strokeStyle='#d8dcd9';ctx.lineWidth=1;ctx.stroke();
  }
  function letter(ctx,segments,progress) {
    ctx.lineCap='butt';
    segments.forEach(([a,b],i)=>{
      if (progress[i]>0) line(ctx,a,between(a,b,progress[i]),ink,7);
    });
  }
  function nib(ctx) {
    ctx.beginPath();ctx.moveTo(-.45,-.29);ctx.lineTo(.12,-.3);ctx.lineTo(.8,0);
    ctx.lineTo(.12,.30);ctx.lineTo(-.45,.29);ctx.closePath();
    ctx.fillStyle=metal;ctx.fill();
    line(ctx,point(.10,0),point(.57,0),'#f7efdb',.10);
  }
  function fingers(ctx,opening) {
    const length=jawLength/12;
    ctx.lineCap='round';
    for (const s of [-1,1]) {
      line(ctx,point(0,0),point(length*Math.cos(opening/2),s*length*Math.sin(opening/2)),metal,.24);
    }
    ctx.beginPath();ctx.arc(0,0,.81,-opening/2,opening/2);ctx.lineWidth=.09;ctx.strokeStyle=red;ctx.stroke();
    disc(ctx,point(0,0),.32,metal);disc(ctx,point(0,0),.14,'#f7efdb');
  }
  function draw(ctx,seconds) {
    const f=frame(seconds);
    ctx.save();
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,640,350);
    // A single registration line makes the final common baseline visible.
    ctx.setLineDash([2,5]);
    line(ctx,point(173,224),point(446,224),'#c4cecc',1);
    ctx.setLineDash([]);
    paper(ctx,203,120,92,118);
    letter(ctx,inkI,f.progress.slice(0,3));
    ctx.save();ctx.translate(f.anchor.x,f.anchor.y);ctx.rotate(f.rotation);
    paper(ctx,-92,-59,91,118);
    letter(ctx,inkK,f.progress.slice(3));
    disc(ctx,point(0,0),pinRadius,red);
    ctx.restore();

    const a=f.writer;
    const nibLength = 14 * .8;
    const mount=point(f.pen.x-nibLength*Math.cos(a.direction),f.pen.y-nibLength*Math.sin(a.direction));
    window.ArmDrawing.canvas(ctx,penBase,a.elbow,mount,14,nib);
    ctx.save();
    ctx.translate(a.elbow.x,a.elbow.y);
    const ext=point(33*Math.cos(a.shoulder),33*Math.sin(a.shoulder));
    ctx.setLineDash([2,3]);line(ctx,point(0,0),ext,'#8a999c',1.15);ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(0,0,19,a.shoulder,a.direction,a.bend>0);
    ctx.strokeStyle='#567984';ctx.lineWidth=1.5;ctx.stroke();
    ctx.restore();
    window.ArmDrawing.canvas(ctx,clampBase,f.clamp.elbow,f.clamp.hinge,12,c=>fingers(c,f.opening));

    line(ctx,point(27,301),point(613,301),'#e0e4e4',1);
    ctx.font='21px Georgia, serif'; ctx.textBaseline='middle';
    ctx.fillStyle=metal;ctx.fillText('θ₂ = '+Math.round(K.toDegrees(a.bend)).toString().replace('-','−')+'°',32,326);
    ctx.fillStyle=ochre;ctx.textAlign='right';ctx.fillText('γ = '+Math.round(K.toDegrees(f.opening))+'°',608,326);
    ctx.restore();
  }
  return {draw,frame,endTime,width:640,height:350};
})();
