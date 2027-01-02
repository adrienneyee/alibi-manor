import * as THREE from "../vendor/three.module.js";
import { PIN_COLORS } from "./levels.js";

const TAP_PX = 12;
let woodMap = null;

function woodTexture() {
  if (woodMap) return woodMap;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f0a24a";
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? "rgba(160, 84, 28, 0.28)" : "rgba(255, 214, 150, 0.22)";
    ctx.fillRect(0, y, 64, 2);
  }
  woodMap = new THREE.CanvasTexture(canvas);
  woodMap.colorSpace = THREE.SRGBColorSpace;
  return woodMap;
}

function makeGeometry(part) {
  const [w, h, d] = part.size;
  if (part.kind === "sphere") return new THREE.SphereGeometry(1, 18, 14);
  if (part.kind === "cyl") return new THREE.CylinderGeometry(1, 1, 1, 18);
  if (part.kind === "cone") return new THREE.ConeGeometry(1, 1, 16);
  return new THREE.BoxGeometry(w, h, d, 1, 1, 1);
}

function applyPartScale(mesh, part) {
  const [w, h, d] = part.size;
  if (part.kind === "box") return;
  mesh.scale.set(w, h, d);
}

export function createPicnicScene(canvas, handlers) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(0, 0.35, 5.2);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fd4ff, 1.05));
  const key = new THREE.DirectionalLight(0xfff4dc, 1.55);
  key.position.set(2.6, 4.6, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 14;
  key.shadow.camera.left = -3;
  key.shadow.camera.right = 3;
  key.shadow.camera.top = 3;
  key.shadow.camera.bottom = -3;
  key.shadow.bias = -0.0008;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xd8f1ff, 0.55);
  fill.position.set(-3, 1.4, -2);
  scene.add(fill);
  scene.add(new THREE.AmbientLight(0xfff7ea, 0.28));

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(1.7, 28),
    new THREE.ShadowMaterial({ color: 0x3d7eae, opacity: 0.22 })
  );
  floor.receiveShadow = true;
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.15;
  scene.add(floor);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const partMeshes = new Map();
  const screwMeshes = new Map();
  const falling = [];
  let session = null;
  let yaw = 0.55;
  let pitch = 0.28;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let distance = 5.2;
  let dragging = false;
  let pinching = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  let pinchStart = 0;
  let pinchDist = 0;
  let bag = null;
  let bagT = 0;
  let running = true;
  let hintId = null;

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function screwMaterial(color) {
    const meta = PIN_COLORS[color];
    return new THREE.MeshPhysicalMaterial({
      color: meta.fill,
      metalness: 0.18,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      emissive: meta.fill,
      emissiveIntensity: 0.16,
    });
  }

  function makeScrew(screw) {
    const group = new THREE.Group();
    const meta = PIN_COLORS[screw.color];
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.07, 20), screwMaterial(screw.color));
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.108, 0.016, 8, 18),
      new THREE.MeshPhysicalMaterial({ color: meta.rim, metalness: 0.2, roughness: 0.24, clearcoat: 0.8 })
    );
    const shine = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    );
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.12, 10),
      new THREE.MeshPhysicalMaterial({ color: 0xf2f6ff, metalness: 0.85, roughness: 0.18 })
    );
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.016, 0.034),
      new THREE.MeshStandardMaterial({ color: meta.ink, roughness: 0.4 })
    );
    const slotB = new THREE.Mesh(
      new THREE.BoxGeometry(0.034, 0.016, 0.15),
      new THREE.MeshStandardMaterial({ color: meta.ink, roughness: 0.4 })
    );
    shaft.position.y = -0.07;
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.01;
    shine.position.set(-0.035, 0.028, 0.03);
    slot.position.y = 0.038;
    slotB.position.y = 0.038;
    head.castShadow = true;
    group.add(shaft, head, rim, shine, slot, slotB);
    slotB.userData.screwId = screw.id;
    const normal = new THREE.Vector3(...screw.normal).normalize();
    group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    group.position.set(...screw.local).addScaledVector(normal, 0.07);
    group.userData.screwId = screw.id;
    head.userData.screwId = screw.id;
    shaft.userData.screwId = screw.id;
    slot.userData.screwId = screw.id;
    return group;
  }

  function clearModel() {
    while (pivot.children.length) {
      const child = pivot.children.pop();
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
      });
    }
    for (const item of falling) scene.remove(item.mesh);
    falling.length = 0;
    partMeshes.clear();
    screwMeshes.clear();
    if (bag) {
      scene.remove(bag);
      bag = null;
    }
  }

  function build(nextSession) {
    session = nextSession;
    clearModel();
    yaw = targetYaw = 0.6;
    pitch = targetPitch = 0.32;
    distance = 5.2;
    for (const part of session.parts) {
      const group = new THREE.Group();
      group.position.set(...part.pos);
      group.userData.partId = part.id;
      const wood = part.color === "#ffb14a" || part.color === "#f08a3a";
      const mesh = new THREE.Mesh(
        makeGeometry(part),
        new THREE.MeshPhysicalMaterial({
          color: part.color,
          roughness: wood ? 0.55 : 0.32,
          metalness: 0.04,
          clearcoat: wood ? 0.25 : 0.7,
          clearcoatRoughness: 0.22,
          map: wood ? woodTexture() : null,
        })
      );
      applyPartScale(mesh, part);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.partId = part.id;
      group.add(mesh);
      pivot.add(group);
      partMeshes.set(part.id, group);
    }
    for (const screw of session.screws) {
      const mesh = makeScrew(screw);
      partMeshes.get(screw.partId).add(mesh);
      screwMeshes.set(screw.id, mesh);
    }
    bag = new THREE.Group();
    const sack = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.8, 1.7),
      new THREE.MeshPhysicalMaterial({ color: 0xffe08a, roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: 0.97 })
    );
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(2.16, 0.16, 2.16),
      new THREE.MeshPhysicalMaterial({ color: 0xff4f7a, roughness: 0.28, clearcoat: 0.7, transparent: true, opacity: 0.97 })
    );
    bag.add(sack, ribbon);
    scene.add(bag);
    bagT = 0;
    refreshBlocked();
    resize();
  }

  function worldScrew(screw) {
    const mesh = screwMeshes.get(screw.id);
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    mesh.getWorldPosition(pos);
    mesh.getWorldQuaternion(quat);
    const normal = new THREE.Vector3(0, 1, 0).applyQuaternion(quat).normalize();
    return { pos, normal };
  }

  function pointInPart(part, point) {
    const [w, h, d] = part.size;
    const x = point.x - part.pos[0];
    const y = point.y - part.pos[1];
    const z = point.z - part.pos[2];
    const m = 0.04;
    if (part.kind === "box") {
      return Math.abs(x) <= w / 2 + m && Math.abs(y) <= h / 2 + m && Math.abs(z) <= d / 2 + m;
    }
    if (part.kind === "sphere") {
      return (x * x) / ((w + m) * (w + m)) + (y * y) / ((h + m) * (h + m)) + (z * z) / ((d + m) * (d + m)) <= 1;
    }
    if (part.kind === "cone") {
      if (y < -h / 2 - m || y > h / 2 + m) return false;
      const t = (h / 2 - y) / h;
      const rx = Math.max(0.04, w * t) + m;
      const rz = Math.max(0.04, d * t) + m;
      return (x * x) / (rx * rx) + (z * z) / (rz * rz) <= 1;
    }
    return (x * x) / ((w + m) * (w + m)) + (z * z) / ((d + m) * (d + m)) <= 1 && Math.abs(y) <= h / 2 + m;
  }

  function refreshBlocked() {
    if (!session) return;
    for (const screw of session.screws) {
      if (screw.removed) {
        screw.blocked = false;
        continue;
      }
      const part = session.parts.find((item) => item.id === screw.partId);
      const normal = new THREE.Vector3(...screw.normal).normalize();
      const head = new THREE.Vector3(...part.pos)
        .add(new THREE.Vector3(...screw.local))
        .addScaledVector(normal, 0.08);
      screw.blocked = session.parts.some((other) => {
        if (!other.alive || other.id === part.id) return false;
        for (let step = 0; step <= 4; step++) {
          const probe = head.clone().addScaledVector(normal, step * 0.06);
          if (pointInPart(other, probe)) return true;
        }
        return false;
      });
      const mesh = screwMeshes.get(screw.id);
      mesh.visible = !screw.removed;
      mesh.traverse((obj) => {
        if (obj.material && obj.material.emissive) {
          obj.material.emissive = new THREE.Color(hintId === screw.id ? 0x664422 : 0x000000);
        }
      });
      mesh.scale.setScalar(screw.blocked ? 0.92 : 1);
    }
  }

  function setHint(id) {
    hintId = id;
    refreshBlocked();
  }

  function pickScrew(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    raycaster.far = 20;
    const targets = [];
    for (const screw of session.screws) {
      if (!screw.removed) targets.push(screwMeshes.get(screw.id));
    }
    const hits = raycaster.intersectObjects(targets, true);
    if (!hits.length) return null;
    let obj = hits[0].object;
    while (obj && obj.userData.screwId == null) obj = obj.parent;
    return obj ? obj.userData.screwId : null;
  }

  function unscrewVisual(screwId) {
    const mesh = screwMeshes.get(screwId);
    if (!mesh) return Promise.resolve();
    const start = performance.now();
    const normal = new THREE.Vector3(0, 1, 0);
    return new Promise((resolve) => {
      function step(now) {
        const t = Math.min(1, (now - start) / 280);
        mesh.rotateY(0.45);
        mesh.position.addScaledVector(normal, 0.012);
        mesh.scale.setScalar(1 + t * 0.15);
        if (t < 1) requestAnimationFrame(step);
        else {
          mesh.visible = false;
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  function dropPart(partId) {
    const mesh = partMeshes.get(partId);
    if (!mesh) return;
    const worldPos = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();
    mesh.getWorldPosition(worldPos);
    mesh.getWorldQuaternion(worldQuat);
    pivot.remove(mesh);
    scene.add(mesh);
    mesh.position.copy(worldPos);
    mesh.quaternion.copy(worldQuat);
    mesh.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
      }
    });
    falling.push({
      mesh,
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.4, (Math.random() - 0.5) * 0.8),
      spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(2.2),
      life: 0,
    });
  }

  function onPointerDown(event) {
    if (!session || bagT < 1) return;
    canvas.setPointerCapture(event.pointerId);
    if (event.isPrimary === false && !pinching) return;
    lastX = event.clientX;
    lastY = event.clientY;
    moved = 0;
    dragging = true;
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    moved += Math.hypot(dx, dy);
    if (moved > TAP_PX) {
      targetYaw += dx * 0.008;
      targetPitch += dy * 0.008;
      targetPitch = Math.max(-1.15, Math.min(1.15, targetPitch));
    }
  }

  function onPointerUp(event) {
    if (!dragging) return;
    dragging = false;
    if (moved <= TAP_PX && session && bagT >= 1) {
      const id = pickScrew(event.clientX, event.clientY);
      if (id != null) handlers.onScrew(id);
    }
  }

  function onTouchStart(event) {
    if (event.touches.length === 2) {
      pinching = true;
      dragging = false;
      const a = event.touches[0];
      const b = event.touches[1];
      pinchStart = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      pinchDist = distance;
    }
  }

  function onTouchMove(event) {
    if (event.touches.length === 2) {
      event.preventDefault();
      const a = event.touches[0];
      const b = event.touches[1];
      const now = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      distance = Math.max(3.4, Math.min(7.2, pinchDist * (pinchStart / Math.max(40, now))));
    }
  }

  function onTouchEnd(event) {
    if (event.touches.length < 2) pinching = false;
  }

  function onWheel(event) {
    event.preventDefault();
    distance = Math.max(3.4, Math.min(7.2, distance + event.deltaY * 0.004));
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("touchstart", onTouchStart, { passive: true });
  canvas.addEventListener("touchmove", onTouchMove, { passive: false });
  canvas.addEventListener("touchend", onTouchEnd);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  let last = performance.now();
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    yaw += (targetYaw - yaw) * 0.18;
    pitch += (targetPitch - pitch) * 0.18;
    pivot.rotation.y = yaw;
    pivot.rotation.x = pitch;
    camera.position.set(0, 0.25, distance);
    camera.lookAt(0, 0, 0);

    if (bag) {
      bagT = Math.min(1, bagT + dt * 1.6);
      const open = bagT;
      bag.scale.set(1 + open * 0.55, 1 + open * 0.15, 1 + open * 0.55);
      bag.position.y = open * 0.55;
      bag.rotation.y = open * 0.4;
      bag.traverse((obj) => {
        if (obj.material) obj.material.opacity = 0.97 * (1 - open);
      });
      if (bagT >= 1) {
        scene.remove(bag);
        bag = null;
        handlers.onReveal && handlers.onReveal();
      }
    }

    for (let i = falling.length - 1; i >= 0; i--) {
      const item = falling[i];
      item.life += dt;
      item.vel.y -= 3.4 * dt;
      item.mesh.position.addScaledVector(item.vel, dt);
      item.mesh.rotation.x += item.spin.x * dt;
      item.mesh.rotation.y += item.spin.y * dt;
      item.mesh.rotation.z += item.spin.z * dt;
      item.mesh.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material.transparent = true;
          obj.material.opacity = Math.max(0, 1 - item.life / 1.15);
        }
      });
      if (item.life > 1.2) {
        scene.remove(item.mesh);
        falling.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener("resize", resize);

  return {
    build,
    resize,
    refreshBlocked,
    unscrewVisual,
    dropPart,
    setHint,
    setZoom(value) {
      const t = Math.max(0, Math.min(1, value));
      distance = 7.1 - t * 3.5;
    },
    screwPoint(id) {
      const mesh = screwMeshes.get(id);
      if (!mesh) return null;
      const pos = new THREE.Vector3();
      mesh.getWorldPosition(pos);
      pos.project(camera);
      const rect = canvas.getBoundingClientRect();
      return {
        x: rect.left + ((pos.x + 1) / 2) * rect.width,
        y: rect.top + ((-pos.y + 1) / 2) * rect.height,
      };
    },
    rotateBy(dx, dy) {
      targetYaw += dx;
      targetPitch = Math.max(-1.15, Math.min(1.15, targetPitch + dy));
    },
    dispose() {
      running = false;
      clearModel();
      renderer.dispose();
      window.removeEventListener("resize", resize);
    },
  };
}
