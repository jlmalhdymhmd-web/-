import * as THREE from 'three';
import {
  CHARACTERS,
  OUTFITS,
  RIDE_GEAR,
  SHOES,
  type CharacterId,
  type JeddahZoneId,
  type OutfitId,
  type PowerUpType,
  type RideGearId,
  type ShoeId,
} from './types';
import type { ProceduralTextureSet } from './textures';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  upperBodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  leftFoot: THREE.Group;
  rightFoot: THREE.Group;
  jetpackMesh: THREE.Group;
  shieldMesh: THREE.Mesh;
  magnetHalo: THREE.Mesh;
  sneakerGlow: THREE.Group;
  rideMesh: THREE.Group;
  shadowPlane: THREE.Mesh;
}

export interface ChaserRig {
  root: THREE.Group;
  officer: THREE.Group;
  officerLeftArm: THREE.Group;
  officerRightArm: THREE.Group;
  officerLeftLeg: THREE.Group;
  officerRightLeg: THREE.Group;
  dog: THREE.Group;
  dogLegs: THREE.Mesh[];
  dogTail: THREE.Mesh;
}

function createSneakerSoleGeometry(
  heelRadius: number,
  toeRadius: number,
  length: number,
  thickness: number,
  bevel: number,
): THREE.ExtrudeGeometry {
  // Draw footprint in XY plane so extrude goes along +Y after rotation
  const shape = new THREE.Shape();
  const halfLen = length * 0.5;
  shape.moveTo(0, -halfLen);
  shape.bezierCurveTo(heelRadius, -halfLen, heelRadius * 1.04, -halfLen * 0.25, toeRadius * 0.96, halfLen * 0.35);
  shape.bezierCurveTo(toeRadius * 1.06, halfLen * 0.88, toeRadius * 0.6, halfLen, 0, halfLen);
  shape.bezierCurveTo(-toeRadius * 0.6, halfLen, -toeRadius * 1.06, halfLen * 0.88, -toeRadius * 0.96, halfLen * 0.35);
  shape.bezierCurveTo(-heelRadius * 1.04, -halfLen * 0.25, -heelRadius, -halfLen, 0, -halfLen);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 14,
  });
  // Rotate so footprint lies flat on XZ with toe pointing toward -Z
  geo.rotateX(Math.PI / 2);
  geo.translate(0, thickness + bevel, -0.085);
  return geo;
}

