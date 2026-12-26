// Hairline and jaw boundaries per cut, in the female head atlas coordinate system.
const contours=[
'M128 157 Q145 150 159 166 Q191 159 225 105 Q241 85 264 97 Q298 88 301 167 L282 237 239 276 165 220 134 203Z',
'M464 208 L485 200 502 218 510 190 643 191 623 287 578 327 502 264 467 250Z',
'M816 199 L839 191 849 210 Q880 187 913 138 Q953 114 984 143 L1000 178 988 260 943 321 863 277 820 237Z',
'M1157 219 L1192 207 Q1225 191 1259 141 Q1329 125 1340 173 L1336 267 1273 333 1198 290 1161 260Z',
'M1514 192 L1544 207 1553 181 1676 186 1674 257 1623 322 1557 297 1510 249Z',
'M104 662 L149 665 Q182 659 219 601 Q243 573 279 602 L288 653 268 730 221 779 143 740 103 695Z',
'M449 663 L492 660 Q519 635 553 594 Q621 565 631 652 L603 746 563 777 489 720 451 697Z',
'M789 648 Q840 627 878 566 Q915 539 959 566 L977 637 949 701 910 741 837 701Z',
'M1142 667 L1178 643 Q1233 631 1259 579 Q1300 557 1323 602 L1315 707 1261 760 1188 725Z',
'M1509 640 L1546 644 Q1569 642 1611 578 Q1680 547 1688 628 L1662 705 1628 754 1541 708 1511 682Z'
];
const hairNames=['ลอนยาว','บ๊อบหน้าม้า','หางม้าสูง','มวยสูง','ตรงหน้าม้า','พิกซี่','มวยคู่','เปียข้าง','บ๊อบลอน','ครึ่งหัวผูกโบ'];
const maleHairNames=['สลิคแบ็คเรียบหรู','หน้าม้าเกาหลี','ปัดข้างคอมม่า','แสกกลางลอนเซอร์','สกินเฟดสั้น','แสกกลางละมุน','ดัดหยิกวอลลุ่ม','มัดจุกอันเดอร์คัต','รองทรงมีเครา','ผมยาวประบ่าเท่'];
const complexions=['ffdec9','f5c1a3','dfa07c','c88663','ac6b50','94573f','78422f','603324'];
const irisPalette=['753a1c','277fc4','4b8838','8057aa','44414a'];
const hairPalette=['79472f','47291e','24202a','d79b52','923231'];
const rgb=hex=>hex.match(/../g).map(c=>parseInt(c,16));
const heads=[
 [12,10,359,459,213,177,279,187,272,191],
 [390,47,680,350,549,225,617,235,324,530],
 [709,9,1030,448,907,219,975,229,318,887],
 [1089,10,1376,390,1248,226,1318,235,326,1228],
 [1425,42,1738,442,1590,220,1657,229,318,1572],
 [42,487,325,790,192,675,261,684,774,173],
 [370,480,686,834,538,674,606,682,772,520],
 [727,472,1014,883,880,640,949,649,736,861],
 [1044,480,1384,790,1229,656,1298,665,755,1210],
 [1406,452,1746,883,1596,653,1663,662,749,1577]
];

const BUILTIN_CHAR_PACKS=[
 {
  id:'pack_female_1',setNo:1,gender:'female',name:'ชุดที่ 1 · แฟชั่นเริ่มต้น (หญิง)',isBuiltin:true,enabled:true,syncToShop:false,
  slimImg:'assets/slim.png',normalImg:'assets/normal.png',curveImg:'assets/curve.png',headsImg:'assets/heads.png',
  hairNames:hairNames
 },
 {
  id:'pack_male_1',setNo:1,gender:'male',name:'ชุดที่ 1 · แฟชั่นเริ่มต้น (ชาย)',isBuiltin:true,enabled:true,syncToShop:false,
  slimImg:'assets/slim_male.png?v=3',normalImg:'assets/normal_male.png?v=3',curveImg:'assets/curve_male.png?v=3',headsImg:'assets/heads_male.png',
  hairNames:maleHairNames
 }
];

