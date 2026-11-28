import * as THREE from 'three';

export interface ProceduralTextureSet {
  road: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  alBalad: THREE.CanvasTexture;
  skyscraper: THREE.CanvasTexture;
  highwaySign: (arTitle: string, enTitle: string) => THREE.CanvasTexture;
  busSide: THREE.CanvasTexture;
  trainSide: THREE.CanvasTexture;
  barrierStripe: THREE.CanvasTexture;
  coinFace: THREE.CanvasTexture;
  multiplierBadge: THREE.CanvasTexture;
  saudiEmblem: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const created: THREE.Texture[] = [];
  const finalize = (tex: THREE.CanvasTexture, repeatX = 1, repeatY = 1) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.needsUpdate = true;
    created.push(tex);
    return tex;
  };

  // 1. Wide 3-Lane Jeddah Boulevard Asphalt with Crisp White Markings
  const [roadC, rCtx] = makeCanvas(512, 512);
  rCtx.fillStyle = '#262d38';
  rCtx.fillRect(0, 0, 512, 512);
  // Subtle asphalt grain
  for (let i = 0; i < 3800; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197) % 512;
    rCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.09)';
    rCtx.fillRect(x, y, 2, 2);
  }
  // Outer continuous white shoulder lines + subtle Saudi green curb trim
  rCtx.fillStyle = '#007a3d';
  rCtx.fillRect(0, 0, 10, 512);
  rCtx.fillRect(502, 0, 10, 512);
  rCtx.fillStyle = '#ffffff';
  rCtx.fillRect(14, 0, 12, 512);
  rCtx.fillRect(486, 0, 12, 512);
  // Bright white dashed lane dividers separating the 3 wide lanes (1/3 and 2/3)
  rCtx.fillStyle = '#ffffff';
  for (let y = 12; y < 512; y += 86) {
    rCtx.fillRect(168, y, 12, 52);
    rCtx.fillRect(332, y, 12, 52);
  }
  const road = finalize(new THREE.CanvasTexture(roadC), 1, 2);

  // 2. Corniche Promenade Tile
  const [swC, swCtx] = makeCanvas(256, 256);
  swCtx.fillStyle = '#d9ccb2';
  swCtx.fillRect(0, 0, 256, 256);
  swCtx.strokeStyle = 'rgba(115, 92, 64, 0.32)';
  swCtx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 64) {
    swCtx.beginPath();
    swCtx.moveTo(x, 0);
    swCtx.lineTo(x, 256);
    swCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    swCtx.beginPath();
    swCtx.moveTo(0, y);
    swCtx.lineTo(256, y);
    swCtx.stroke();
  }
  swCtx.fillStyle = '#007a3d';
  swCtx.fillRect(0, 0, 256, 18);
  const sidewalk = finalize(new THREE.CanvasTexture(swC), 1, 4);

  // 3. Red Sea Shimmer Water
  const [wC, wCtx] = makeCanvas(256, 256);
  const wGrad = wCtx.createLinearGradient(0, 0, 256, 256);
  wGrad.addColorStop(0, '#0ea5e9');
  wGrad.addColorStop(0.5, '#0284c7');
  wGrad.addColorStop(1, '#0369a1');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 256, 256);
  wCtx.fillStyle = 'rgba(224, 242, 254, 0.32)';
  for (let i = 0; i < 48; i++) {
    const rx = (i * 59) % 236;
    const ry = (i * 83) % 240;
    wCtx.fillRect(rx, ry, 30, 5);
  }
  const water = finalize(new THREE.CanvasTexture(wC), 4, 8);

  // 4. Al-Balad Hijazi Coral Stone + Wooden Rawashin Texture
  const [abC, abCtx] = makeCanvas(256, 256);
  abCtx.fillStyle = '#e7d7bd';
  abCtx.fillRect(0, 0, 256, 256);
  abCtx.fillStyle = '#cbb38f';
  for (let y = 0; y < 256; y += 64) {
    abCtx.fillRect(0, y, 256, 8);
  }
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const wx = 28 + col * 114;
      const wy = 24 + row * 124;
      abCtx.fillStyle = '#6b3e26';
      abCtx.fillRect(wx, wy, 86, 92);
      abCtx.fillStyle = '#8d5524';
      abCtx.fillRect(wx + 8, wy + 8, 70, 76);
      abCtx.fillStyle = '#fde68a';
      for (let gx = 16; gx < 70; gx += 18) {
        for (let gy = 16; gy < 72; gy += 18) {
          abCtx.fillRect(wx + gx, wy + gy, 10, 12);
        }
      }
    }
  }
  const alBalad = finalize(new THREE.CanvasTexture(abC));

  // 5. Modern Jeddah Skyscraper Glass Curtain Wall
  const [skC, skCtx] = makeCanvas(256, 256);
  skCtx.fillStyle = '#0f2942';
  skCtx.fillRect(0, 0, 256, 256);
  for (let y = 8; y < 256; y += 24) {
    for (let x = 8; x < 256; x += 28) {
      const lit = ((x * 7 + y * 13) % 5) === 0;
      skCtx.fillStyle = lit ? '#7dd3fc' : '#1e4e79';
      skCtx.fillRect(x, y, 20, 16);
    }
  }
  const skyscraper = finalize(new THREE.CanvasTexture(skC), 1, 2);

  // 6. Green Overhead Highway Gantry Sign ('جدة Jeddah')
  const highwaySign = (arTitle: string, enTitle: string) => {
    const [sC, sCtx] = makeCanvas(512, 192);
    const sGrad = sCtx.createLinearGradient(0, 0, 0, 192);
    sGrad.addColorStop(0, '#008744');
    sGrad.addColorStop(1, '#005c2e');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 512, 192);
    sCtx.strokeStyle = '#ffffff';
    sCtx.lineWidth = 10;
    sCtx.strokeRect(10, 10, 492, 172);
    sCtx.fillStyle = '#ffffff';
    sCtx.textAlign = 'center';
    sCtx.font = '900 58px Cairo, Arial, sans-serif';
    sCtx.fillText(arTitle, 256, 82);
    sCtx.font = '800 40px Outfit, Arial, sans-serif';
    sCtx.fillText(enTitle, 256, 146);
    // White highway lane arrows
    sCtx.fillStyle = '#ffffff';
    sCtx.font = '900 46px Arial';
    sCtx.fillText('↓', 66, 134);
    sCtx.fillText('↓', 446, 134);
    return finalize(new THREE.CanvasTexture(sC));
  };

  // 7. Green & White Jeddah Bus Livery
  const [bC, bCtx] = makeCanvas(512, 256);
  bCtx.fillStyle = '#ffffff';
  bCtx.fillRect(0, 0, 512, 256);
  bCtx.fillStyle = '#008B45';
  bCtx.fillRect(0, 146, 512, 110);
  bCtx.fillStyle = '#22c55e';
  bCtx.fillRect(0, 134, 512, 14);
  // Roof green accent stripe
  bCtx.fillStyle = '#008B45';
  bCtx.fillRect(0, 0, 512, 16);
  // Panoramic tinted windows
  bCtx.fillStyle = '#0f172a';
  for (let x = 22; x < 480; x += 68) {
    bCtx.fillRect(x, 28, 56, 86);
    bCtx.fillStyle = 'rgba(125, 211, 252, 0.25)';
    bCtx.fillRect(x + 4, 32, 48, 22);
    bCtx.fillStyle = '#0f172a';
  }
  bCtx.fillStyle = '#ffffff';
  bCtx.font = '900 26px Cairo, Arial';
  bCtx.fillText('JEDDAH BUS • باص جدة', 105, 210);
  const busSide = finalize(new THREE.CanvasTexture(bC));

  // 8. Haramain High-Speed Train Livery
  const [tC, tCtx] = makeCanvas(512, 256);
  tCtx.fillStyle = '#f1f5f9';
  tCtx.fillRect(0, 0, 512, 256);
  tCtx.fillStyle = '#0284c7';
  tCtx.fillRect(0, 162, 512, 94);
  tCtx.fillStyle = '#f59e0b';
  tCtx.fillRect(0, 146, 512, 16);
  tCtx.fillStyle = '#0f172a';
  tCtx.fillRect(14, 40, 484, 78);
  // Window dividers
  tCtx.fillStyle = '#e2e8f0';
  for (let x = 72; x < 470; x += 58) {
    tCtx.fillRect(x, 40, 8, 78);
  }
  tCtx.fillStyle = '#ffffff';
  tCtx.font = '900 24px Outfit, Arial';
  tCtx.fillText('HARAMAIN HIGH SPEED RAIL', 92, 216);
  const trainSide = finalize(new THREE.CanvasTexture(tC));

  // 9. Crisp Red & White Diagonal Traffic Barrier Stripes
  const [brC, brCtx] = makeCanvas(256, 64);
  brCtx.fillStyle = '#ffffff';
  brCtx.fillRect(0, 0, 256, 64);
  brCtx.fillStyle = '#ef4444';
  for (let x = -64; x < 320; x += 56) {
    brCtx.beginPath();
    brCtx.moveTo(x, 0);
    brCtx.lineTo(x + 28, 0);
    brCtx.lineTo(x + 56, 64);
    brCtx.lineTo(x + 28, 64);
    brCtx.closePath();
    brCtx.fill();
  }
  const barrierStripe = finalize(new THREE.CanvasTexture(brC));

  // 10. Shining Gold Coin Face with Royal Crown Emblem
  const [cC, cCtx] = makeCanvas(128, 128);
  const cGrad = cCtx.createRadialGradient(48, 44, 8, 64, 64, 62);
  cGrad.addColorStop(0, '#fef08a');
  cGrad.addColorStop(0.55, '#fbbf24');
  cGrad.addColorStop(1, '#d97706');
  cCtx.fillStyle = cGrad;
  cCtx.beginPath();
  cCtx.arc(64, 64, 61, 0, Math.PI * 2);
  cCtx.fill();

  // Inner embossed gold rim
  cCtx.strokeStyle = '#fef9c3';
  cCtx.lineWidth = 7;
  cCtx.beginPath();
  cCtx.arc(64, 64, 48, 0, Math.PI * 2);
  cCtx.stroke();

  // Crisp 3-peak Royal Crown drawn inside coin
  cCtx.fillStyle = '#fffbeb';
  cCtx.strokeStyle = '#b45309';
  cCtx.lineWidth = 3.5;
  cCtx.beginPath();
  cCtx.moveTo(34, 82);
  cCtx.lineTo(29, 50);
  cCtx.lineTo(49, 64);
  cCtx.lineTo(64, 38);
  cCtx.lineTo(79, 64);
  cCtx.lineTo(99, 50);
  cCtx.lineTo(94, 82);
  cCtx.closePath();
  cCtx.fill();
  cCtx.stroke();

  // Crown base band
  cCtx.fillStyle = '#fef08a';
  cCtx.fillRect(34, 84, 60, 8);
  cCtx.strokeRect(34, 84, 60, 8);

  // Specular shine dots on crown tips
  cCtx.fillStyle = '#ffffff';
  [
    [29, 47],
    [64, 35],
    [99, 47],
  ].forEach(([cx, cy]) => {
    cCtx.beginPath();
    cCtx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    cCtx.fill();
  });

  const coinFace = finalize(new THREE.CanvasTexture(cC));

  // 10b. 2X Score Multiplier Golden Medallion Texture
  const [mC, mCtx] = makeCanvas(128, 128);
  const mGrad = mCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  mGrad.addColorStop(0, '#fef9c3');
  mGrad.addColorStop(0.55, '#f59e0b');
  mGrad.addColorStop(1, '#b45309');
  mCtx.fillStyle = mGrad;
  mCtx.beginPath();
  mCtx.arc(64, 64, 60, 0, Math.PI * 2);
  mCtx.fill();
  mCtx.strokeStyle = '#ffffff';
  mCtx.lineWidth = 6;
  mCtx.beginPath();
  mCtx.arc(64, 64, 53, 0, Math.PI * 2);
  mCtx.stroke();
  mCtx.fillStyle = '#0f172a';
  mCtx.font = '900 50px sans-serif';
  mCtx.textAlign = 'center';
  mCtx.textBaseline = 'middle';
  mCtx.fillText('2X', 64, 67);
  mCtx.fillStyle = '#ffffff';
  mCtx.fillText('2X', 64, 63);
  const multiplierBadge = finalize(new THREE.CanvasTexture(mC));

  // 10c. Saudi Palm & Crossed Swords Sport Crest Texture
  const [eC, eCtx] = makeCanvas(128, 128);
  eCtx.fillStyle = '#006c35';
  eCtx.beginPath();
  eCtx.arc(64, 64, 60, 0, Math.PI * 2);
  eCtx.fill();
  eCtx.strokeStyle = '#ffffff';
  eCtx.lineWidth = 6;
  eCtx.beginPath();
  eCtx.arc(64, 64, 54, 0, Math.PI * 2);
  eCtx.stroke();
  // Palm trunk
  eCtx.strokeStyle = '#ffffff';
  eCtx.lineCap = 'round';
  eCtx.lineWidth = 7;
  eCtx.beginPath();
  eCtx.moveTo(64, 68);
  eCtx.lineTo(64, 38);
  eCtx.stroke();
  // Palm fronds
  eCtx.lineWidth = 4.5;
  [
    [64, 38, 42, 30],
    [64, 38, 46, 46],
    [64, 38, 86, 30],
    [64, 38, 82, 46],
    [64, 34, 64, 22],
  ].forEach(([x1, y1, x2, y2]) => {
    eCtx.beginPath();
    eCtx.moveTo(x1, y1);
    eCtx.quadraticCurveTo((x1 + x2) * 0.5, y1 - 8, x2, y2);
    eCtx.stroke();
  });
  // Crossed sabers
  eCtx.lineWidth = 5;
  eCtx.beginPath();
  eCtx.moveTo(34, 96);
  eCtx.quadraticCurveTo(64, 82, 92, 66);
  eCtx.moveTo(94, 96);
  eCtx.quadraticCurveTo(64, 82, 36, 66);
  eCtx.stroke();
  const saudiEmblem = finalize(new THREE.CanvasTexture(eC));

  // 11. Soft Contact Shadow
  const [shC, shCtx] = makeCanvas(128, 128);
  const sGrad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  sGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
  sGrad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  sGrad.addColorStop(1, 'rgba(0,0,0,0)');
  shCtx.fillStyle = sGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalize(new THREE.CanvasTexture(shC));

  return {
    road,
    sidewalk,
    water,
    alBalad,
    skyscraper,
    highwaySign,
    busSide,
    trainSide,
    barrierStripe,
    coinFace,
    multiplierBadge,
    saudiEmblem,
    contactShadow,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