export function buildCharacterRig(
  charId: CharacterId,
  outfitId: OutfitId,
  shoeId: ShoeId,
  textures: ProceduralTextureSet,
  rideId: RideGearId = 'classic_board',
): CharacterRig {
  const charDef = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
  const outfit = OUTFITS.find((o) => o.id === outfitId) || OUTFITS[0];
  const shoes = SHOES.find((s) => s.id === shoeId) || SHOES[0];
  const rideDef = RIDE_GEAR.find((r) => r.id === rideId) || RIDE_GEAR[0];

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({
    color: charDef.skinColor,
    roughness: 0.54,
    metalness: 0.03,
  });
  const primaryMat = new THREE.MeshStandardMaterial({
    color: outfit.primaryColor,
    roughness: 0.58,
    metalness: 0.08,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: outfit.secondaryColor,
    roughness: 0.42,
    metalness: 0.14,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: outfit.accentColor,
    roughness: 0.24,
    metalness: 0.68,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: outfit.pantsColor,
    roughness: 0.74,
    metalness: 0.05,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: shoes.primaryColor,
    roughness: 0.4,
    metalness: 0.12,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: shoes.soleColor,
    roughness: 0.82,
    metalness: 0.02,
  });
  const shoeAccentMat = new THREE.MeshStandardMaterial({
    color: shoes.accentColor,
    roughness: 0.34,
    metalness: 0.28,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: charDef.hairColor,
    roughness: 0.72,
    metalness: 0.06,
  });

  // 1. Sculpted Pelvis & Waistband (pivots lower body cleanly)
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.225, 20, 14), pantsMat);
  pelvis.scale.set(1.16, 0.68, 0.82);
  pelvis.position.set(0, 0.86, 0);
  pelvis.castShadow = true;
  bodyGroup.add(pelvis);

  // 2. Upper Body Group (pivots at waist y = 0.88 for realistic sprint torso twist & jump pitch)
  const upperBodyGroup = new THREE.Group();
  upperBodyGroup.position.set(0, 0.88, 0);
  bodyGroup.add(upperBodyGroup);

  // Sculpted Athletic Jacket / Thobe Silhouette via LatheGeometry (zero boxy cubes)
  const torsoProfile =
    outfit.isThobe || outfit.isBisht
      ? [
          new THREE.Vector2(0.0, -0.26),
          new THREE.Vector2(0.295, -0.26),
          new THREE.Vector2(0.275, -0.05),
          new THREE.Vector2(0.255, 0.14),
          new THREE.Vector2(0.278, 0.42),
          new THREE.Vector2(0.245, 0.56),
          new THREE.Vector2(0.12, 0.63),
          new THREE.Vector2(0.0, 0.63),
        ]
      : [
          new THREE.Vector2(0.0, -0.01),
          new THREE.Vector2(0.225, -0.01),
          new THREE.Vector2(0.248, 0.05),
          new THREE.Vector2(0.236, 0.16),
          new THREE.Vector2(0.282, 0.38),
          new THREE.Vector2(0.292, 0.49),
          new THREE.Vector2(0.24, 0.59),
          new THREE.Vector2(0.125, 0.64),
          new THREE.Vector2(0.0, 0.64),
        ];

  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 24);
  const torso = new THREE.Mesh(torsoGeo, primaryMat);
  torso.scale.set(1.08, 1.0, 0.74);
  torso.castShadow = true;
  torso.receiveShadow = true;
  upperBodyGroup.add(torso);

  // Ribbed Collar Ring
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.042, 10, 22),
    secondaryMat,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.63;
  upperBodyGroup.add(collar);

  if (outfit.isBisht) {
    // Flowing golden bisht front lapels
    const lapelCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, 0.61, -0.13),
      new THREE.Vector3(-0.15, 0.25, -0.205),
      new THREE.Vector3(-0.17, -0.23, -0.215),
    ]);
    const lapelCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.11, 0.61, -0.13),
      new THREE.Vector3(0.15, 0.25, -0.205),
      new THREE.Vector3(0.17, -0.23, -0.215),
    ]);
    const trimL = new THREE.Mesh(new THREE.TubeGeometry(lapelCurveL, 14, 0.032, 8, false), accentMat);
    const trimR = new THREE.Mesh(new THREE.TubeGeometry(lapelCurveR, 14, 0.032, 8, false), accentMat);
    upperBodyGroup.add(trimL, trimR);
  } else {
    // Green & White Varsity Sport Jacket Details
    // Ribbed Waistband Trim
    const waistTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.236, 0.032, 10, 24),
      secondaryMat,
    );
    waistTrim.rotation.x = Math.PI / 2;
    waistTrim.scale.set(1.06, 0.76, 1.0);
    waistTrim.position.y = 0.03;
    upperBodyGroup.add(waistTrim);

    // Front Zipper Placket + Pull Tab
    const zipPlacket = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.018, 0.52, 6, 10),
      secondaryMat,
    );
    zipPlacket.position.set(0, 0.32, -0.206);
    const zipPull = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.015, 0.028, 4, 8),
      accentMat,
    );
    zipPull.position.set(0, 0.56, -0.222);
    upperBodyGroup.add(zipPlacket, zipPull);

    // Curved White Shoulder Raglan Piping (Left & Right)
    [-1, 1].forEach((side) => {
      const shoulderCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.13, 0.61, -0.1),
        new THREE.Vector3(side * 0.25, 0.58, -0.04),
        new THREE.Vector3(side * 0.31, 0.52, 0.0),
      ]);
      const piping = new THREE.Mesh(
        new THREE.TubeGeometry(shoulderCurve, 10, 0.02, 8, false),
        secondaryMat,
      );
      upperBodyGroup.add(piping);

      // Slanted white sport pocket welt
      const pocket = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.016, 0.1, 4, 8),
        secondaryMat,
      );
      pocket.rotation.z = side * 0.52;
      pocket.position.set(side * 0.145, 0.16, -0.185);
      upperBodyGroup.add(pocket);
    });

    // Folded Hoodie Collar behind Neck + White Drawstrings
    if (!outfit.isThobe) {
      const hoodShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.205, 16, 12, 0, Math.PI, 0, Math.PI * 0.62),
        primaryMat,
      );
      hoodShell.rotation.x = Math.PI * 0.35;
      hoodShell.position.set(0, 0.61, 0.11);
      upperBodyGroup.add(hoodShell);

      [-1, 1].forEach((side) => {
        const stringMesh = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.011, 0.14, 4, 8),
          secondaryMat,
        );
        stringMesh.position.set(side * 0.055, 0.51, -0.205);
        stringMesh.rotation.z = side * 0.06;
        upperBodyGroup.add(stringMesh);
      });
    }

    // Saudi Palm & Crossed Swords Crest (Chest + Back)
    const crestMat = new THREE.MeshStandardMaterial({
      map: textures.saudiEmblem,
      roughness: 0.32,
      metalness: 0.15,
    });
    const chestCrest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.058, 0.02, 18),
      [secondaryMat, crestMat, crestMat],
    );
    chestCrest.rotation.x = Math.PI / 2;
    chestCrest.position.set(0.125, 0.42, -0.205);

    const backCrest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.02, 22),
      [secondaryMat, crestMat, crestMat],
    );
    backCrest.rotation.x = Math.PI / 2;
    backCrest.position.set(0, 0.37, 0.212);
    upperBodyGroup.add(chestCrest, backCrest);
  }

  // Smooth Tapered Neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.108, 0.16, 16),
    skinMat,
  );
  neck.position.set(0, 0.68, 0);
  upperBodyGroup.add(neck);

  // 3. Round Stylized Cartoon Head + Expressive Face + Sculpted Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.88, 0);
  upperBodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.255, 28, 22), skinMat);
  head.scale.set(1.0, 1.06, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Sculpted Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 12), skinMat);
    ear.scale.set(0.54, 1.0, 0.72);
    ear.position.set(side * 0.244, -0.015, 0.015);
    headGroup.add(ear);
  });

  // Stylized Nose
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.024, 6, 10), skinMat);
  nose.rotation.x = -0.35;
  nose.position.set(0, -0.022, -0.252);
  headGroup.add(nose);

  // Friendly Smile
  const smileMat = new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.45 });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.046, 0.009, 8, 14, Math.PI * 0.64),
    smileMat,
  );
  smile.rotation.z = Math.PI * 1.18;
  smile.position.set(0, -0.082, -0.234);
  headGroup.add(smile);

  // Expressive Cartoon Eyes + Irises + Specular Catchlights + Eyebrows
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.22 });
  const irisMat = new THREE.MeshStandardMaterial({ color: '#2c1810', roughness: 0.18 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.1 });
  const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  [-1, 1].forEach((side) => {
    const x = side * 0.086;
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), eyeWhiteMat);
    eyeWhite.scale.set(0.86, 1.15, 0.52);
    eyeWhite.position.set(x, 0.025, -0.222);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.031, 12, 10), irisMat);
    iris.scale.set(0.9, 1.08, 0.52);
    iris.position.set(x, 0.025, -0.238);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), pupilMat);
    pupil.scale.set(1, 1, 0.6);
    pupil.position.set(x, 0.025, -0.246);

    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 8), shineMat);
    catchlight.position.set(x - 0.012, 0.042, -0.254);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.056, 4, 8), hairMat);
    brow.rotation.z = Math.PI / 2 - side * 0.16;
    brow.position.set(x, 0.098, -0.23);

    headGroup.add(eyeWhite, iris, pupil, catchlight, brow);
  });

  // Headwear / Distinctive Stylized Curly Hair
  if (charDef.headwear === 'hijab') {
    const hijabMat = new THREE.MeshStandardMaterial({ color: '#0b1320', roughness: 0.68 });
    const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.272, 22, 18), hijabMat);
    wrap.scale.set(1.02, 1.08, 1.04);
    wrap.position.set(0, 0.015, 0.032);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.275, 0.28, 18), hijabMat);
    drape.position.set(0, -0.145, 0.025);
    const greenTrim = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.024, 10, 22), accentMat);
    greenTrim.position.set(0, 0.02, -0.045);
    headGroup.add(wrap, drape, greenTrim);
  } else if (charDef.headwear === 'shemagh') {
    const shemaghMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.72 });
    const crownCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.268, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      shemaghMat,
    );
    crownCap.position.set(0, 0.03, 0.015);
    const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.31, 0.42, 18), shemaghMat);
    cloth.position.set(0, -0.04, 0.06);
    const egalMat = new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.28, metalness: 0.32 });
    const egal = new THREE.Mesh(new THREE.TorusGeometry(0.238, 0.042, 12, 24), egalMat);
    egal.rotation.x = Math.PI / 2;
    egal.position.y = 0.145;
    headGroup.add(crownCap, cloth, egal);
  } else if (charDef.headwear === 'cap') {
    const capMat = new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.44 });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.266, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      capMat,
    );
    dome.position.y = 0.03;
    const brimShape = new THREE.Shape();
    brimShape.absarc(0, 0, 0.22, 0, Math.PI, false);
    brimShape.lineTo(0, 0);
    const brimGeo = new THREE.ExtrudeGeometry(brimShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    brimGeo.rotateX(-Math.PI / 2);
    const brim = new THREE.Mesh(brimGeo, capMat);
    brim.position.set(0, 0.065, -0.14);
    const ponytail = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 6, 12), hairMat);
    ponytail.rotation.x = 0.72;
    ponytail.position.set(0, -0.03, 0.27);
    headGroup.add(dome, brim, ponytail);
  } else {
    // Rich sculpted multi-curl stylized hair matching Jeddah Run hero silhouette
    const hairShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.268, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.68),
      hairMat,
    );
    hairShell.rotation.x = 0.35;
    hairShell.position.set(0, 0.038, 0.03);
    headGroup.add(hairShell);

    const curlSpecs: [number, number, number, number][] = [
      // Forehead & top curly locks
      [0.0, 0.25, -0.09, 0.115],
      [-0.105, 0.23, -0.115, 0.102],
      [0.105, 0.23, -0.115, 0.102],
      [-0.185, 0.17, -0.075, 0.095],
      [0.185, 0.17, -0.075, 0.095],
      [-0.065, 0.28, 0.015, 0.115],
      [0.075, 0.275, 0.02, 0.112],
      [0.0, 0.23, 0.135, 0.11],
      [-0.155, 0.18, 0.115, 0.1],
      [0.155, 0.18, 0.115, 0.1],
      // Tapered sideburns
      [-0.228, 0.055, -0.035, 0.065],
      [0.228, 0.055, -0.035, 0.065],
    ];
    for (const [cx, cy, cz, r] of curlSpecs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), hairMat);
      puff.position.set(cx, cy, cz);
      puff.castShadow = true;
      headGroup.add(puff);
    }

    if (charDef.headwear === 'shades') {
      const shadesMat = new THREE.MeshStandardMaterial({
        color: '#020617',
        roughness: 0.1,
        metalness: 0.9,
      });
      const frame = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.048, 0.26, 6, 10),
        shadesMat,
      );
      frame.rotation.z = Math.PI / 2;
      frame.scale.set(1, 1, 0.45);
      frame.position.set(0, 0.03, -0.238);
      headGroup.add(frame);
    }
  }

  // 4. Articulated Stylized Arms + White Sleeve Stripes + Ribbed Cuffs + Sculpted Hands
  const makeArm = (side: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.315, 0.54, 0);

    const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), primaryMat);
    shoulderBall.castShadow = true;
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.076, 0.24, 14),
      primaryMat,
    );
    upper.position.y = -0.12;
    upper.castShadow = true;
    const upperStripe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.016, 0.18, 4, 8),
      secondaryMat,
    );
    upperStripe.position.set(side * 0.076, -0.12, 0);
    armGroup.add(shoulderBall, upper, upperStripe);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.24, 0);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 10), primaryMat);
    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.064, 0.21, 14),
      primaryMat,
    );
    lower.position.y = -0.105;
    lower.castShadow = true;
    const lowerStripe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.014, 0.16, 4, 8),
      secondaryMat,
    );
    lowerStripe.position.set(side * 0.065, -0.105, 0);
    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.066, 0.022, 8, 16),
      secondaryMat,
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.21;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), skinMat);
    hand.scale.set(0.86, 1.05, 1.0);
    hand.position.y = -0.275;
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.034, 4, 8), skinMat);
    thumb.rotation.z = side * -0.5;
    thumb.position.set(-side * 0.052, -0.255, -0.028);

    forearm.add(elbow, lower, lowerStripe, cuff, hand, thumb);
    armGroup.add(forearm);

    upperBodyGroup.add(armGroup);
    return { armGroup, forearm };
  };
  const leftA = makeArm(-1);
  const rightA = makeArm(1);

  // 5. Articulated Stylized Legs + Jogger Cuffs + Beveled Sport Sneakers (zero boxes)
  const outsoleGeo = createSneakerSoleGeometry(0.088, 0.106, 0.37, 0.036, 0.012);
  const midsoleGeo = createSneakerSoleGeometry(0.083, 0.101, 0.35, 0.018, 0.008);

  const makeLeg = (side: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.145, 0.82, 0);

    const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 12), pantsMat);
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.086, 0.34, 16),
      pantsMat,
    );
    thigh.position.y = -0.175;
    thigh.castShadow = true;
    const thighStripe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.016, 0.24, 4, 8),
      secondaryMat,
    );
    thighStripe.position.set(side * 0.095, -0.175, 0);
    legGroup.add(hipBall, thigh, thighStripe);

    const shinGroup = new THREE.Group();
    shinGroup.position.set(0, -0.35, 0);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.086, 12, 10), pantsMat);
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.086, 0.068, 0.33, 16),
      pantsMat,
    );
    shin.position.y = -0.17;
    shin.castShadow = true;
    const shinStripe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.014, 0.22, 4, 8),
      secondaryMat,
    );
    shinStripe.position.set(side * 0.075, -0.17, 0);
    const ankleCuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.07, 0.02, 8, 16),
      secondaryMat,
    );
    ankleCuff.rotation.x = Math.PI / 2;
    ankleCuff.position.y = -0.33;

    // Ankle-pivoted Sculpted Sneaker (sole bottom cleanly touches ground y = 0 at idle)
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -0.35, 0);

    const outsole = new THREE.Mesh(outsoleGeo, soleMat);
    outsole.position.y = -0.12;
    outsole.castShadow = true;

    const midsole = new THREE.Mesh(midsoleGeo, shoeAccentMat);
    midsole.position.y = -0.078;

    const shoeUpper = new THREE.Mesh(new THREE.SphereGeometry(0.096, 16, 12), shoeMat);
    shoeUpper.scale.set(1.06, 0.68, 1.54);
    shoeUpper.position.set(0, -0.032, -0.095);
    shoeUpper.castShadow = true;

    const heelCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.092, 0.12, 14),
      shoeMat,
    );
    heelCup.position.set(0, -0.01, 0.03);

    const shoeCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.078, 0.024, 8, 16),
      soleMat,
    );
    shoeCollar.rotation.x = Math.PI / 2 + 0.18;
    shoeCollar.position.set(0, 0.032, 0.02);

    const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.055, 6, 10), shoeMat);
    tongue.rotation.x = -0.55;
    tongue.position.set(0, 0.025, -0.065);

    const sideStripe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.014, 0.13, 4, 8),
      soleMat,
    );
    sideStripe.rotation.x = Math.PI / 2 - 0.16;
    sideStripe.position.set(side * 0.095, -0.03, -0.075);

    footGroup.add(outsole, midsole, shoeUpper, heelCup, shoeCollar, tongue, sideStripe);

    for (let l = 0; l < 3; l++) {
      const lace = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.08, 4, 8), soleMat);
      lace.rotation.z = Math.PI / 2;
      lace.position.set(0, 0.025 - l * 0.018, -0.075 - l * 0.045);
      footGroup.add(lace);
    }

    shinGroup.add(knee, shin, shinStripe, ankleCuff, footGroup);
    legGroup.add(shinGroup);
    bodyGroup.add(legGroup);
    return { legGroup, shinGroup, footGroup };
  };
  const leftL = makeLeg(-1);
  const rightL = makeLeg(1);

  // Attachable Jetpack (attached to upperBodyGroup)
  const jetpackMesh = new THREE.Group();
  jetpackMesh.position.set(0, 0.32, 0.25);
  const jpBodyMat = new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.72, roughness: 0.25 });
  const jpTrimMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.82, roughness: 0.2 });
  const tankL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.48, 12), jpBodyMat);
  tankL.position.x = -0.14;
  const tankR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.48, 12), jpBodyMat);
  tankR.position.x = 0.14;
  const jpBridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.14), jpTrimMat);
  const flameMat = new THREE.MeshBasicMaterial({ color: '#fb923c' });
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.42, 10), flameMat);
  flameL.rotation.x = Math.PI;
  flameL.position.set(-0.14, -0.38, 0);
  const flameR = flameL.clone();
  flameR.position.x = 0.14;
  jetpackMesh.add(tankL, tankR, jpBridge, flameL, flameR);
  jetpackMesh.visible = false;
  upperBodyGroup.add(jetpackMesh);

  // Attachable Shield Bubble
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.98, 22, 18),
    new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0.3,
      wireframe: true,
      depthWrite: false,
    }),
  );
  shieldMesh.position.y = 1.04;
  shieldMesh.visible = false;
  bodyGroup.add(shieldMesh);

  // Magnet Halo
  const magnetHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.04, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#ef4444' }),
  );
  magnetHalo.rotation.x = Math.PI / 2;
  magnetHalo.position.y = 1.15;
  magnetHalo.visible = false;
  upperBodyGroup.add(magnetHalo);

  // Super Sneakers Jump Aura
  const sneakerGlow = new THREE.Group();
  const sGlowMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.78 });
  const sgL = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 20), sGlowMat);
  sgL.rotation.x = Math.PI / 2;
  sgL.position.set(-0.15, 0.08, 0);
  const sgR = sgL.clone();
  sgR.position.x = 0.15;
  sneakerGlow.add(sgL, sgR);
  sneakerGlow.visible = false;
  bodyGroup.add(sneakerGlow);

  // Hoverboard / Bicycle Ride Mesh (shown on double-tap during gameplay)
  const rideMesh = new THREE.Group();
  const rPrimary = new THREE.MeshStandardMaterial({
    color: rideDef.primaryColor,
    metalness: 0.65,
    roughness: 0.24,
  });
  const rAccent = new THREE.MeshStandardMaterial({
    color: rideDef.accentColor,
    metalness: 0.78,
    roughness: 0.2,
    emissive: rideDef.accentColor,
    emissiveIntensity: 0.22,
  });
  if (rideDef.kind === 'bike') {
    const tireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
    const fWheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 20), tireMat);
    fWheel.rotation.y = Math.PI / 2;
    fWheel.position.set(0, 0.28, -0.58);
    const bWheel = fWheel.clone();
    bWheel.position.z = 0.58;
    const frameBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 1.08, 6, 10), rPrimary);
    frameBar.rotation.x = Math.PI / 2;
    frameBar.position.set(0, 0.42, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 8), rAccent);
    stem.position.set(0, 0.68, -0.45);
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.62, 6, 10), rAccent);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 0.96, -0.45);
    rideMesh.add(fWheel, bWheel, frameBar, stem, handle);
  } else {
    const deckShape = new THREE.Shape();
    deckShape.moveTo(0, -0.78);
    deckShape.bezierCurveTo(0.28, -0.78, 0.3, -0.3, 0.28, 0.35);
    deckShape.bezierCurveTo(0.26, 0.78, 0, 0.84, 0, 0.84);
    deckShape.bezierCurveTo(0, 0.84, -0.26, 0.78, -0.28, 0.35);
    deckShape.bezierCurveTo(-0.3, -0.3, -0.28, -0.78, 0, -0.78);
    const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    deckGeo.rotateX(Math.PI / 2);
    const deck = new THREE.Mesh(deckGeo, rPrimary);
    deck.position.y = 0.2;
    const trim = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 1.15, 6, 10), rAccent);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.17;
    const thruster = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' }),
    );
    thruster.position.set(0, 0.14, 0.78);
    rideMesh.add(deck, trim, thruster);
  }
  rideMesh.visible = false;
  bodyGroup.add(rideMesh);

  // Grounding Contact Shadow
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 1.2),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  root.add(shadowPlane);

  return {
    root,
    bodyGroup,
    upperBodyGroup,
    headGroup,
    leftArm: leftA.armGroup,
    rightArm: rightA.armGroup,
    leftForearm: leftA.forearm,
    rightForearm: rightA.forearm,
    leftLeg: leftL.legGroup,
    rightLeg: rightL.legGroup,
    leftShin: leftL.shinGroup,
    rightShin: rightL.shinGroup,
    leftFoot: leftL.footGroup,
    rightFoot: rightL.footGroup,
    jetpackMesh,
    shieldMesh,
    magnetHalo,
    sneakerGlow,
    rideMesh,
    shadowPlane,
  };
}