function getCharacterPacks(gender){
 const list=(typeof cfg!=='undefined'&&Array.isArray(cfg?.characterPacks)&&cfg.characterPacks.length)
  ? cfg.characterPacks
  : BUILTIN_CHAR_PACKS;
 return list.filter(pk=>pk&&pk.enabled!==false&&(!gender||pk.gender===gender)).sort((a,b)=>(a.setNo||1)-(b.setNo||1));
}
function getPackById(id,gender){
 if(id){
  const found=getCharacterPacks().find(pk=>pk.id===id&&(!gender||pk.gender===gender));
  if(found)return found;
 }
 const list=getCharacterPacks(gender||'female');
 return list[0]||BUILTIN_CHAR_PACKS[gender==='male'?1:0];
}

const artCache=new Map(),layers=new Map(),gridLayerCache=new Map();
function loadImageWithRetry(url,retries=2){
 return new Promise((resolve,reject)=>{
  const im=new Image();
  im.onload=()=>{
   if(im.decode)im.decode().then(()=>resolve(im),()=>resolve(im));
   else resolve(im);
  };
  im.onerror=()=>{
   if(retries>0){
    const sep=url.includes('?')?'&':'?';
    const retryUrl=url.startsWith('data:')?url:(url+sep+'_r='+(3-retries));
    setTimeout(()=>loadImageWithRetry(retryUrl,retries-1).then(resolve,reject),180);
   }else reject(new Error('image load failed: '+url));
  };
  im.src=url;
 });
}
function atlas(nameOrUrl){
 if(!nameOrUrl)return Promise.reject(new Error('empty src'));
 if(!artCache.has(nameOrUrl)){
  const isPath=/^(assets\/|data:|https?:|\/)/.test(nameOrUrl);
  const url=isPath?nameOrUrl:(window.inlineArt?.[nameOrUrl]||'assets/'+nameOrUrl+'.png');
  const pLoad=loadImageWithRetry(url,2).catch(err=>{
   artCache.delete(nameOrUrl);
   throw err;
  });
  artCache.set(nameOrUrl,pLoad);
 }
 return artCache.get(nameOrUrl);
}
function surface(w,h){
 let c=document.createElement('canvas');c.width=w;c.height=h;return c;
}

function stripOpaqueWhiteBg(a,w,h){
 // Skip if corners are already transparent
 if(a[3]<30 && a[(w-1)*4+3]<30)return;
 const exterior=new Uint8Array(w*h),queue=new Int32Array(w*h);
 let count=0;
 function add(n){
  if(n<0||n>=w*h||exterior[n])return;
  const z=n*4;
  if(a[z+3]<30 || Math.min(a[z],a[z+1],a[z+2])>226){
   exterior[n]=1;queue[count++]=n;
  }
 }
 for(let n=0;n<w;n++){add(n);add(w*(h-1)+n)}
 for(let n=0;n<h;n++){add(n*w);add(n*w+w-1)}
 for(let q=0;q<count;q++){const n=queue[q];add(n-1);add(n+1);add(n-w);add(n+w)}
 for(let i=0;i<w*h;i++){if(exterior[i])a[i*4+3]=0}
}

