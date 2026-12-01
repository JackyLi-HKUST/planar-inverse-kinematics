// One silhouette for the canvas models and the SVG activities.
window.ArmDrawing = (() => {
  const style = getComputedStyle(document.documentElement);
  const tone = name => style.getPropertyValue('--' + name).trim();
  const colours = [tone('link-one'), tone('link-two')];
  const metal = tone('arm-metal'), ivory = tone('arm-inlay');
  const mix = (a,b,t) => ({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  function canvas(ctx, base, elbow, end, width, drawTool) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    function stroke(a,b,w,colour) {
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
      ctx.lineWidth=w; ctx.strokeStyle=colour; ctx.stroke();
    }
    function disc(p,r,colour) {
      ctx.fillStyle=colour; ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fill();
    }
    ctx.fillStyle=metal;
    ctx.beginPath();ctx.roundRect(base.x-width,base.y+width*.55,width*2,width*.38,width*.12);ctx.fill();
    for (const [a,b,w,c] of [[base,elbow,width,colours[0]],[elbow,end,width*.75,colours[1]]]) {
      stroke(a,b,w,c);
      stroke(mix(a,b,.2),mix(a,b,.76),w*.15,ivory);
    }
    for (const [p,r] of [[base,width*.74],[elbow,width*.63]]) {
      disc(p,r,metal); disc(p,r*.8,ivory); disc(p,r*.31,metal);
    }
    // The grasp point lies between the tips of the two jaws.
    ctx.translate(end.x,end.y); ctx.rotate(Math.atan2(end.y-elbow.y,end.x-elbow.x));ctx.scale(width,width);
    if (drawTool) drawTool(ctx);
    else for (const sign of [-1,1]) {
      ctx.beginPath();ctx.moveTo(-.85,0);ctx.lineTo(-.43,sign*.40);ctx.lineTo(.12,sign*.40);
      ctx.lineWidth=.19;ctx.strokeStyle=metal;ctx.stroke();
    }
    ctx.restore();
  }
  function inlays(lines, width) {
    const marks=lines.map(line=>{
      const mark=document.createElementNS('http://www.w3.org/2000/svg','line');
      mark.setAttribute('class','arm-inlay');mark.setAttribute('stroke-width',width);
      line.after(mark);return mark;
    });
    return points => marks.forEach((mark,i)=>{
      const a=mix(points[i],points[i+1],.2), b=mix(points[i],points[i+1],.76);
      mark.setAttribute('x1',a.x);mark.setAttribute('y1',-a.y);
      mark.setAttribute('x2',b.x);mark.setAttribute('y2',-b.y);
    });
  }
  return {canvas,inlays};
})();