export function buildChaserRig(): ChaserRig {
  const root = new THREE.Group();

  // Police Officer (composite multi-part)
  const officer = new THREE.Group();
  const uniMat = new THREE.MeshStandardMaterial({ color: '#064e3b', roughness: 0.6 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#c9885b', roughness: 0.65 });
  const capMat = new THREE.MeshStandardMaterial({ color: '#022c22', roughness: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.85, roughness: 0.22 });

  const oTorso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.38), uniMat);
  oTorso.position.y = 1.18;
  oTorso.castShadow = true;
  const oBelt = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.1, 0.4), capMat);
  oBelt.position.y = 0.86;
  const oBadge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), goldMat);
  oBadge.position.set(0.14, 1.32, -0.2);
  const oHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), skinMat);
  oHead.position.y = 1.74;
  const oCap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.14, 14), capMat);
  oCap.position.y = 1.92;
  const oVisor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.18), capMat);
  oVisor.position.set(0, 1.86, -0.2);

  officer.add(oTorso, oBelt, oBadge, oHead, oCap, oVisor);

  const makeLimb = (x: number, y: number, h: number, mat: THREE.Material) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, h, 5, 8), mat);
    m.position.y = -h * 0.55;
    m.castShadow = true;
    g.add(m);
    officer.add(g);
    return g;
  };
  const officerLeftArm = makeLimb(-0.42, 1.46, 0.42, uniMat);
  const officerRightArm = makeLimb(0.42, 1.46, 0.42, uniMat);
  const officerLeftLeg = makeLimb(-0.17, 0.82, 0.48, capMat);
  const officerRightLeg = makeLimb(0.17, 0.82, 0.48, capMat);

  officer.position.x = -0.58;
  root.add(officer);

  // Police K9 Dog (composite multi-part)
  const dog = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.72 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.65 });
  const collarMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 });

  const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.78), furMat);
  dBody.position.y = 0.48;
  dBody.castShadow = true;
  const dBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.46), saddleMat);
  dBack.position.set(0, 0.6, 0.04);
  const dCollar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.08), collarMat);
  dCollar.position.set(0, 0.6, -0.35);
  const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.28), furMat);
  dHead.position.set(0, 0.68, -0.44);
  const dSnout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.22), saddleMat);
  dSnout.position.set(0, 0.63, -0.62);
  const dEarL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), saddleMat);
  dEarL.position.set(-0.09, 0.85, -0.38);
  const dEarR = dEarL.clone();
  dEarR.position.x = 0.09;
  const dogTail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.34), saddleMat);
  dogTail.position.set(0, 0.64, 0.48);
  dogTail.rotation.x = -0.55;

  dog.add(dBody, dBack, dCollar, dHead, dSnout, dEarL, dEarR, dogTail);

  const dogLegs: THREE.Mesh[] = [];
  const legCoords: [number, number][] = [
    [-0.12, -0.26],
    [0.12, -0.26],
    [-0.12, 0.26],
    [0.12, 0.26],
  ];
  for (const [lx, lz] of legCoords) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.09), furMat);
    leg.position.set(lx, 0.18, lz);
    leg.castShadow = true;
    dog.add(leg);
    dogLegs.push(leg);
  }
  dog.position.x = 0.64;
  root.add(dog);

  return {
    root,
    officer,
    officerLeftArm,
    officerRightArm,
    officerLeftLeg,
    officerRightLeg,
    dog,
    dogLegs,
    dogTail,
  };
}