function gridBodyLayer(key,src,dressIdx,skinIdx){
 if(gridLayerCache.has(key))return gridLayerCache.get(key);
 const col=dressIdx%3,row=Math.floor(dressIdx/3)%2;
 const cw=Math.floor(src.width/3),ch=Math.floor(src.height/2);
 const sx=col*cw,sy=row*ch;
 const c=surface(cw,ch),g=c.getContext('2d');
 g.drawImage(src,sx,sy,cw,ch,0,0,cw,ch);
 const pixels=g.getImageData(0,0,cw,ch),a=pixels.data;
 stripOpaqueWhiteBg(a,cw,ch);
 const skin=(skinIdx||0)===0?[252,206,171]:rgb(complexions[skinIdx||0]);
 let topCyanY=ch,bodyBottomY=0;
 const neckXs=[];
 // First pass: locate cyan neck top + body bottom
 for(let y=0;y<ch;y++){
  for(let x=0;x<cw;x++){
   const z=(y*cw+x)*4,al=a[z+3];
   if(al<40)continue;
   if(y>bodyBottomY)bodyBottomY=y;
   const r=a[z],gr=a[z+1],b=a[z+2];
   const keyStr=Math.min(gr,b)-r;
   if(y<ch*0.30 && keyStr>36 && gr>125 && b>125 && Math.abs(b-gr)<55){
    if(y<topCyanY)topCyanY=y;
   }
  }
 }
 // Second pass: recolor cyan skin & collect neck center X (calibrated to exact face warmth, never pale white)
 for(let y=0;y<ch;y++){
  for(let x=0;x<cw;x++){
   const z=(y*cw+x)*4,al=a[z+3];
   if(al<20)continue;
   const r=a[z],gr=a[z+1],b=a[z+2];
   const keyStr=Math.min(gr,b)-r;
   if(keyStr>30 && gr>110 && b>110 && Math.abs(b-gr)<55){
    if(y>=topCyanY && y<=topCyanY+22)neckXs.push(x);
    const val=Math.max(0.52,Math.min(1.01,0.98+((gr+b)/2-244)*0.0045));
    a[z]=Math.min(255,Math.round(skin[0]*val));
    a[z+1]=Math.min(255,Math.round(skin[1]*val));
    a[z+2]=Math.min(255,Math.round(skin[2]*val));
   }else if(keyStr>18 && gr>90 && b>90 && Math.abs(b-gr)<40 && (y<ch*0.35 || y>ch*0.85)){
    const blend=Math.min(1,(keyStr-16)/22);
    const lum=Math.min(1.0,(gr+b)/500);
    a[z]=Math.round(r*(1-blend)+skin[0]*lum*blend);
    a[z+1]=Math.round(gr*(1-blend)+skin[1]*lum*blend);
    a[z+2]=Math.round(b*(1-blend)+skin[2]*lum*blend);
   }
  }
 }
 g.putImageData(pixels,0,0);
 neckXs.sort((u,v)=>u-v);
 const neckX=neckXs.length?neckXs[Math.floor(neckXs.length/2)]:Math.round(cw/2);
 const neckY=topCyanY<ch?topCyanY:Math.round(ch*0.04);
 const bodyH=Math.max(120,(bodyBottomY||ch)-neckY);
 const res={canvas:c,neckX,neckY,bodyH,cw,ch};
 if(gridLayerCache.size>=40)gridLayerCache.delete(gridLayerCache.keys().next().value);
 gridLayerCache.set(key,res);
 return res;
}

