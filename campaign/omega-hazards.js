'use strict';
// Positions and collision use the same arena coordinates as the cover meshes.
let omegaHazards = [];
function coverBetween(x, z, px, pz, boxes) {
  return boxes.some((o) => {
    let near = 0,
      far = 1;
    for (const [origin, delta, lo, hi] of [
      [x, px - x, o.x - o.w / 2, o.x + o.w / 2],
      [z, pz - z, o.z - o.d / 2, o.z + o.d / 2],
    ]) {
      if (Math.abs(delta) < 1e-8) {
        if (origin < lo || origin > hi) return false;
        continue;
      }
      const a = (lo - origin) / delta,
        b = (hi - origin) / delta;
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
      if (near > far) return false;
    }
    return far > 0 && near < 1;
  });
}
function clearOmegaHazards() {
  for (const h of omegaHazards) {
    effects.remove(h.mesh);
    h.mesh.geometry.dispose();
    h.mesh.material.dispose();
  }
  omegaHazards = [];
}
function castOmegaHazard(owner, kind) {
  const wave = kind === 'wave',
    dx = player.x - owner.x,
    dz = player.z - owner.z,
    dist = Math.hypot(dx, dz);
  const ux = dist ? dx / dist : 0,
    uz = dist ? dz / dist : 1;
  const length = Math.min(
    Math.abs(ux) < 1e-7 ? Infinity : ((ux > 0 ? 24 : -24) - owner.x) / ux,
    Math.abs(uz) < 1e-7 ? Infinity : ((uz > 0 ? 20 : -20) - owner.z) / uz,
  );
  const geometry = wave
    ? new THREE.TorusGeometry(1, 0.035, 6, 96)
    : new THREE.BoxGeometry(0.52, 1, 1);
  const material = new THREE.MeshBasicMaterial({
    color: wave ? 0xffba57 : 0xff558c,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  effects.add(mesh);
  if (wave) {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(owner.x, 0.45, owner.z);
    mesh.scale.setScalar(2);
  } else {
    mesh.position.set(owner.x + (ux * length) / 2, 0.12, owner.z + (uz * length) / 2);
    mesh.rotation.y = Math.atan2(ux, uz);
    mesh.scale.set(1, 0.14, length);
  }
  const windup = wave ? 3.2 : 1.55;
  omegaHazards.push({
    owner,
    kind,
    x: owner.x,
    z: owner.z,
    ux,
    uz,
    length,
    mesh,
    age: -windup,
    lastX: player.x,
    lastZ: player.z,
    inside: false,
    spent: false,
  });
  owner.castTime = windup;
  notify(
    wave
      ? 'FALA 360° · Schowaj się za ścianą, zanim dotrze do ciebie złoty pierścień.'
      : 'ŚCIANA ENERGII · Zejdź z różowej linii. Po zapłonie pozostanie przez 14 sekund.',
  );
}
function omegaHit(amount) {
  const hit = applyIncomingDamage(amount, { ignoreInv: true });
  if (hit.healthDamage || hit.shieldDamage) {
    shake = 0.3;
    soundEffects.play(hit.healthDamage ? 'hit' : 'shield');
    hud();
  }
}
function updateOmegaHazards(dt) {
  for (let i = omegaHazards.length - 1; i >= 0; i--) {
    const h = omegaHazards[i],
      prev = h.age;
    h.age += dt;
    const wave = h.kind === 'wave',
      duration = wave ? 4.7 : 14;
    if (h.owner.hp <= 0 || h.age >= duration) {
      effects.remove(h.mesh);
      h.mesh.geometry.dispose();
      h.mesh.material.dispose();
      omegaHazards.splice(i, 1);
      continue;
    }
    if (h.age < 0) {
      h.mesh.material.opacity = 0.29 + 0.18 * (1 + Math.sin(h.age * 9));
    } else if (wave) {
      const radius = 2 + h.age * 15,
        prior = prev < 0 ? 0 : 2 + prev * 15;
      h.mesh.scale.set(radius, radius, Math.min(radius, 5));
      h.mesh.material.opacity = 0.84;
      const now = Math.hypot(player.x - h.x, player.z - h.z),
        before = Math.hypot(h.lastX - h.x, h.lastZ - h.z);
      if (
        !h.spent &&
        Math.min(now, before) <= radius + 0.55 &&
        Math.max(now, before) >= prior - 0.55
      ) {
        h.spent = true;
        if (!coverBetween(h.x, h.z, player.x, player.z, obstacleDefs)) omegaHit(36);
      }
    } else {
      h.mesh.position.y = 1.15;
      h.mesh.scale.y = 2.3;
      h.mesh.material.opacity = Math.min(0.65, Math.max(0.15, 14 - h.age));
      const side = (x, z) => (x - h.x) * h.uz - (z - h.z) * h.ux;
      const along = (x, z) => (x - h.x) * h.ux + (z - h.z) * h.uz;
      const a = side(h.lastX, h.lastZ),
        b = side(player.x, player.z),
        u = along(h.lastX, h.lastZ),
        v = along(player.x, player.z);
      const inside = Math.abs(b) <= 0.68 && v >= -0.35 && v <= h.length + 0.35;
      const intersection = a * b < 0 ? u + ((v - u) * a) / (a - b) : -1;
      if (!h.inside && (inside || (intersection >= 0 && intersection <= h.length))) omegaHit(48);
      h.inside = inside;
    }
    h.lastX = player.x;
    h.lastZ = player.z;
  }
}