export type VehicleKind = 'bus' | 'train' | 'sedan' | 'sportscar' | 'suv' | 'greensuper';

export function buildVehicle(kind: VehicleKind, textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.88, roughness: 0.18 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.08 });
  const headMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
  const tailMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });

  const addWheel = (x: number, y: number, z: number, r = 0.36) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.22, 16), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(x, y, z);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.56, r * 0.56, 0.24, 12), rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(x, y, z);
    g.add(w, rim);
  };

  if (kind === 'bus') {
    const sideMat = new THREE.MeshStandardMaterial({ map: textures.busSide, roughness: 0.38, metalness: 0.18 });
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
    const greenMat = new THREE.MeshStandardMaterial({ color: '#007a3d', roughness: 0.42 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.32, 6.5), [
      sideMat, sideMat, bodyMat, greenMat, bodyMat, bodyMat,
    ]);
    hull.position.y = 1.5;
    hull.castShadow = true;
    hull.receiveShadow = true;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.92, 0.08), glassMat);
    windshield.position.set(0, 1.86, 3.26);
    const ledSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.22, 0.08),
      new THREE.MeshBasicMaterial({ color: '#22c55e' }),
    );
    ledSign.position.set(0, 2.48, 3.26);
    const ac1 = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.24, 1.65), bodyMat);
    ac1.position.set(0, 2.76, -0.8);
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), headMat);
    hl1.position.set(-0.72, 0.72, 3.26);
    const hl2 = hl1.clone();
    hl2.position.x = 0.72;
    g.add(hull, windshield, ledSign, ac1, hl1, hl2);
    addWheel(-1.04, 0.38, 2.1, 0.38);
    addWheel(1.04, 0.38, 2.1, 0.38);
    addWheel(-1.04, 0.38, -2.1, 0.38);
    addWheel(1.04, 0.38, -2.1, 0.38);
  } else if (kind === 'train') {
    const sideMat = new THREE.MeshStandardMaterial({ map: textures.trainSide, roughness: 0.28, metalness: 0.48 });
    const silverMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.22, metalness: 0.75 });
    const blueMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.35, metalness: 0.42 });
    const railMat = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.85, roughness: 0.3 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(2.26, 2.58, 8.8), [
      sideMat, sideMat, silverMat, blueMat, silverMat, silverMat,
    ]);
    body.position.y = 1.56;
    body.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.38, 2.2, 6), silverMat);
    nose.rotation.x = Math.PI / 2;
    nose.rotation.y = Math.PI / 6;
    nose.scale.set(0.84, 1, 0.85);
    nose.position.set(0, 1.25, 5.3);
    nose.castShadow = true;
    const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.65, 0.9), glassMat);
    cockpitGlass.position.set(0, 1.76, 4.42);
    const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), headMat);
    headlight.position.set(0, 1.0, 6.08);
    const panto = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.3, 1.4), blueMat);
    panto.position.set(0, 2.98, 0);
    // Rail track skis beneath train
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 11), railMat);
    railL.position.set(-0.78, 0.07, 0.5);
    const railR = railL.clone();
    railR.position.x = 0.78;
    g.add(body, nose, cockpitGlass, headlight, panto, railL, railR);
  } else if (kind === 'sportscar' || kind === 'greensuper') {
    const paintColor = kind === 'greensuper' ? '#22c55e' : '#dc2626';
    const carMat = new THREE.MeshPhysicalMaterial({
      color: paintColor,
      metalness: 0.78,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.56, 4.05), carMat);
    chassis.position.y = 0.54;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.46, 1.9), glassMat);
    cabin.position.set(0, 1.0, -0.15);
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.09, 0.34), carMat);
    spoiler.position.set(0, 1.04, -1.8);
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), headMat);
    hl1.position.set(-0.62, 0.58, 2.04);
    const hl2 = hl1.clone();
    hl2.position.x = 0.62;
    const tl = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 0.08), tailMat);
    tl.position.set(0, 0.62, -2.04);
    g.add(chassis, cabin, spoiler, hl1, hl2, tl);
    addWheel(-0.92, 0.32, 1.25, 0.32);
    addWheel(0.92, 0.32, 1.25, 0.32);
    addWheel(-0.92, 0.32, -1.25, 0.32);
    addWheel(0.92, 0.32, -1.25, 0.32);
  } else if (kind === 'suv') {
    const yellowMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.32, metalness: 0.38 });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.85, 4.1), yellowMat);
    chassis.position.y = 0.78;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.72, 2.45), yellowMat);
    cabin.position.set(0, 1.52, -0.22);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.52, 2.2), glassMat);
    win.position.set(0, 1.54, -0.2);
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), wheelMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.05, -2.14);
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), headMat);
    hl1.position.set(-0.66, 0.88, 2.06);
    const hl2 = hl1.clone();
    hl2.position.x = 0.66;
    g.add(chassis, cabin, win, spare, hl1, hl2);
    addWheel(-0.96, 0.38, 1.32, 0.38);
    addWheel(0.96, 0.38, 1.32, 0.38);
    addWheel(-0.96, 0.38, -1.32, 0.38);
    addWheel(0.96, 0.38, -1.32, 0.38);
  } else {
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.32,
      roughness: 0.24,
      clearcoat: 0.85,
    });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.64, 3.9), whiteMat);
    chassis.position.y = 0.6;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.56, 2.0), glassMat);
    cabin.position.set(0, 1.15, -0.1);
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), headMat);
    hl1.position.set(-0.62, 0.64, 1.96);
    const hl2 = hl1.clone();
    hl2.position.x = 0.62;
    g.add(chassis, cabin, hl1, hl2);
    addWheel(-0.9, 0.32, 1.2, 0.32);
    addWheel(0.9, 0.32, 1.2, 0.32);
    addWheel(-0.9, 0.32, -1.2, 0.32);
    addWheel(0.9, 0.32, -1.2, 0.32);
  }

  const vShadowW = kind === 'train' ? 3.2 : kind === 'bus' ? 3.0 : 2.6;
  const vShadowL = kind === 'train' ? 10.6 : kind === 'bus' ? 7.4 : 4.8;
  const vShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(vShadowW, vShadowL),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    }),
  );
  vShadow.rotation.x = -Math.PI / 2;
  vShadow.position.y = 0.025;
  g.add(vShadow);

  return g;
}