function gridHeadLayer(key,src,hairIdx,skinIdx,tintIdx,eyeIdx){
 if(gridLayerCache.has(key))return gridLayerCache.get(key);
 const col=hairIdx%5,row=Math.floor(hairIdx/5)%2;
 const cw=Math.floor(src.width/5),ch=Math.floor(src.height/2);
 const sx=col*cw,sy=row*ch;
 const c=surface(cw,ch),g=c.getContext('2d');
 g.drawImage(src,sx,sy,cw,ch,0,0,cw,ch);
 const pixels=g.getImageData(0,0,cw,ch),a=pixels.data;
 stripOpaqueWhiteBg(a,cw,ch);
 let minX=cw,maxX=0,minY=ch,maxY=0;
 let skinMinY=ch,skinMaxY=0;
 const skinXs=[];
 for(let y=0;y<ch;y++){
  for(let x=0;x<cw;x++){
   const z=(y*cw+x)*4;
   if(a[z+3]>40){
    if(x<minX)minX=x;if(x>maxX)maxX=x;
    if(y<minY)minY=y;if(y>maxY)maxY=y;
    const r=a[z],gr=a[z+1],b=a[z+2];
    if(a[z+3]>100 && r>155 && gr>98 && b>70 && r>gr && gr>=b-6 && (r-gr)<72 && (r-b)<125){
     if(y<skinMinY)skinMinY=y;
     if(y>skinMaxY)skinMaxY=y;
     skinXs.push(x);
    }
   }
  }
 }
 if(maxY<=minY){minX=0;maxX=cw;minY=0;maxY=ch;}
 const headW=Math.max(40,maxX-minX),headH=Math.max(40,maxY-minY);
 const hasSkin=skinMaxY>skinMinY+30 && skinXs.length>100;
 const chinY=hasSkin?skinMaxY:maxY;
 const botXs=[];
 for(let y=Math.max(minY,chinY-12);y<=chinY;y++){
  for(let x=minX;x<=maxX;x++){
   const z=(y*cw+x)*4;
   if(a[z+3]>80){
    if(!hasSkin || (a[z]>150 && a[z+1]>90 && a[z]>a[z+1]))botXs.push(x);
   }
  }
 }
 botXs.sort((u,v)=>u-v);
 const skinChinX=botXs.length?botXs[Math.floor(botXs.length/2)]:Math.round((minX+maxX)/2);
 let chinX=skinChinX;
 if(hasSkin){
  skinXs.sort((u,v)=>u-v);
  const faceLeft=skinXs[Math.floor(skinXs.length*0.08)];
  const faceRight=skinXs[Math.floor(skinXs.length*0.92)];
  // Forward anatomical neck anchor (~25% from left edge of face) so earlobe aligns directly above the back contour of the neck
  chinX=Math.round(faceLeft+(faceRight-faceLeft)*0.25);
 }
 const faceH=hasSkin?Math.max(80,skinMaxY-skinMinY):headH;

 const skin=(skinIdx||0)===0?[252,206,171]:rgb(complexions[skinIdx||0]);
 const baseSkin=[252,206,171];
 const hair=rgb(hairPalette[tintIdx||0]);
 const iris=rgb(irisPalette[eyeIdx||0]);
 const eyeTop=minY+headH*0.52,eyeBot=minY+headH*0.64;
 const eyeLeft=minX+headW*0.29,eyeRight=maxX-headW*0.14;

 // Pre-mark pixels adjacent to white sclera inside the eye band so only actual irises recolor (never eyebrows/sideburns)
 let nearSclera=null;
 if(eyeIdx){
  nearSclera=new Uint8Array(cw*ch);
  const y0=Math.max(0,Math.floor(eyeTop)),y1=Math.min(ch-1,Math.ceil(eyeBot));
  const x0=Math.max(0,Math.floor(eyeLeft)),x1=Math.min(cw-1,Math.ceil(eyeRight));
  for(let y=y0;y<=y1;y++){
   for(let x=x0;x<=x1;x++){
    const z=(y*cw+x)*4;
    if(a[z+3]>120 && a[z]>222 && a[z+1]>216 && a[z+2]>210){
     for(let dy=-8;dy<=8;dy++){
      const ny=y+dy;if(ny<y0||ny>y1)continue;
      for(let dx=-10;dx<=10;dx++){
       const nx=x+dx;if(nx<x0||nx>x1)continue;
       nearSclera[ny*cw+nx]=1;
      }
     }
    }
   }
  }
 }

 if(skinIdx||tintIdx||eyeIdx){
  for(let y=minY;y<=maxY;y++){
   for(let x=minX;x<=maxX;x++){
    const z=(y*cw+x)*4;
    if(a[z+3]<30)continue;
    const r=a[z],gr=a[z+1],b=a[z+2];
    const inEyeBand=y>=eyeTop&&y<=eyeBot&&x>=eyeLeft&&x<=eyeRight;
    // Preserve bright eye sclera whites
    if(inEyeBand && r>215 && gr>210 && b>205)continue;
    // Eye iris recolor (strictly adjacent to sclera whites)
    if(eyeIdx && inEyeBand && nearSclera[y*cw+x] && r>38 && r<165 && r>gr+6 && gr>=b && (r-b)>14 && (r-b)<95){
     const lum=Math.max(0.45,r/110);
     a[z]=Math.min(255,Math.round(iris[0]*lum));
     a[z+1]=Math.min(255,Math.round(iris[1]*lum));
     a[z+2]=Math.min(255,Math.round(iris[2]*lum));
     continue;
    }
    // Warm skin detection (peach / beige face & ear tones)
    const isSkin=r>155 && gr>98 && b>70 && r>gr && gr>=b-6 && (r-gr)<72 && (r-b)<125 && y>minY+headH*0.24;
    if(isSkin){
     if(skinIdx){
      const lum=(r*0.32+gr*0.5+b*0.18)/(baseSkin[0]*0.32+baseSkin[1]*0.5+baseSkin[2]*0.18);
      a[z]=Math.min(255,Math.max(0,Math.round(skin[0]*lum)));
      a[z+1]=Math.min(255,Math.max(0,Math.round(skin[1]*lum)));
      a[z+2]=Math.min(255,Math.max(0,Math.round(skin[2]*lum)));
     }
     continue;
    }
    // Hair tint (brownish hair pixels, avoiding dark outlines & lips)
    const isMouth=y>minY+headH*0.74 && x>minX+headW*0.30 && x<maxX-headW*0.30 && (r-gr)>38;
    if(tintIdx && !isMouth && r>36 && r<215 && r>gr && gr>=b-6 && (r-b)>8){
     const lum=r/128;
     a[z]=Math.min(255,Math.max(0,Math.round(hair[0]*lum+Math.max(0,r-145)*0.25)));
     a[z+1]=Math.min(255,Math.max(0,Math.round(hair[1]*lum+Math.max(0,r-145)*0.22)));
     a[z+2]=Math.min(255,Math.max(0,Math.round(hair[2]*lum+Math.max(0,r-145)*0.20)));
    }
   }
  }
  g.putImageData(pixels,0,0);
 }
 const res={canvas:c,chinX,chinY,faceH,headH,headW,minX,minY,cw,ch};
 if(gridLayerCache.size>=40)gridLayerCache.delete(gridLayerCache.keys().next().value);
 gridLayerCache.set(key,res);
 return res;
}

