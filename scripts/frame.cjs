// Render only the landscape or portrait frame specification, never read or modify a cover.
const fs = require('node:fs');
const {spawnSync} = require('node:child_process');
const args = process.argv.slice(2);
const portrait = args[0] === '--portrait';
const bili = args[0] === '--bili';
if (portrait || bili) args.shift();
const [kind, dest, series, topic, issue=''] = args;
const [width,height] = portrait ? [1080,1440] : [1920,1080];
if (!['1','2','3'].includes(kind) || !dest?.endsWith('.png') || !series || !topic || (issue && !/^\d+$/.test(issue))) {
  console.error('node frame.cjs [--portrait|--bili] 1|2|3 layout.png 栏目名 分题 [数字期号]');
  process.exit(2);
}
if (fs.existsSync(dest)) throw Error('Choose an unused output path');
const esc = t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const orange='#ff7000', ink='#0b0b0b', red='#e00000', light='#fff8ed', film=kind==='2';
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">';
function box(x,y,w,h,c,r=0){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'}
function bar(x,y,c) {
  for(let i=0;i<5;i++){
    const left=x+i*21, ht=12+11*i;
    svg+='<path fill="'+c+'" d="M'+left+' '+y+'h16l'+ht*.24+' -'+ht+'h-16Z"/>';
  }
}
function label(t,x,y,base,width,c,bold=true,tracking=0) {
  const gap=Math.min(tracking, Math.max(0,width/[...t].length-base));
  const size=Math.min(base,width/[...t].length-gap);
  svg+='<text x="'+x+'" y="'+(y+size*.38)+'" fill="'+c+'" font-size="'+size+'" font-weight="'+(bold?700:400)+'" letter-spacing="'+gap+'" font-family="Noto Sans CJK SC, Microsoft YaHei, sans-serif">'+esc(t)+'</text>';
  return Math.min(width,[...t].length*(size+gap));
}
function no(x,y,w,h,c){
  const digits=Math.max(2,issue.length);
  const dw=w*digits/(digits+1.36), nw=w-dw;
  for (const [txt,xx,ww,hh] of [['NO.',x,nw,h*.56],[issue,x+nw,dw,h]]) {
    const sw=txt==='NO.'?1.73:issue.length*.556;
    svg+='<text transform="translate('+xx+' '+(y+hh*.34)+') scale('+(ww/(100*sw))+' '+hh/100+')" fill="'+c+'" font-family="Liberation Sans,Arial,sans-serif" font-style="italic" font-size="100" font-weight="900" stroke="'+c+'" stroke-width="2.4">'+txt+'</text>';
  }
}
const paper=kind==='1'?'#ffc000':'#fff6e9';
box(0,0,width,height,film?orange:paper);
// Keep a flat neutral aperture with no preferred lighting, subject or title placement.
if (bili && !film) {
  // The side margins are scenery. Keep the masthead and issue inside the crop.
  box(8,8,1904,1064,'#898989');
  const sw=Math.min(520,[...series].length*43);
  const tw=sw+(issue?305:128);
  const x=(width-tw)/2;
  box(x,-24,tw,94,paper,23);
  svg+='<g transform="translate('+(x+24)+' 52) scale(.8)">';
  bar(0,0,red);
  svg+='</g>';
  label(series,x+118,35,42,sw,ink);
  if(issue) {
    box(x+sw+136,12,2,46,ink);
    no(x+sw+151,35,132,68,red);
  }
} else if (portrait && !film) {
  box(14,14,1052,1412,'#898989');
  const sw=Math.min(430,[...series].length*44);
  const tabWidth=sw+(issue?313:136);
  const start=(width-tabWidth)/2;
  box(start,-28,tabWidth,122,paper,25);
  svg+='<g transform="translate('+(start+22)+' 69) scale(.76)">';
  bar(0,0,red);
  svg+='</g>';
  label(series,start+110,47,44,sw,ink);
  if(issue){
    box(start+sw+129,19,2,56,ink);
    no(start+sw+148,47,139,80,red);
  }
} else if (portrait) {
  box(21,0,1038,48,ink); box(21,1392,1038,48,ink);
  box(21,52,1038,1336,'#898989');
  for(let i=0;i<15;i++){
    const x=48+68*i;
    box(x,13,32,22,light,5);
    if(!issue || i<11 || i===14) box(x,1405,32,22,light,5);
  }
  svg+='<g transform="translate(273 143) scale(.9)">';
  bar(0,0,orange);
  svg+='</g>';
  box(393,73,3,77,orange);
  label(series,419,90,41,404,'#ffffff');
  label(topic,419,135,31,404,orange,true,10);
  if(issue){
    svg+='<path fill="'+orange+'" d="M792 1374h193l-22 66H770Z"/>';
    no(801,1407,157,60,ink);
  }
} else if (!film) {
  box(27,27,1866,928,'#898989');
  bar(45,1046,red);
  const end=issue?1620:1874;
  const divider=173+label(series,173,1017,50,Math.min(655,(end-173)*.45),ink,true)+28;
  box(divider,982,3,70,ink);
  const right=divider+33+label(topic,divider+33,1017,39,end-divider-123,ink,false,18);
  box(right+25,1016,end-right-25,3,ink);
  if(issue) no(1645,1016,218,125,red);
} else {
  box(39,0,1842,55,ink); box(39,1022,1842,58,ink);
  box(39,59,1842,959,'#898989');
  for(let i=0;i<21;i++){
    const x=74+87*i;
    box(x,14,39,26,light,6);
    if (!issue || (bili ? i<15 || i>17 : i<17 || i===20)) box(x,1036,39,26,light,6);
  }
  if (bili) svg+='<g transform="translate(200 0)">';
  bar(98,155,orange); box(234,78,3,78,orange);
  label(series,252,96,41,488,'#ffffff');
  label(topic,252,143,30,488,orange,true,14);
  if (bili) svg+='</g>';
  if (issue) {
    if (bili) svg+='<g transform="translate(-200 0)">';
    svg+='<path fill="'+orange+'" d="M1554 1002h256l-28 77h-256Z"/>';
    no(1562,1040,207,71,ink);
    if (bili) svg+='</g>';
  }
}
svg+='</svg>';
async function main() {
  let sharp;
  try { sharp=require('sharp'); } catch {}
  if (sharp) return sharp(Buffer.from(svg)).png().toFile(dest);
  const proc=spawnSync('inkscape',['--pipe','--export-type=png','--export-filename='+dest],{input:svg});
  if (proc.error || proc.status) throw Error('Install sharp or Inkscape, or use the written frame specification.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
