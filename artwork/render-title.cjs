// Optional rebuild: with Playwright (Chromium) and FFmpeg on your machine, run
// node artwork/render-title.cjs from the site directory. The website itself is build-free.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pipeline } = require('node:stream/promises');

async function render() {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  let encoder;
  const temporaryMovie = path.join(root, 'assets', 'ik-title.tmp-' + process.pid + '.mp4');
  try {
    const page = await browser.newPage();
    await page.setContent('<canvas width="1280" height="700"></canvas>');
    await page.addStyleTag({ path: path.join(root, 'assets/styles.css') });
    for (const file of ['assets/kinematics.js', 'assets/arm-drawing.js', 'artwork/ik-title.js']) {
      await page.addScriptTag({ path: path.join(root, file) });
    }
    const seconds = await page.evaluate(() => {
      document.querySelector('canvas').getContext('2d').scale(2, 2);
      return IKTitle.endTime;
    });
    const fps = 30;
    const last = Math.ceil(seconds * fps);
    let poster;
    async function* frames() {
      for (let i = 0; i <= last; i++) {
        const image = await page.evaluate(t => {
          const canvas = document.querySelector('canvas');
          IKTitle.draw(canvas.getContext('2d'), t);
          return canvas.toDataURL('image/png').split(',')[1];
        }, i / fps);
        const png = Buffer.from(image, 'base64');
        if (i === last) poster = png;
        yield png;
      }
    }
    const codec = process.env.H264_ENCODER || 'libx264';
    encoder = spawn(process.env.FFMPEG_PATH || 'ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe',
      '-framerate', String(fps), '-vcodec', 'png', '-i', 'pipe:0', '-an', '-c:v', codec,
      ...(codec === 'h264_videotoolbox' ? ['-allow_sw', '1'] : []), '-b:v', '1500k',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', temporaryMovie], { stdio: ['pipe', 'ignore', 'inherit'] });
    const [status] = await Promise.all([once(encoder, 'close'), pipeline(frames(), encoder.stdin)]);
    if (status[0] !== 0) throw new Error('FFmpeg failed to encode the title film.');
    await fs.writeFile(path.join(root, 'assets/ik-title-poster.png'), poster);
    await fs.rename(temporaryMovie, path.join(root, 'assets/ik-title.mp4'));
  } finally {
    if (encoder && encoder.exitCode === null) encoder.kill();
    await browser.close();
    await fs.rm(temporaryMovie, {force:true});
  }
}
render().catch(error => { console.error(error); process.exitCode = 1; });