export type ObstacleKind = 'barrier_low' | 'barrier_high' | 'cone' | 'crate';

export function buildObstacle(kind: ObstacleKind, textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const stripeMat = new THREE.MeshStandardMaterial({ map: textures.barrierStripe, roughness: 0.5 });
  const metalMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.72, roughness: 0.32 });

  if (kind === 'barrier_low') {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.48, 0.28), stripeMat);
    beam.position.y = 0.78;
    beam.castShadow = true;
    const beamLower = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 0.24), stripeMat);
    beamLower.position.y = 0.34;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.96, 0.62), metalMat);
    legL.position.set(-0.96, 0.48, 0);
    const legR = legL.clone();
    legR.position.x = 0.96;
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const beaconL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 10), beaconMat);
    beaconL.position.set(-0.96, 1.04, 0);
    const beaconR = beaconL.clone();
    beaconR.position.x = 0.96;
    g.add(beam, beamLower, legL, legR, beaconL, beaconR);
  } else if (kind === 'barrier_high') {
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.55, 10), metalMat);
    postL.position.set(-1.12, 1.28, 0);
    const postR = postL.clone();
    postR.position.x = 1.12;
    const topSign = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.92, 0.28), stripeMat);
    topSign.position.y = 2.0;
    topSign.castShadow = true;
    const arrowMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const arrowBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.32), arrowMat);
    arrowBar.position.y = 1.56;
    g.add(postL, postR, topSign, arrowBar);
  } else if (kind === 'cone') {
    const orangeMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.42 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 0.74), metalMat);
    base.position.y = 0.06;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 14), orangeMat);
    cone.position.y = 0.56;
    cone.castShadow = true;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.2, 14), whiteMat);
    ring.position.y = 0.54;
    g.add(base, cone, ring);
  } else {
    const woodMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.85 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.35, 1.55), woodMat);
    box.position.y = 0.68;
    box.castShadow = true;
    const brace1 = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 1.62), frameMat);
    brace1.position.y = 1.28;
    const brace2 = brace1.clone();
    brace2.position.y = 0.1;
    g.add(box, brace1, brace2);
  }

  const oShadowW = kind === 'cone' ? 1.15 : 2.65;
  const oShadowL = kind === 'cone' ? 1.15 : 1.45;
  const oShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(oShadowW, oShadowL),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    }),
  );
  oShadow.rotation.x = -Math.PI / 2;
  oShadow.position.y = 0.025;
  g.add(oShadow);

  return g;
}

