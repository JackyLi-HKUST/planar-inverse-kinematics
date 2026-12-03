// All drawing and name handling stay in the browser, including CJK lettering.
window.createCourseCertificate = async function (name, completedAt) {
  const {PDFDocument, StandardFonts, rgb} = window.PDFLib;
  const doc = await PDFDocument.create();
  doc.setTitle('The Geometry of Reaching | Certificate of Completion');
  doc.setAuthor('Li Chun Kit');
  doc.setSubject('Math 3900 Project Website');
  const page = doc.addPage([841.89, 595.28]); // A4 landscape, in PDF points.
  const height = page.getHeight();
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const ink = rgb(.11,.19,.22), teal = rgb(.16,.40,.39), grey = rgb(.36,.43,.45);
  const pale = rgb(.78,.84,.80), paper = rgb(.99,.985,.96), orange = rgb(.70,.41,.20);
  function line(x1, y1, x2, y2, color, thickness = 1, dashArray) {
    page.drawLine({start:{x:x1,y:height-y1},end:{x:x2,y:height-y2},color,thickness,dashArray});
  }
  function text(value, x, baseline, size, font = sans, color = ink) {
    page.drawText(value, {x,y:height-baseline,size,font,color});
  }
  function circle(x, y, size, borderColor, color, borderWidth = 1) {
    page.drawCircle({x,y:height-y,size,borderColor,color,borderWidth});
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const family = '"PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", system-ui, sans-serif';
  // Rasterize Unicode runs with installed fonts; the PDF viewer needs no CJK fonts.
  async function unicode(value, x, baseline, size, color = '#263c3c') {
    const scale = 4;
    ctx.font = size + 'px ' + family;
    canvas.width = Math.ceil((ctx.measureText(value).width + 8) * scale);
    canvas.height = Math.ceil((size * 1.8 + 8) * scale);
    ctx.scale(scale,scale);
    ctx.font = size + 'px ' + family;
    ctx.fillStyle = color;
    const ascent = size * 1.22 + 2;
    ctx.fillText(value, 4, ascent);
    const image = await doc.embedPng(canvas.toDataURL('image/png'));
    page.drawImage(image, {x:x-4, y:height-baseline + ascent-canvas.height/scale, width:canvas.width/scale, height:canvas.height/scale});
  }

  page.drawRectangle({x:0,y:0,width:page.getWidth(),height,color:paper});
  page.drawRectangle({x:22,y:22,width:page.getWidth()-44,height:height-44,borderColor:pale,borderWidth:.8});
  text('Math 3900 Project Website', 54, 61, 15, bold, teal);
  line(54,80,788,80,pale);

  text('Certificate of Completion',54,148,42,serif);
  await unicode('學習完成證書',56,180,18);
  // Draw both intersections of the two elbow circles, to scale.
  const ox=639, tx=722, cy=158, r1=56, r2=46;
  const offset=(r1*r1-r2*r2+(tx-ox)**2)/(2*(tx-ox));
  const ex=ox+offset, dy=Math.sqrt(r1*r1-offset*offset);
  circle(ox,cy,r1,pale); circle(tx,cy,r2,pale);
  line(ox,cy,ex,cy+dy,grey,1,[3,3]); line(ex,cy+dy,tx,cy,grey,1,[3,3]);
  line(ox,cy,ex,cy-dy,teal,2.4); line(ex,cy-dy,tx,cy,orange,2.4);
  for (const [x,y] of [[ox,cy],[ex,cy-dy],[tx,cy],[ex,cy+dy]]) circle(x,y,3.6,teal,paper);
  text('O',ox-14,cy+12,9,sans,grey); text('T',tx+8,cy+12,9,sans,grey);

  text('Presented to',56,245,14,sans,grey);
  await unicode('頒予',143,245,12);
  let vectorName = true;
  try { serif.encodeText(name); } catch { vectorName = false; }
  function width(value) {
    if (vectorName) return serif.widthOfTextAtSize(value,36);
    ctx.font = '36px ' + family;
    return ctx.measureText(value).width;
  }
  let lines=[name];
  const maxWidth=721;
  if (width(name)>maxWidth*1.45) {
    const chars=Array.from(name);
    const middle=Math.ceil(chars.length/2);
    let cut=middle;
    for (let d=0;d<Math.ceil(chars.length/6);d++) {
      if (chars[middle+d]===' ') {cut=middle+d;break;}
      if (chars[middle-d]===' ') {cut=middle-d;break;}
    }
    lines=[chars.slice(0,cut).join('').trim(),chars.slice(cut).join('').trim()];
  }
  const nameSize=Math.min(36,36*maxWidth/Math.max(1,...lines.map(width)),lines.length===2?28:36);
  for (const [i,value] of lines.entries()) {
    const baseline=lines.length===1?303:280+i*35;
    if (vectorName) text(value,55,baseline,nameSize,serif);
    else await unicode(value,55,baseline,nameSize);
  }
  line(55,337,788,337,pale);
  text('for completing the learning activities, both games and the exam in',56,373,14,sans,grey);
  text('The Geometry of Reaching',54,410,31,serif);
  await unicode('已完成「伸手可及的幾何」的學習活動、兩個遊戲及測驗。',56,438,13);
  line(54,477,788,477,pale);
  text('Date completed',56,505,11,sans,grey);
  await unicode('完成日期',143,505,10);
  text(new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric'}).format(completedAt),56,536,17);
  text('Project author',558,505,11,sans,grey);
  await unicode('專題作者',638,505,10);
  text('Li Chun Kit',557,536,23,serif);
  return new Blob([await doc.save()], {type:'application/pdf'});
};
