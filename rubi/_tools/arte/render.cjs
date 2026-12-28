// Paso 1: cada símbolo de anaquel.svg a PNG. node rubi/_tools/arte/render.cjs CARPETA (requiere Playwright)
const {chromium}=require('playwright'),fs=require('fs');const R=require('path').resolve(__dirname,'../..')+'/', SAL=process.argv[2];
(async()=>{let s=fs.readFileSync(__dirname+'/anaquel.svg','utf8');
const n=await chromium.launch(),p=await n.newPage();const f=fs.readFileSync(R+'fonts/figtree-700.woff2').toString('base64');
fs.mkdirSync(SAL,{recursive:true});
await p.setContent(`<style>@font-face{font-family:Figtree;font-weight:700;src:url(data:font/woff2;base64,${f})}body{margin:0}#x{position:absolute;top:0;left:0}</style><div style="position:absolute;left:-9999px">${s}</div><svg id="x"></svg>`);await p.evaluate(()=>document.fonts.load('700 12px Figtree'));
const ids=[...s.matchAll(/<symbol id="([^"]+)" viewBox="0 0 ([\d.]+) ([\d.]+)"/g)].map(m=>[m[1],+m[2],+m[3]]).filter(([i])=>!/^(tramo|corto|fondo)/.test(i));
const med={};for(const[i,w,h]of ids){const H=i==='calle'?620:/^pasillo|surtido/.test(i)?400:/camioneta|mostrador|cajas|tienda|chat|libreta/.test(i)?440:300,k=H/h,W=Math.ceil(w*k);await p.setViewportSize({width:W+16,height:H+16});
await p.evaluate(([i,W,H])=>{const x=document.querySelector('#x');x.setAttribute('width',W+16);x.setAttribute('height',H+16);x.innerHTML=`<use href="#${i}" x="8" y="8" width="${W}" height="${H}"/>`},[i,W,H]);
await p.screenshot({path:`${SAL}/${i}.png`,omitBackground:true})}
console.log(ids.length,ids.map(x=>x[0]).join(' '));await n.close()})()