export function buildGoldCoin(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    metalness: 0.94,
    roughness: 0.12,
    emissive: '#d97706',
    emissiveIntensity: 0.28,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: textures.coinFace,
    metalness: 0.88,
    roughness: 0.14,
    emissive: '#f59e0b',
    emissiveIntensity: 0.32,
  });
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.14, 24),
    [rimMat, faceMat, faceMat],
  );
  coin.rotation.x = Math.PI / 2;
  coin.castShadow = true;
  // Subtle gleaming edge halo
  const glintRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.51, 0.024, 6, 24),
    new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.6 }),
  );
  g.add(coin, glintRing);
  return g;
}

export function buildPowerUpMesh(type: PowerUpType, textures?: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const glowColors: Record<PowerUpType, string> = {
    magnet: '#ef4444',
    sneakers: '#38bdf8',
    shield: '#06b6d4',
    multiplier: '#facc15',
    jetpack: '#f97316',
    boost: '#10b981',
  };
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.66, 0.06, 8, 28),
    new THREE.MeshBasicMaterial({ color: glowColors[type] }),
  );
  g.add(ring);

  if (type === 'magnet') {
    const redMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      metalness: 0.45,
      roughness: 0.25,
      emissive: '#991b1b',
      emissiveIntensity: 0.3,
    });
    const silverMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.9, roughness: 0.15 });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 10, 18, Math.PI), redMat);
    arc.position.y = 0.06;
    const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), silverMat);
    tipL.position.set(-0.28, -0.1, 0);
    const tipR = tipL.clone();
    tipR.position.x = 0.28;
    g.add(arc, tipL, tipR);
  } else if (type === 'shield') {
    const shieldMat = new THREE.MeshStandardMaterial({
      color: '#06b6d4',
      metalness: 0.72,
      roughness: 0.2,
      emissive: '#0891b2',
      emissiveIntensity: 0.38,
    });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.14, 6), shieldMat);
    plate.rotation.x = Math.PI / 2;
    g.add(plate);
  } else if (type === 'sneakers') {
    const blueMat = new THREE.MeshStandardMaterial({
      color: '#2563eb',
      roughness: 0.3,
      emissive: '#1d4ed8',
      emissiveIntensity: 0.28,
    });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, emissive: '#38bdf8', emissiveIntensity: 0.22 });
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.28, 0.28), blueMat);
    shoe.position.y = 0.02;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.26), blueMat);
    collar.position.set(-0.12, 0.22, 0);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.32), whiteMat);
    sole.position.y = -0.16;
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.05), whiteMat);
    wingL.position.set(0.05, 0.18, 0.17);
    wingL.rotation.z = 0.28;
    const wingR = wingL.clone();
    wingR.position.z = -0.17;
    g.add(shoe, collar, sole, wingL, wingR);
  } else if (type === 'jetpack') {
    const orangeMat = new THREE.MeshStandardMaterial({ color: '#ea580c', metalness: 0.6, roughness: 0.25 });
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 10), orangeMat);
    t1.position.x = -0.14;
    const t2 = t1.clone();
    t2.position.x = 0.14;
    g.add(t1, t2);
  } else if (type === 'multiplier') {
    const rimMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.9,
      roughness: 0.15,
      emissive: '#d97706',
      emissiveIntensity: 0.35,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      map: textures?.multiplierBadge ?? null,
      color: textures ? '#ffffff' : '#facc15',
      metalness: 0.45,
      roughness: 0.22,
      emissive: '#f59e0b',
      emissiveIntensity: 0.25,
    });
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 24), [rimMat, faceMat, faceMat]);
    medallion.rotation.x = Math.PI / 2;
    g.add(medallion);
  } else {
    const emMat = new THREE.MeshStandardMaterial({
      color: '#10b981',
      metalness: 0.75,
      roughness: 0.2,
      emissive: '#059669',
      emissiveIntensity: 0.35,
    });
    const rocket = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.64, 8), emMat);
    g.add(rocket);
  }

  g.scale.setScalar(1.12);
  return g;
}

