import * as THREE from 'three';
import { createCastInstance, requestCastModel, resolveCastKey } from './skinned-cast.js';

// The builder shares the cast cache with the battle. Only the selected
// figure gets a rig. Draw on load and on input, with no second idle loop.
export function createTurntable(button) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setSize(416, 416, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 12);
  const pivot = new THREE.Group();
  scene.add(pivot, new THREE.HemisphereLight('#ffe3ca', '#726450', 1.74));
  for (const [tint, intensity, x, y, z] of [
    ['#ffe2b7', 3.4, -2, 4, 3], ['#abc8ef', 1.07, 3, 1, 2], ['#ffda88', 3.5, 1, 3, -2],
  ]) {
    const light = new THREE.DirectionalLight(tint, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }

  const plinth = new THREE.Group();
  pivot.add(plinth);
  for (const [r, h, y, color, metalness] of [
    [0.46, 0.07, 0.04, '#502f1d', 0.1], [0.455, 0.023, 0.076, '#d7a254', 0.5], [0.433, 0.023, 0.09, '#526043', 0.04],
  ]) {
    const lip = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 56),
      new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.6 }));
    lip.position.y = y;
    plinth.add(lip);
  }

  let active, disposed = false, generation = 0, figure, drag, moved = false;
  function paint() {
    if (figure && !disposed) renderer.render(scene, camera);
  }
  async function show(unit) {
    const key = resolveCastKey(unit);
    if (key === active || disposed) return;
    const token = ++generation;
    active = key;
    button.hidden = true;
    figure?.rig.dispose();
    figure = null;
    if (!key || await requestCastModel(key) !== 'loaded' || disposed || token !== generation) return;
    figure = createCastInstance({ ...unit, id: key });
    if (!figure) return;
    figure.rig.idle(300);
    pivot.add(figure.model);
    pivot.rotation.y = Math.PI - 0.32;
    // Include raised hands, hats and the base in the frame.
    const box = new THREE.Box3().setFromObject(figure.model, true);
    const top = Math.max(box.max.y, figure.height);
    const middle = top * 0.5;
    camera.position.set(0, middle + 0.93, 5);
    camera.lookAt(0, middle, 0);
    camera.zoom = 1.76 / top;
    camera.updateProjectionMatrix();
    button.hidden = false;
    paint();
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  button.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    moved = false;
    button.setPointerCapture(e.pointerId);
    drag = { start: e.clientX, angle: pivot.rotation.y, id: e.pointerId };
  }, options);
  button.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.start;
    if (Math.abs(dx) > 3) moved = true;
    if (!moved) return;
    pivot.rotation.y = drag.angle + dx * 0.033;
    paint();
  }, options);
  button.addEventListener('lostpointercapture', () => { drag = null; }, options);
  button.addEventListener('click', e => {
    if (e.detail && moved) return;
    pivot.rotation.y += Math.PI / 3;
    paint();
  }, options);
  button.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    pivot.rotation.y += (e.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 8;
    paint();
  }, options);
  canvas.addEventListener('webglcontextlost', () => { button.hidden = true; }, options);
  canvas.setAttribute('aria-hidden', 'true');
  button.append(canvas);

  return {
    show,
    dispose() {
      disposed = true;
      events.abort();
      button.hidden = true;
      figure?.rig.dispose();
      for (const mesh of plinth.children) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
