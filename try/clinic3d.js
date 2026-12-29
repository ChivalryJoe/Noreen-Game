'use strict';
// 試玩診所的室內導覽。病例與獸醫操作仍由 PAGE.clinic 管理。
(() => {
  const rooms = {
    reception: ['掛號櫃臺', '開始看診'],
    waiting: ['候診區', '看看候診的居民'],
    consult: ['問診室', '打開病例本'],
    exam: ['檢查室', '開始看診'],
    imaging: ['影像檢查室', '開始看診'],
    treatment: ['治療室', '開始看診'],
    education: ['衛教區', '打開病例本'],
    vet: ['獸醫診間', '進入獸醫室']
  };
  let renderer;

  function view(canvas, markers, fallback) {
    if (typeof ClinicInterior === 'undefined' || typeof THREE === 'undefined') return null;
    const G = THREE;
    if (!renderer) {
      const surface = document.createElement('canvas');
      const context = surface.getContext('webgl2', { antialias: true });
      if (!context) return null;
      renderer = new G.WebGLRenderer({ canvas: surface, context, antialias: true });
      renderer.setSize(936, 864, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = G.PCFSoftShadowMap;
    }
    if (renderer.getContext().isContextLost()) return null;
    const interior = ClinicInterior.build(G);
    if (!interior) return null;
    const scene = new G.Scene();
    scene.background = new G.Color(0xe4efe8);
    scene.add(interior.scene, new G.HemisphereLight(0xfff7ec, 0xb6bdaf, 1.6));
    const sun = new G.DirectionalLight(0xffebd0, 1.65);
    sun.position.set(-6, 13, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, far: 32 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = .035;
    sun.shadow.autoUpdate = false;
    sun.shadow.needsUpdate = true;
    scene.add(sun);
    const camera = new G.OrthographicCamera(-9, 9, 8.31, -8.31, .1, 80);
    const point = new G.Vector3();
    const surface = renderer.domElement;
    canvas.prepend(surface);
    fallback.hidden = true;

    function show(key) {
      const [x, z] = interior.rooms[key] || [0, 0];
      camera.zoom = key ? 2.05 : 1;
      camera.position.set(x + 1.6, 15, z + 13);
      camera.lookAt(x, key ? .45 : 0, z);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      for (const marker of markers.children) {
        const [mx, mz] = interior.rooms[marker.dataset.clinicPin];
        point.set(mx, .55, mz).project(camera);
        marker.hidden = !!key;
        marker.style.left = (point.x + 1) * 50 + '%';
        marker.style.top = (1 - point.y) * 50 + '%';
      }
    }

    let currentRoom;
    function lost(event) {
      event.preventDefault();
      surface.hidden = true;
      markers.hidden = true;
      fallback.hidden = false;
    }
    function restored() {
      sun.shadow.needsUpdate = true;
      if (currentRoom !== undefined) refresh(currentRoom);
    }
    surface.hidden = false;
    surface.addEventListener('webglcontextlost', lost);
    surface.addEventListener('webglcontextrestored', restored);
    KIT.stops.push(() => {
      surface.removeEventListener('webglcontextlost', lost);
      surface.removeEventListener('webglcontextrestored', restored);
      surface.remove();
      const resources = new Set();
      interior.scene.traverse(object => {
        if (object.geometry) resources.add(object.geometry);
        for (const material of [].concat(object.material || [])) {
          resources.add(material);
          for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
        }
      });
      for (const resource of resources) resource.dispose();
      sun.shadow.dispose();
      renderer.renderLists.dispose();
    });
    function refresh(key) {
      currentRoom = key;
      if (!renderer.getContext().isContextLost()) {
        surface.hidden = false;
        markers.hidden = false;
        fallback.hidden = true;
        show(key);
      }
    }
    return refresh;
  }

  function open(sc, arg) {
    const referral = PAGE.clinic.arrive(arg);
    const preferred = referral?.vet ? 'vet' : referral ? 'reception' : '';
    const first = Object.hasOwn(rooms, arg?.room) ? arg.room : preferred;
    sc.innerHTML = `<div class="cl3-view"><div class="cl3-fallback">${zh('請從右邊選擇診所空間。')}</div>
      <div class="cl3-pins" hidden></div></div>
      <div class="cl3-nav">
        ${btn('看全景', 'w cl3-overview')}
        <div class="cl3-list"></div>
        <div class="cl3-action" hidden></div>
      </div>`;
    const canvas = $('.cl3-view', sc), markers = $('.cl3-pins', sc);
    const list = $('.cl3-list', sc), action = $('.cl3-action', sc);
    for (const [key, [name]] of Object.entries(rooms)) {
      const button = el(btn(name, 'w'), list);
      button.dataset.clinicRoom = key;
      tap(button, () => select(key));
      const pin = el(`<button class="cl3-pin" data-clinic-pin="${key}">${zh(name)}</button>`, markers);
      tap(pin, () => { select(key); button.focus(); });
    }
    const show = view(canvas, markers, $('.cl3-fallback', sc));
    const overview = $('.cl3-overview', sc);
    tap(overview, () => select(''));

    function select(room) {
      overview.setAttribute('aria-pressed', String(!room));
      for (const button of list.children) button.setAttribute('aria-pressed', String(button.dataset.clinicRoom === room));
      action.hidden = !room;
      action.replaceChildren();
      show?.(room);
      if (!room) return;
      const admit = referral && room === preferred;
      if (admit && referral.name) el(`<p>${zh(referral.name)}</p>`, action);
      const button = el(btn(admit ? '接待' : rooms[room][1], 'g'), action);
      button.dataset.clinicAction = room;
      tap(button, () => {
        if (admit) PAGE.clinic.admit();
        else if (room === 'vet') PAGE.clinic.vetRoom();
      else go('clinic', { back: 'clinic3d', room: room === 'education' ? 'consult' : room, returnRoom: room });
      });
    }
    select(first);
  }

  PAGE.clinic3d = { t: '蟹蟹診所', back: () => PAGE.clinic.leave('home'), open };
})();