export function buildPalmTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#785032', roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.62, side: THREE.DoubleSide });

  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 - i * 0.025, 0.28 - i * 0.025, 1.35, 8),
      trunkMat,
    );
    seg.position.set(i * 0.06, 0.68 + i * 1.25, 0);
    seg.rotation.z = -0.04 * i;
    seg.castShadow = true;
    g.add(seg);
  }

  const crown = new THREE.Group();
  crown.position.set(0.2, 5.2, 0);
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.5, 5), leafMat);
    frond.rotation.z = Math.PI * 0.62;
    frond.rotation.y = ang;
    frond.position.set(Math.cos(ang) * 1.05, 0.1, Math.sin(ang) * 1.05);
    crown.add(frond);
  }
  g.add(crown);
  g.scale.setScalar(scale);
  return g;
}

export function buildEnvironmentChunk(
  chunkIndex: number,
  chunkLength: number,
  zone: JeddahZoneId,
  textures: ProceduralTextureSet,
  nightMode: boolean,
): THREE.Group {
  const group = new THREE.Group();

  // Wide 3-Lane Road Surface with crisp white lane markings
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.road,
    roughness: 0.72,
    metalness: 0.1,
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(10.2, chunkLength), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  group.add(road);

  // Left: Jeddah Corniche Promenade (+0.09 Y)
  const swMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    roughness: 0.82,
  });
  const swLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, chunkLength), swMat);
  swLeft.position.set(-6.8, 0.09, 0);
  swLeft.receiveShadow = true;
  group.add(swLeft);

  // Corniche seaside railing along left promenade edge
  const railPostMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.7, roughness: 0.3 });
  const guardBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, chunkLength), railPostMat);
  guardBar.position.set(-8.35, 0.92, 0);
  group.add(guardBar);
  for (let zOff = -chunkLength * 0.4; zOff <= chunkLength * 0.4; zOff += chunkLength * 0.25) {
    const gPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.88, 6), railPostMat);
    gPost.position.set(-8.35, 0.5, zOff);
    group.add(gPost);
  }

  // Right: Curb + Dedicated Haramain High-Speed Railway Track ('سكة قطار الحرمين')
  const swRight = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, chunkLength), swMat);
  swRight.position.set(5.8, 0.09, 0);
  swRight.receiveShadow = true;
  group.add(swRight);

  const ballastMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.92 });
  const railBed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, chunkLength), ballastMat);
  railBed.position.set(8.1, 0.11, 0);
  railBed.receiveShadow = true;
  group.add(railBed);

  const steelRailMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.2 });
  const trackRailL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, chunkLength), steelRailMat);
  trackRailL.position.set(7.35, 0.26, 0);
  const trackRailR = trackRailL.clone();
  trackRailR.position.x = 8.85;
  group.add(trackRailL, trackRailR);

  const sleeperMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.88 });
  for (let zOff = -chunkLength * 0.45; zOff <= chunkLength * 0.45; zOff += 2.2) {
    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.36), sleeperMat);
    sleeper.position.set(8.1, 0.21, zOff);
    group.add(sleeper);
  }

  // Scenic Haramain Express Train parked/gliding along the right railway track every 3rd chunk
  if (chunkIndex % 3 === 0) {
    const scenicTrain = buildVehicle('train', textures);
    scenicTrain.position.set(8.1, 0.24, 0);
    group.add(scenicTrain);
  }

  // Red Sea Coastline Water on Left
  const seaMat = new THREE.MeshStandardMaterial({
    map: textures.water,
    roughness: 0.15,
    metalness: 0.6,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(66, chunkLength), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(-41.5, -0.15, 0);
  group.add(sea);

  // City Ground Plaza behind Railway on Right
  const plazaMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.88 });
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(46, chunkLength), plazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(32.5, 0.01, 0);
  plaza.receiveShadow = true;
  group.add(plaza);

  // Palm trees on Left Corniche & streetlamps along Road/Rail
  const poleMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.75, roughness: 0.3 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: nightMode ? '#fde047' : '#e2e8f0' });
  for (let zOff = -chunkLength * 0.38; zOff <= chunkLength * 0.38; zOff += chunkLength * 0.38) {
    const palmL = buildPalmTree(1.02);
    palmL.position.set(-6.7, 0.18, zOff);
    group.add(palmL);

    const lampR = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.4, 8), poleMat);
    pole.position.y = 2.7;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.09, 0.09), poleMat);
    arm.position.set(-0.5, 5.25, 0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bulbMat);
    bulb.position.set(-0.95, 5.12, 0);
    lampR.add(pole, arm, bulb);
    lampR.position.set(5.6, 0.18, zOff);
    group.add(lampR);
  }

  // Saudi Flag on Corniche promenade every 2nd chunk
  if (chunkIndex % 2 === 0) {
    const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.2, 8), poleMat);
    fPole.position.set(-5.6, 3.1, -6);
    const flagMat = new THREE.MeshStandardMaterial({
      color: '#006c35',
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), flagMat);
    flag.position.set(-4.65, 5.4, -6);
    const swordBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.1, 0.05),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    );
    swordBar.position.set(-4.65, 5.3, -5.98);
    group.add(fPole, flag, swordBar);
  }

  // District Buildings behind the Haramain railway track
  const bMat =
    zone === 'albalad'
      ? new THREE.MeshStandardMaterial({ map: textures.alBalad, roughness: 0.78 })
      : new THREE.MeshStandardMaterial({
          map: textures.skyscraper,
          roughness: 0.2,
          metalness: 0.72,
          emissive: nightMode ? new THREE.Color('#0c4a6e') : new THREE.Color('#000000'),
          emissiveIntensity: nightMode ? 0.6 : 0,
        });

  const buildingHeights = zone === 'albalad' ? [9.5, 11.5] : [19, 27];
  for (let i = 0; i < 2; i++) {
    const h = buildingHeights[i % buildingHeights.length] + ((chunkIndex + i) % 3) * 3.5;
    const w = 7.5;
    const d = 9.5;
    const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
    building.position.set(14.8 + i * 2.5, h / 2, -chunkLength * 0.25 + i * (chunkLength * 0.5));
    building.castShadow = true;
    building.receiveShadow = true;
    group.add(building);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.65, 1.4, d * 0.65),
      new THREE.MeshStandardMaterial({
        color: zone === 'albalad' ? '#78350f' : '#007a3d',
        roughness: 0.35,
        metalness: 0.45,
      }),
    );
    cap.position.set(building.position.x, h + 0.7, building.position.z);
    group.add(cap);
  }

  // Prominent Green Overhead Highway Gantry Signs ('جدة Jeddah')
  if (chunkIndex % 2 === 1) {
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.8, roughness: 0.3 });
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.4, 10), pillarMat);
    pL.position.set(-5.35, 3.2, 0);
    const pR = pL.clone();
    pR.position.x = 5.35;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.28, 0.28), pillarMat);
    bar.position.set(0, 6.2, 0);

    const signTex =
      chunkIndex % 4 === 1
        ? textures.highwaySign('جدة', 'Jeddah')
        : zone === 'fountain'
          ? textures.highwaySign('جدة • نافورة الملك فهد', "Jeddah • King Fahd's Fountain")
          : zone === 'albalad'
            ? textures.highwaySign('جدة • البلد التاريخية', 'Jeddah • Al-Balad')
            : zone === 'tower'
              ? textures.highwaySign('جدة • برج جدة', 'Jeddah • Jeddah Tower')
              : textures.highwaySign('جدة • الكورنيش', 'Jeddah • Corniche');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 2.2, 0.2),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 }),
    );
    signBoard.position.set(0, 5.4, 0.15);
    group.add(pL, pR, bar, signBoard);
  }

  // Periodic Jeddah Overpass Bridge
  if (chunkIndex % 6 === 4) {
    const archMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.65, metalness: 0.25 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(15, 1.1, 5.2), archMat);
    deck.position.set(0, 7.0, 0);
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.2, 5.2), archMat);
    wallL.position.set(-5.6, 3.6, 0);
    const wallR = wallL.clone();
    wallR.position.x = 5.6;
    group.add(deck, wallL, wallR);
  }

  return group;
}

