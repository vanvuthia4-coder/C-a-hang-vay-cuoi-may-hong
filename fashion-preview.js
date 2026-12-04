/* Mây Hồng v9: fixed customer identity, original head pixels, garment-only layers. */
(function (root, factory) {
  const data = root && root.MayHongCharacterArt || (typeof require === 'function' ? require('./character-art.js') : null);
  const api = factory(root,data);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MayHongPreview = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function (root,ART) {
  'use strict';
  const SIZE=Object.freeze({width:200,height:300}),cache=Object.create(null);
  const CHIN=135,NECK=133,FEET=283;
  function ready(im){return !!(im&&im.complete!==false&&(im.naturalWidth||im.width)>0&&(im.naturalHeight||im.height)>0);}
  function imageFor(key,images){
    const def=ART.sources[key],supplied=images&&(images[key]||images[def.alias]);
    if(supplied)return supplied;
    if(!cache[key]&&root&&typeof root.Image==='function'){
      const im=new root.Image();cache[key]=im;im.decoding='async';
      const changed=function(){if(root.dispatchEvent&&typeof root.CustomEvent==='function')root.dispatchEvent(new root.CustomEvent('mayhong-art-ready'));};
      if(im.addEventListener){im.addEventListener('load',changed);im.addEventListener('error',changed);}im.src=def.path;
    }return cache[key]||null;
  }
  function validOptions(options){const o=options||{},w=Number(o.width),h=Number(o.height);return !Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0?null:Object.assign({},o,{x:Number(o.x)||0,y:Number(o.y)||0,width:w,height:h});}
  function transform(o){const scale=Math.min(o.width/SIZE.width,o.height/SIZE.height);return {scale,x:o.x+(o.width-SIZE.width*scale)/2,y:o.y+o.height-SIZE.height*scale};}
  function headMetrics(id){const h=id.head,scale=Math.min(84/h.face[2],127/Math.max(1,h.anchor[1]-h.headTop));return {scale,left:100-h.anchor[0]*scale,top:CHIN-h.anchor[1]*scale};}
  function polygon(ctx,points){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();}
  function ellipse(ctx,cx,cy,rx,ry,fill,stroke){ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.8;ctx.stroke();}}
  function source(ctx,im,key,r,x,y,w,h){const size=ART.sources[key].size,sx=(im.naturalWidth||im.width)/size[0],sy=(im.naturalHeight||im.height)/size[1];ctx.drawImage(im,r[0]*sx,r[1]*sy,r[2]*sx,r[3]*sy,x,y,w,h);}
  function drawHeadRegion(ctx,id,images,mode){
    const h=id.head,im=imageFor(h.source,images),m=headMetrics(id);if(!ready(im))return false;
    ctx.save();ctx.translate(m.left,m.top);ctx.scale(m.scale,m.scale);
    if(mode==='tails'||mode==='front'){
      const tails=mode==='front'?h.frontTails||[]:h.tails||[];
      for(const tail of tails){ctx.save();polygon(ctx,tail);ctx.clip();source(ctx,im,h.source,h.frame,0,0,h.frame[2],h.frame[3]);ctx.restore();}
      if(mode==='tails')for(const index of h.mirrorTails||[]){const tail=h.tails[index];ctx.save();ctx.translate(h.anchor[0]*2,0);ctx.scale(-1,1);polygon(ctx,tail);ctx.clip();source(ctx,im,h.source,h.frame,0,0,h.frame[2],h.frame[3]);ctx.restore();}
    }else{
      if(h.upper)polygon(ctx,h.upper);else{ctx.beginPath();ctx.rect(0,h.headTop,h.frame[2],h.anchor[1]-h.headTop+2);}
      ctx.clip();source(ctx,im,h.source,h.frame,0,0,h.frame[2],h.frame[3]);
    }ctx.restore();return true;
  }
  function drawFace(ctx,id,images){
    const h=id.head,im=imageFor(h.source,images),m=headMetrics(id),f=h.face;if(!ready(im))return false;
    const x=m.left+f[0]*m.scale,y=m.top+f[1]*m.scale,w=f[2]*m.scale,ht=f[3]*m.scale;
    ctx.save();ctx.beginPath();ctx.ellipse(x+w/2,y+ht/2,w*.485,ht*.485,0,0,Math.PI*2);ctx.clip();
    source(ctx,im,h.source,[h.frame[0]+f[0],h.frame[1]+f[1],f[2],f[3]],x,y,w,ht);ctx.restore();return true;
  }
  function garmentBounds(def){const xs=def.outline.map(p=>p[0]),ys=def.outline.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)];}
  function drawGarment(ctx,id,images){
    const def=ART.garments[id]||ART.garments.d0,im=imageFor(def.source,images);if(!ready(im))return false;
    const box=garmentBounds(def),sy=(FEET-NECK)/(def.bottom-def.anchor[1]),sx=Math.min(sy,def.width/box[2]);
    ctx.save();ctx.translate(100-def.anchor[0]*sx,NECK-def.anchor[1]*sy);ctx.scale(sx,sy);polygon(ctx,def.outline);ctx.clip();
    source(ctx,im,def.source,def.frame,0,0,def.frame[2],def.frame[3]);ctx.restore();return true;
  }
  function veil(ctx,id){
    const n=/^v[0-4]$/.test(id||'')?Number(id[1]):0,bottom=[184,274,275,251,280][n],width=[47,69,75,64,80][n];
    ctx.save();ctx.beginPath();ctx.moveTo(88,25);ctx.quadraticCurveTo(100,17,112,25);ctx.bezierCurveTo(119,63,100+width,bottom-45,100+width,bottom-12);ctx.quadraticCurveTo(100,bottom+12,100-width,bottom-12);ctx.bezierCurveTo(100-width,bottom-45,81,63,88,25);ctx.closePath();
    ctx.fillStyle=n===3?'rgba(222,244,252,.48)':n===2?'rgba(255,226,236,.48)':'rgba(255,251,246,.53)';ctx.fill();ctx.strokeStyle=['#eee1d677','#dcc6b6bb','#d89ab8aa','#8abec7aa','#c6a15faa'][n];ctx.lineWidth=n===4?1.6:.8;ctx.stroke();
    if(n)for(let i=0;i<9;i++)ellipse(ctx,100-width+width*2*i/8,bottom-12+Math.sin(i/8*Math.PI)*7,1.25,1.25,n===4?'#d3b36b99':'#fffdfbcc');
    ctx.restore();
  }
  function hairOrnament(ctx,id){
    const n=/^h[0-4]$/.test(id||'')?Number(id[1]):0;if(!n)return;ctx.save();ctx.translate(61,43);
    if(n===1){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ellipse(ctx,Math.cos(a)*4,Math.sin(a)*4,3.5,3.5,'#fff4dc','#c9a583');}ellipse(ctx,0,0,2.5,2.5,'#e8b669');ellipse(ctx,9,5,2,2,'#fff5e0');}
    else if(n===2){polygon(ctx,[[0,0],[-13,-8],[-15,5],[-2,5],[-6,15],[1,10],[6,16],[6,5],[17,6],[15,-7],[3,0]]);ctx.fillStyle='#ebb1bf';ctx.fill();ctx.strokeStyle='#aa6e79';ctx.lineWidth=.8;ctx.stroke();ellipse(ctx,1,2,3,4,'#d98ca5');}
    else if(n===3){ctx.beginPath();ctx.moveTo(0,7);ctx.bezierCurveTo(-17,-3,-8,-15,1,-8);ctx.bezierCurveTo(8,-17,20,-6,5,7);ctx.closePath();ctx.fillStyle='#d2ecf2';ctx.fill();ctx.strokeStyle='#83b1ba';ctx.lineWidth=.9;ctx.stroke();[-7,-2,4,10].forEach(x=>{ctx.beginPath();ctx.moveTo(2,6);ctx.lineTo(x,-7);ctx.stroke();});ellipse(ctx,3,7,2,2,'#fff5dd');}
    else{for(let i=0;i<5;i++){ctx.save();ctx.translate(i*4-6,i*.6-4);ctx.rotate(-.6+i*.15);ellipse(ctx,0,0,3,6,'#d3b16e','#9f7e42');ctx.restore();}ellipse(ctx,1,4,2,2,'#fff3cb');}ctx.restore();
  }
  function veilCrown(ctx,id){if(id==='v2'||id==='v4'){const y=14;polygon(ctx,[[82,y+13],[80,y+1],[91,y+7],[100,y-2],[109,y+7],[120,y+1],[117,y+13]]);ctx.fillStyle=id==='v4'?'#d9bd7a':'#efc4d9';ctx.fill();ctx.strokeStyle=id==='v4'?'#a38952':'#b884a4';ctx.lineWidth=.8;ctx.stroke();[86,100,114].forEach(x=>ellipse(ctx,x,y+5,1.5,2,id==='v4'?'#fff1bd':'#fff5fd'));}}
  function waiting(ctx){ctx.save();ctx.fillStyle='#8a6a5b';ctx.font='13px "Times New Roman", serif';ctx.textAlign='center';ctx.fillText('Đang tải nhân vật…',100,153);ctx.restore();}
  function drawSingle(ctx,o){
    const identity=ART.identity(o.identity,o.modelId),head=imageFor(identity.head.source,o.images),dressId=ART.garments[o.outfit&&o.outfit.dress]?o.outfit.dress:'d0';
    if(!ready(head)||!ready(imageFor(ART.garments[dressId].source,o.images))){waiting(ctx);return false;}
    const outfit=o.outfit||{};if(o.showPodium){ellipse(ctx,100,289,80,8,'#edced7','#c99eaf');ellipse(ctx,100,285,80,8,'#fff0f4','#c99eaf');}
    veil(ctx,outfit.veil);drawHeadRegion(ctx,identity,o.images,'tails');drawGarment(ctx,dressId,o.images);drawHeadRegion(ctx,identity,o.images,'upper');drawHeadRegion(ctx,identity,o.images,'front');hairOrnament(ctx,outfit.hair);veilCrown(ctx,outfit.veil);
    // Always paint the same original face last; reference models and garments
    // cannot change it, nor can hair ornaments or veils cover facial features.
    drawFace(ctx,identity,o.images);return true;
  }
  function draw(ctx,options){const o=validOptions(options);if(!ctx||!o||!ART)return false;const t=transform(o);ctx.save();try{ctx.translate(t.x,t.y);ctx.scale(t.scale,t.scale);return drawSingle(ctx,o);}finally{ctx.restore();}}
  function original(ctx,o,id){const key=id.kind==='solo'?'customers':id.kind==='couple'?'couples':'staff',im=imageFor(key,o.images);if(!ready(im))return false;const f=id.kind==='couple'?ART.coupleFrames[id.index]:id.head.frame,s=Math.min(o.width/f[2],o.height/f[3]),w=f[2]*s,h=f[3]*s;source(ctx,im,key,f,o.x+(o.width-w)/2,o.y+o.height-h,w,h);return true;}
  function drawCustomer(ctx,options){
    const o=validOptions(options);if(!ctx||!o||!ART)return false;const id=ART.identity(o.identity,o.modelId);
    if(!o.outfit)return original(ctx,o,id);if(id.kind!=='couple'||o.paired===false)return draw(ctx,o);
    const frame=ART.companions[id.index],im=imageFor('couples',o.images),scale=Math.min(o.width/370,o.height/300),left=o.x+(o.width-370*scale)/2,top=o.y+o.height-300*scale;
    const done=draw(ctx,Object.assign({},o,{x:left,y:top,width:200*scale,height:300*scale,paired:false}));if(!ready(im))return false;
    const s=268/frame.frame[3],w=frame.frame[2]*s,dx=277-w/2,dy=283-frame.frame[3]*s;
    ctx.save();ctx.translate(left,top);ctx.scale(scale,scale);ctx.translate(dx,dy);ctx.scale(s,s);if(frame.outline){polygon(ctx,frame.outline);ctx.clip();}source(ctx,im,'couples',frame.frame,0,0,frame.frame[2],frame.frame[3]);ctx.restore();return done;
  }
  function drawGarmentThumbnail(ctx,options){
    const o=validOptions(options);if(!ctx||!o||!ART)return false;const id=ART.garments[o.dressId]?o.dressId:'d0',def=ART.garments[id],im=imageFor(def.source,o.images);if(!ready(im))return false;
    const b=garmentBounds(def),s=Math.min((o.width-8)/b[2],(o.height-8)/b[3]);ctx.save();ctx.translate(o.x+(o.width-b[2]*s)/2-b[0]*s,o.y+(o.height-b[3]*s)/2-b[1]*s);ctx.scale(s,s);polygon(ctx,def.outline);ctx.clip();source(ctx,im,def.source,def.frame,0,0,def.frame[2],def.frame[3]);ctx.restore();return true;
  }
  function getFacePlan(options){
    const o=validOptions(options);if(!o||!ART)return null;const id=ART.identity(o.identity,o.modelId),h=id.head,m=headMetrics(id),t=transform(o),f=h.face;
    const x=t.x+(m.left+f[0]*m.scale)*t.scale,y=t.y+(m.top+f[1]*m.scale)*t.scale,w=f[2]*m.scale*t.scale,ht=f[3]*m.scale*t.scale;
    return {identity:{kind:id.kind,index:id.index},identityKey:id.key,sourceKey:h.source,sourcePath:ART.sources[h.source].path,sourceRect:[h.frame[0]+f[0],h.frame[1]+f[1],f[2],f[3]],sourceUnits:'pixels',targetRect:[x,y,w,ht],protectedEllipse:{cx:x+w/2,cy:y+ht/2,rx:w*.485,ry:ht*.485},probeRect:[x+w*.2,y+ht*.21,w*.6,ht*.58],headScale:m.scale*t.scale};
  }
  return Object.freeze({version:9,size:SIZE,draw,drawCustomer,drawGarmentThumbnail,getFacePlan,assetSources:ART&&ART.sources});
});