function layer(key,src,x0,y0,w,h,model,isHead){
 if(layers.has(key))return layers.get(key);
 let c=surface(w,h),g=c.getContext('2d');
 g.drawImage(src,x0,y0,w,h,0,0,w,h);
 let pixels=g.getImageData(0,0,w,h),a=pixels.data;
 let mask;
 if(isHead){
   const ctx=surface(w,h).getContext("2d");
   ctx.translate(-x0,-y0);ctx.fill(new Path2D(contours[model.hair]));
   mask=ctx.getImageData(0,0,w,h).data;
 }
 const skin=rgb(complexions[model.skin||0]),hair=rgb(hairPalette[model.tint||0]),iris=rgb(irisPalette[model.eye||0]);
 const [,,,,ex,ey,fx,fy,chin,neck]=heads[model.hair||0];
 const exterior=new Uint8Array(w*h),queue=new Int32Array(w*h);
 let count=0;
 function add(n){
  if(n<0||n>=w*h||exterior[n])return;
  const z=n*4;
  if(Math.min(a[z],a[z+1],a[z+2])>218){
    exterior[n]=1;queue[count++]=n
  }
 }
 for(let n=0;n<w;n++){add(n);add(w*(h-1)+n)}
 for(let n=0;n<h;n++){add(n*w);add(n*w+w-1)}
 for(let q=0;q<count;q++){const n=queue[q];add(n-1);add(n+1);add(n-w);add(n+w)}
 for(let i=0;i<w*h;i++){
  if(exterior[i]){a[i*4+3]=0;continue}
  const z=i*4,r=a[z],b=a[z+2],v=a[z+1],x=x0+i%w,y=y0+Math.floor(i/w);
  const white=Math.min(r,b,v);
  if(!isHead){
   const xx=x-[226,619,1011][model.dress%3],yy=y-y0;
   const cloth=yy>39 && yy<220 && Math.abs(xx-12)<(model.dress===3?74:44);
   const shoes=yy>534&&xx>-86&&xx<56;
   const skinZone=yy<190 || yy>=500 || model.dress===1;
   const keyStrength=Math.min(v,b)-r;
   if(skinZone && keyStrength>24 && Math.abs(b-v)<40 && v>116 && b>117 && (model.dress!==5 || keyStrength>45)){
    const val=Math.max(.36,1+((v+b)/2-236)*.005);
    for(let k=0;k<3;k++)a[z+k]=skin[k]*val;
   }else if(skinZone && keyStrength>24 && Math.abs(b-v)<32 && (model.dress!==5 || keyStrength>43)){
    a[z+1]=r*.85;a[z+2]=r*.8;
   }else if(white>230 && !cloth && !shoes){
    a[z+3]=Math.max(0,(249-white)*17)
   }
   continue
  }
  const inEye=((x-ex)/23)**2+((y-ey)/13)**2<1 || ((x-fx)/16)**2+((y-fy)/13)**2<1;
  const inIris=((x-ex)/10)**2+((y-ey)/11)**2<1 || ((x-fx)/8)**2+((y-fy)/10)**2<1;
  const lips=((x-(ex+29))/19)**2+((y-(chin-35))/8)**2<1;
  const faceZone=mask[z+3]>90;
  const bow=model.hair===9 && y<ey-64 && r-v>20 && b>v-18;
  if(white>232 && !inEye && !bow && !faceZone){
   a[z+3]=Math.max(0,(249-white)*17);continue
  }
  if(inEye && (r-v<13 || r<145 || inIris)){
   if(inIris && model.eye && r<215 && r>35){
    for(let k=0;k<3;k++)a[z+k]=iris[k]*(r/108);
   }
   continue
  }
  if(bow)continue;
  const edge=x>neck-74 && x<fx+25 && y>ey-89 && y<chin+2 && r>221 && v>156 && v-b<38 && b>132;
  const isSkin=(faceZone||edge) && r>143 && v/r>.54 && v-b<44 && b/r>.43 && r-b>3;
  if(isSkin){
    const brightness=1+((r*.32+v*.5+b*.18)-224)*.006;
    if(lips && r-v>60){
     for(let k=0;k<3;k++)a[z+k]=a[z+k]*.46+skin[k]*.46;
     continue
    }
    for(let k=0;k<3;k++)a[z+k]=Math.max(0,skin[k]*brightness+(r-v-29)*(k===0?.16:-.08));
  }else if(model.tint && !lips && r>v && v>=b && r<249){
    for(let k=0;k<3;k++)a[z+k]=hair[k]*(r/141)+Math.max(0,r-149)*.32
  }
 }
 g.putImageData(pixels,0,0);
 if(layers.size>=32)layers.delete(layers.keys().next().value);
 layers.set(key,c);return c;
}

