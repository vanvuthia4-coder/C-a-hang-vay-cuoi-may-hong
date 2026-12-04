/* Mây Hồng v6: independent garment layers, using the original local artwork. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MayHongPreview = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SIZE = { width: 200, height: 300 };
  const PALETTES = [
    { fabric: '#fffaf7', edge: '#cda99e', accent: '#ce8fa1', hair: '#80513c' },
    { fabric: '#fffaf4', edge: '#c9a491', accent: '#caac76', hair: '#875942' },
    { fabric: '#ffebe7', edge: '#c59b93', accent: '#d593a2', hair: '#bc8a7c' },
    { fabric: '#f0faf9', edge: '#9fbfc2', accent: '#73b5b9', hair: '#d3a05f' },
    { fabric: '#fff3db', edge: '#bb9869', accent: '#ba9859', hair: '#413031' }
  ];

  // Source rectangles omit the stand, detached marks, and spare accessories.
  // Coordinates refer to the original PNGs; no bitmap is rewritten.
  const GARMENTS = {
    d1: { crop: [0, 13, 84, 91], middle: 42, outline: [[35,13],[48,13],[54,18],[51,31],[46,39],[51,51],[69,79],[83,101],[71,104],[56,102],[48,98],[35,98],[27,103],[9,104],[0,101],[21,67],[34,42],[36,32],[32,20]] },
    d2: { crop: [0, 13, 83, 91], middle: 41.5, outline: [[32,13],[49,13],[54,19],[59,23],[57,32],[49,38],[52,49],[61,63],[69,81],[82,101],[67,104],[53,102],[46,98],[35,98],[27,103],[12,104],[0,101],[13,78],[23,53],[31,39],[25,31],[25,23],[30,19]] },
    d3: { crop: [0, 12, 88, 92], middle: 44, outline: [[39,12],[49,12],[56,20],[58,31],[54,39],[67,60],[87,101],[73,104],[60,103],[50,98],[38,98],[28,103],[14,104],[0,101],[19,67],[32,42],[29,31],[34,20]] },
    d4: { crop: [0, 12, 96, 92], middle: 48, outline: [[41,12],[55,12],[62,18],[65,33],[69,47],[74,51],[72,57],[83,79],[95,101],[81,104],[65,103],[55,98],[42,98],[32,104],[14,104],[0,101],[13,79],[23,57],[20,51],[26,46],[31,23],[34,17]] }
  };
  const HAIR = {
    h1: { crop: [0, 0, 94, 94], anchor: [62, 53], scale: 1.08 },
    h2: { crop: [0, 0, 83, 101], anchor: [51, 44], scale: 1.25 },
    h3: { crop: [0, 0, 78, 96], anchor: [53, 43], scale: 1.25 },
    h4: { crop: [0, 0, 83, 99], anchor: [55, 61], scale: 1.20 }
  };
  const VEILS = {
    v1: { crop: [4, 1, 62, 103], crown: [23, 1, 24, 10] },
    v2: { crop: [0, 2, 62, 106], crown: [21, 2, 23, 11] },
    v3: { crop: [1, 5, 62, 103], crown: [18, 5, 29, 11] },
    v4: { crop: [4, 3, 61, 105], crown: [22, 3, 25, 12] }
  };

  function item(value, prefix) {
    return typeof value === 'string' && new RegExp('^' + prefix + '[0-4]$').test(value) ? value : prefix + '0';
  }
  function ready(image) {
    return !!(image && image.complete !== false && (image.naturalWidth || image.width) > 0 && (image.naturalHeight || image.height) > 0);
  }
  function ellipse(ctx, x, y, rx, ry, fill, stroke, width) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 1; ctx.stroke(); }
  }
  function path(ctx, points) {
    ctx.beginPath();
    points.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.closePath();
  }
  function line(ctx, points, color, width) {
    ctx.beginPath();
    points.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.strokeStyle = color; ctx.lineWidth = width || 1; ctx.stroke();
  }
  function jewel(ctx, x, y, color, radius) {
    ellipse(ctx, x, y, radius || 2.3, radius || 2.3, color, '#fff9ec', 0.7);
  }

  function veilBack(ctx, id, icons) {
    const n = Number(id.slice(1));
    const p = PALETTES[n];
    if (n && ready(icons[id])) {
      const r = VEILS[id].crop, h = 226, w = h * r[2] / r[3];
      ctx.save();
      // Isolate the veil itself from tiny stray marks in the original icon.
      ctx.beginPath(); ctx.moveTo(86,25); ctx.quadraticCurveTo(100,21,114,25);
      ctx.bezierCurveTo(117,74,145,147,169,202);
      ctx.lineTo(155,217); ctx.lineTo(169,254);
      ctx.quadraticCurveTo(100,271,31,254); ctx.lineTo(45,217); ctx.lineTo(31,202);
      ctx.bezierCurveTo(55,147,83,74,86,25); ctx.closePath(); ctx.clip();
      ctx.drawImage(icons[id], r[0], r[1], r[2], r[3], 100 - w / 2, 29, w, h);
      ctx.restore();
      return;
    }
    const bottom = n ? 248 : 164;
    ctx.beginPath(); ctx.moveTo(87, 32); ctx.quadraticCurveTo(100, 22, 113, 32);
    ctx.bezierCurveTo(121, 65, 143, bottom - 33, 153, bottom - 8);
    ctx.quadraticCurveTo(101, bottom + 12, 47, bottom - 8);
    ctx.bezierCurveTo(62, bottom - 41, 79, 61, 87, 32); ctx.closePath();
    ctx.fillStyle = n === 3 ? 'rgba(229,248,249,.90)' : 'rgba(255,250,248,.88)';
    ctx.fill(); ctx.strokeStyle = p.edge; ctx.lineWidth = 1; ctx.stroke();
    line(ctx, [[89,43],[68,bottom-6]], '#eadbd6', 0.8);
    line(ctx, [[111,43],[133,bottom-6]], '#eadbd6', 0.8);
  }

  function body(ctx, modelId, dressId) {
    const skins = ['#f8d9c5','#edc6aa','#f4d1bc','#e2b395','#f5d6c0','#dba689'];
    const index = Math.abs(parseInt(String(modelId || 'st4').replace(/\D/g, ''), 10) || 4) % skins.length;
    const skin = skins[index];
    // Shoes and arms belong to the neutral mannequin, not another outfit sprite.
    ellipse(ctx, 88, 279, 9, 5, '#c99894'); ellipse(ctx, 112, 279, 9, 5, '#c99894');
    if (dressId === 'd4') {
      // This gown already has long sleeves in its own artwork.
      ellipse(ctx,61,184,4.4,6,skin); ellipse(ctx,139,184,4.4,6,skin);
    } else {
      ctx.strokeStyle = '#c49a83'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(80,126); ctx.quadraticCurveTo(70,145,65,167);
      ctx.moveTo(120,126); ctx.quadraticCurveTo(130,145,135,167); ctx.stroke();
      ctx.strokeStyle = skin; ctx.lineWidth = 8; ctx.stroke();
      ellipse(ctx, 65, 168, 4.7, 7, skin); ellipse(ctx, 135, 168, 4.7, 7, skin);
    }
    ctx.beginPath(); ctx.moveTo(90,105); ctx.lineTo(90,121);
    ctx.quadraticCurveTo(100,130,110,121); ctx.lineTo(110,105); ctx.closePath();
    ctx.fillStyle = skin; ctx.fill();
    ellipse(ctx, 76.5, 81, 4.4, 7, skin); ellipse(ctx, 123.5, 81, 4.4, 7, skin);
    ellipse(ctx, 100, 79, 25, 33, skin, '#c49a83', 0.7);
    return skin;
  }

  function simpleDress(ctx, id, hasImage) {
    const p = PALETTES[Number(id.slice(1))];
    ctx.beginPath(); ctx.moveTo(84,121); ctx.quadraticCurveTo(91,128,100,124);
    ctx.quadraticCurveTo(109,128,116,121); ctx.lineTo(120,142);
    ctx.quadraticCurveTo(119,151,114,158);
    ctx.bezierCurveTo(123,189,155,241,172,275);
    ctx.quadraticCurveTo(100,292,28,275);
    ctx.bezierCurveTo(45,240,76,187,86,158);
    ctx.quadraticCurveTo(81,150,80,142); ctx.closePath();
    ctx.fillStyle = p.fabric; ctx.fill(); ctx.strokeStyle = p.edge; ctx.lineWidth = 1.2; ctx.stroke();
    if (hasImage) return;
    ctx.beginPath(); ctx.moveTo(87,157); ctx.quadraticCurveTo(100,161,113,157);
    ctx.strokeStyle = p.accent; ctx.lineWidth = 3; ctx.stroke();
    [[89,168,64,273],[100,169,100,282],[111,168,139,273]].forEach(function (v) {
      ctx.beginPath(); ctx.moveTo(v[0],v[1]); ctx.quadraticCurveTo((v[0]+v[2])/2,v[3]-35,v[2],v[3]);
      ctx.strokeStyle = p.edge; ctx.lineWidth = 0.8; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1;
    });
    if (id === 'd2' || id === 'd4') {
      [197,230,260].forEach(function (y, i) {
        ctx.beginPath(); ctx.moveTo(76-i*17,y); ctx.quadraticCurveTo(100,y+17,124+i*17,y);
        ctx.strokeStyle = p.accent; ctx.lineWidth = 2; ctx.stroke();
      });
    }
    jewel(ctx, 100, 158, p.accent, 3);
  }

  function dress(ctx, id, icons) {
    const image = icons[id], def = GARMENTS[id];
    if (!def || !ready(image)) { simpleDress(ctx,id,false); return; }
    const r = def.crop, scale = 160 / r[3], left = 100 - def.middle * scale, top = 121 - r[1] * scale;
    const outline = def.outline.map(function (p) { return [left+p[0]*scale, top+p[1]*scale]; });
    ctx.save(); path(ctx,outline); ctx.fillStyle = PALETTES[Number(id.slice(1))].fabric; ctx.fill();
    ctx.clip();
    ctx.drawImage(image, r[0],r[1],r[2],r[3],left,121,r[2]*scale,160);
    ctx.restore();
    // The original dress icons have a brown display stand at their hem.
    // A small fabric fold masks only that central stand fragment after clipping.
    const bottom = top + 98 * scale;
    ctx.beginPath(); ctx.moveTo(90,bottom-4); ctx.quadraticCurveTo(100,bottom-8,110,bottom-4);
    ctx.lineTo(112,bottom+5); ctx.quadraticCurveTo(100,bottom+8,88,bottom+5); ctx.closePath();
    ctx.fillStyle = PALETTES[Number(id.slice(1))].fabric; ctx.fill();
  }

  function fallbackHair(ctx, id, back) {
    const n = Number(id.slice(1)), color = PALETTES[n].hair;
    ctx.fillStyle = color;
    if (back) {
      if (n === 4) { ellipse(ctx,85,28,20,22,color); ellipse(ctx,105,39,28,22,color); }
      if (n !== 1 && n !== 4) {
        ctx.beginPath(); ctx.moveTo(72,62); ctx.bezierCurveTo(57,92,66,126,73,136);
        ctx.quadraticCurveTo(100,149,126,134); ctx.bezierCurveTo(140,100,132,67,125,54); ctx.closePath(); ctx.fill();
      }
      ellipse(ctx,100,59,34,29,color);
      if (n === 1) ellipse(ctx,73,103,16,16,color);
      return;
    }
    ctx.beginPath(); ctx.moveTo(69,73); ctx.bezierCurveTo(66,40,96,30,115,43);
    ctx.bezierCurveTo(132,46,138,66,128,81); ctx.quadraticCurveTo(125,57,110,53);
    ctx.bezierCurveTo(99,66,86,78,73,83); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff32'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(75,62); ctx.quadraticCurveTo(89,42,110,44); ctx.stroke();
    if (n) { jewel(ctx,75,70,PALETTES[n].accent,3); jewel(ctx,71,74,'#fff3df',2); }
  }

  function hair(ctx, id, icons) {
    const def = HAIR[id];
    if (!def || !ready(icons[id])) { fallbackHair(ctx,id,false); return; }
    const r = def.crop, s = def.scale;
    const left = 100-(def.anchor[0]-r[0])*s, top = 79-(def.anchor[1]-r[1])*s;
    ctx.save();
    if (id === 'h2') {
      // h2 includes an opaque blank face. Cut that aperture at draw time so
      // the same mannequin skin and expression remain visible with every hair.
      ctx.beginPath(); ctx.rect(left,top,r[2]*s,r[3]*s);
      const aperture = [[42,21],[49,19],[57,21],[62,27],[67,33],[69,43],[66,54],[60,61],[51,65],[42,63],[35,58],[32,51],[32,43],[35,35],[39,29]];
      aperture.forEach(function (p,i) { const x=left+p[0]*s,y=top+p[1]*s; if (i) ctx.lineTo(x,y); else ctx.moveTo(x,y); });
      ctx.closePath(); ctx.clip('evenodd');
    }
    ctx.drawImage(icons[id],r[0],r[1],r[2],r[3],left,top,r[2]*s,r[3]*s);
    ctx.restore();
  }
  function face(ctx, hairId, level) {
    // Painted after the hair because one original hair icon includes a blank face.
    line(ctx,[[86,78],[92,77]],PALETTES[Number(hairId.slice(1))].hair,1.1);
    line(ctx,[[108,77],[114,78]],PALETTES[Number(hairId.slice(1))].hair,1.1);
    ellipse(ctx,89,85,2.3,3.8,'#56413d'); ellipse(ctx,111,85,2.3,3.8,'#56413d');
    ellipse(ctx,89.5,83.8,0.7,1,'#fff'); ellipse(ctx,111.5,83.8,0.7,1,'#fff');
    ellipse(ctx,83.5,92,4,2.2,'#e8a4a07a'); ellipse(ctx,116.5,92,4,2.2,'#e8a4a07a');
    ctx.beginPath(); ctx.moveTo(96,97); ctx.quadraticCurveTo(100,101,104,97);
    ctx.strokeStyle = '#b16f6b'; ctx.lineWidth = 1.3; ctx.stroke();
    if (level > 1) { jewel(ctx,76,91,'#cfb77e',1.8); jewel(ctx,124,91,'#cfb77e',1.8); }
  }
  function crown(ctx, id, icons, hairId) {
    const def = VEILS[id], y = hairId === 'h4' ? 18 : 27;
    if (def && ready(icons[id])) {
      const r = def.crown, h = 15, w = r[2] / r[3] * h;
      ctx.save(); ctx.beginPath(); ctx.ellipse(100,y+h/2,w/2,h/2,0,0,Math.PI*2); ctx.clip();
      ctx.drawImage(icons[id],r[0],r[1],r[2],r[3],100-w/2,y,w,h);
      ctx.restore();
      return;
    }
    const n = Number(id.slice(1));
    if (n === 4) {
      path(ctx,[[86,y+13],[83,y+2],[92,y+8],[100,y-2],[108,y+8],[117,y+2],[114,y+13]]);
      ctx.fillStyle='#cfad66'; ctx.fill();
    } else {
      for (let i=0;i<5;i++) jewel(ctx,88+i*6,y+6-Math.sin(i*Math.PI/4)*3,n===3?'#d2e9df':'#fff6e4',n?2.4:1.8);
    }
  }

  function draw(ctx, options) {
    const o = options || {}, width = Number(o.width), height = Number(o.height);
    if (!ctx || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return false;
    const outfit = o.outfit || {}, icons = o.icons || {};
    const ids = { dress:item(outfit.dress,'d'), hair:item(outfit.hair,'h'), veil:item(outfit.veil,'v') };
    const scale = Math.min(width/SIZE.width,height/SIZE.height);
    const x = Number.isFinite(Number(o.x)) ? Number(o.x) : 0;
    const y = Number.isFinite(Number(o.y)) ? Number(o.y) : 0;
    ctx.save();
    try {
      ctx.translate(x+(width-SIZE.width*scale)/2,y+height-SIZE.height*scale);
      ctx.scale(scale,scale); ctx.lineCap='round'; ctx.lineJoin='round';
      if (o.showPodium) {
        ellipse(ctx,100,291,77,9,'#d9a8bb');
        ctx.fillStyle='#d9a8bb'; ctx.fillRect(23,285,154,6);
        ellipse(ctx,100,285,77,9,'#fce8ed','#c89caa',1);
        ellipse(ctx,100,285,61,6,'#edced7');
      } else ellipse(ctx,100,282,62,7,'rgba(99,59,77,.13)');
      veilBack(ctx,ids.veil,icons);
      if (!ready(icons[ids.hair])) fallbackHair(ctx,ids.hair,true);
      body(ctx,o.modelId,ready(icons[ids.dress]) ? ids.dress : 'd0');
      dress(ctx,ids.dress,icons);
      hair(ctx,ids.hair,icons);
      face(ctx,ids.hair,Number(o.level)||1);
      crown(ctx,ids.veil,icons,ids.hair);
      return true;
    } finally { ctx.restore(); }
  }

  return Object.freeze({ draw: draw, size: Object.freeze(SIZE), version: 6 });
});