export function buildSkylineLandmarks(): {
  group: THREE.Group;
  fountainStream: THREE.Mesh;
} {
  const group = new THREE.Group();

  // Distant King Fahd's Fountain on the Left Red Sea Horizon
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 5.6, 2.0, 18),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35 }),
  );
  base.position.set(-24, 0.6, -125);
  group.add(base);

  const splashRing = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 9.5, 24),
    new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
  );
  splashRing.rotation.x = -Math.PI / 2;
  splashRing.position.set(-24, 0.12, -125);
  group.add(splashRing);

  const fountainStream = new THREE.Mesh(
    new THREE.ConeGeometry(3.4, 66, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
    }),
  );
  fountainStream.rotation.z = Math.PI;
  fountainStream.position.set(-24, 33, -125);
  group.add(fountainStream);

  // Distant Jeddah Tower Spire on Right Horizon
  const towerGroup = new THREE.Group();
  const towerMat = new THREE.MeshStandardMaterial({
    color: '#94a3b8',
    metalness: 0.85,
    roughness: 0.18,
  });
  const spire = new THREE.Mesh(new THREE.ConeGeometry(5.5, 98, 3), towerMat);
  spire.position.y = 49;
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 10, 10),
    new THREE.MeshBasicMaterial({ color: '#ef4444' }),
  );
  beacon.position.y = 98.5;
  towerGroup.add(spire, beacon);
  towerGroup.position.set(30, 0, -165);
  group.add(towerGroup);

  return { group, fountainStream };
}
