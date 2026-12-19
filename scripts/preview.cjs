// Render an unmarked, centered 4:3 crop for visual inspection. Never modify the source.
const sharp = require('sharp');
const fs = require('node:fs');
async function preview() {
  const [src, dest] = process.argv.slice(2);
  if (!src || !dest?.endsWith('.png')) throw Error('node preview.cjs 16x9.png preview.png');
  const input = sharp(src).rotate();
  const {width:w, height:h, orientation} = await input.metadata();
  if (orientation >= 5 || Math.abs(w - h * 16/9) > 1.5)
    throw Error('请先导出方向正确的 16:9 横版。');
  const unit = Math.floor(h/3);
  const width = 4*unit, height = 3*unit;
  const left = Math.floor((w-width)/2), top = Math.floor((h-height)/2);
  const result = await input.extract({left,top,width,height}).png().toBuffer();
  fs.writeFileSync(dest, result, {flag:'wx'});
  console.log(JSON.stringify({width,height,left,top,rightExclusive:left+width,
    suggestedTextX:[Math.ceil(w*.15),Math.floor(w*.85)]}));
}
preview().catch(err=>{ console.error(err.message);process.exitCode=1; });