const thumbUrlCache=new Map();
async function hydrateBodyThumbs(root=document,skinIdx=0){
 const els=Array.from(root.querySelectorAll('img.skinSyncedThumb[data-sheet]'));
 await Promise.all(els.map(async (imgEl)=>{
  const src=imgEl.dataset.sheet;
  const slot=Number(imgEl.dataset.slot||0);
  const sk=imgEl.dataset.skin!==undefined?Number(imgEl.dataset.skin):skinIdx;
  const key=src+'|'+slot+'|'+sk;
  if(thumbUrlCache.has(key)){
   if(imgEl.isConnected)imgEl.src=thumbUrlCache.get(key);
   return;
  }
  try{
   const sheetIm=await atlas(src);
   const bObj=gridBodyLayer('th/'+key,sheetIm,slot,sk);
   const url=bObj.canvas.toDataURL('image/png');
   thumbUrlCache.set(key,url);
   if(imgEl.isConnected)imgEl.src=url;
  }catch(err){
   console.warn('hydrateBodyThumbs failed:',src,slot,err);
  }
 }));
}
async function paint(canvas,pose,blink=false,model=p){
 if(!canvas||canvas.id==='cover')return;
 const m={frame:1,skin:0,hair:0,dress:0,tint:0,eye:0,bodyType:p?.bodyType||'female',headPack:p?.headPack||'',dressPack:p?.dressPack||'',...model};
 const ticket=canvas.job=(canvas.job||0)+1;
 canvas.dataset.pose=pose;
 const gender=m.bodyType==='male'?'male':'female';
 const headPackObj=getPackById(m.headPack||m.packId,gender);
 const dressPackObj=getPackById(m.dressPack||m.packId,gender);

 const useLegacyFemale=(gender==='female' && headPackObj.id==='pack_female_1' && dressPackObj.id==='pack_female_1');
 if(useLegacyFemale){
  const [im,bodySheet]=await Promise.all([atlas('heads'),atlas(['slim','normal','curve'][m.frame||1])]);
  if(ticket!==canvas.job||!canvas.isConnected)return;
  const hairIdx=Math.max(0,Math.min(9,m.hair||0));
  const [x,y,end,bottom,ex,ey,fx,fy,chin,neck]=heads[hairIdx];
  const head=layer('h/'+[hairIdx,m.skin,m.tint,m.eye].join('/'),im,x,y,end-x,bottom-y,{...m,hair:hairIdx},true);
  const j=Math.max(0,Math.min(5,m.dress||0)),base=[0,418,826][j%3],cx=[226,619,1011][j%3];
  const body=layer('b/'+[m.frame,j,m.skin].join('/'),bodySheet,base,j<3?0:627,[418,408,428][j%3],627,{...m,dress:j},false);
  const full=canvas.id==='model'&&(view.classList.contains('bodyStep')||view.classList.contains('closet'));
  const stage=canvas.id==='face';
  const W=full?424:stage?352:305,H=full?785:stage?466:305;
  canvas.width=W*2;canvas.height=H*2;
  const g=canvas.getContext('2d');g.scale(2,2);g.translate(W/2,151);
  function drawHead(front){
   g.save();g.translate(0,38);
   g.rotate(pose===6?-.095:pose===7?.055:0);
   g.scale(.46,.46);g.translate(-neck,-chin);
   if(front){g.beginPath();g.rect(neck-88,ey-58,201,chin-ey+59);g.clip()}
   g.drawImage(head,x,y);
   if(front){
    if(m.rose&&m.day-m.rose>=3){
     g.fillStyle="#bb30438c";
     for(const [u,v] of [[ex-15,ey+33],[ex+1,ey+41],[fx-8,fy+32],[ex-20,ey+47],[fx-13,fy+42]].slice(0,m.day-m.rose>=6?5:2)){
      g.beginPath();g.arc(u,v,5,0,Math.PI*2);g.fill()
     }
    }
    if(pose===6){
     g.fillStyle='#'+complexions[m.skin];g.beginPath();g.ellipse(ex+29,chin-35,23,12,.12,0,7);g.fill();
     g.fillStyle='#953b3c';g.beginPath();g.ellipse(ex+29,chin-34,10,9,.12,0,7);g.fill()
    }
   }
   g.restore();
  }
  drawHead(false);g.drawImage(body,base-cx,0);drawHead(true);
  return;
 }

 // Dynamic Grid Renderer (built-in Male Set 1 + any Custom Character Pack Set 2, 3, ...)
 const frameKeys=['slimImg','normalImg','curveImg'];
 const chosenBodySrc=dressPackObj[frameKeys[m.frame||1]]||dressPackObj.normalImg||dressPackObj.slimImg||(gender==='male'?'assets/normal_male.png?v=3':'assets/normal.png');
 const chosenHeadSrc=headPackObj.headsImg||(gender==='male'?'assets/heads_male.png':'assets/heads.png');
 const [headIm,bodyIm]=await Promise.all([atlas(chosenHeadSrc).catch(()=>null),atlas(chosenBodySrc).catch(()=>null)]);
 if(ticket!==canvas.job||!canvas.isConnected||!headIm||!bodyIm)return;

 const hairIdx=Math.max(0,Math.min(9,m.hair||0));
 const dressIdx=Math.max(0,Math.min(5,m.dress||0));
 const bKey=['gb',dressPackObj.id,m.frame,dressIdx,m.skin,chosenBodySrc.slice(-24)].join('/');
 const hKey=['gh',headPackObj.id,hairIdx,m.skin,m.tint,m.eye,chosenHeadSrc.slice(-24)].join('/');
 const bObj=gridBodyLayer(bKey,bodyIm,dressIdx,m.skin||0);
 const hObj=gridHeadLayer(hKey,headIm,hairIdx,m.skin||0,m.tint||0,m.eye||0);

 const full=canvas.id==='model'&&(view.classList.contains('bodyStep')||view.classList.contains('closet'));
 const stage=canvas.id==='face';
 const W=full?424:stage?352:305,H=full?785:stage?466:305;
 canvas.width=W*2;canvas.height=H*2;
 const g=canvas.getContext('2d');g.scale(2,2);
 g.translate(W/2,151);

 const targetBodyH=602;
 const baseScale=targetBodyH/bObj.bodyH;
 const frameIdx=Number(m.frame??1);
 const frameScaleX=frameIdx===0?0.89:frameIdx===2?1.15:1.0;
 const frameScaleY=frameIdx===0?0.94:1.0;
 const bScaleX=baseScale*frameScaleX;
 const bScaleY=baseScale*frameScaleY;
 const neckTargetY=frameIdx===0?32:14;
 g.drawImage(
  bObj.canvas,
  -bObj.neckX*bScaleX,
  neckTargetY-bObj.neckY*bScaleY,
  bObj.cw*bScaleX,
  bObj.ch*bScaleY
 );

 const headTargetFaceH=targetBodyH*0.19*(frameIdx===0?0.97:1.0);
 const hScale=headTargetFaceH/Math.max(80,hObj.faceH||hObj.headH);
 g.save();
 g.translate(0,frameIdx===0?54:38);
 g.rotate(pose===6?-.065:pose===7?.04:0);
 g.scale(hScale,hScale);
 g.drawImage(hObj.canvas,-hObj.chinX,-hObj.chinY);
 g.restore();
}
