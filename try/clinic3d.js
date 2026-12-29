'use strict';
// 試玩診所的平面導覽。病例與獸醫操作仍由 PAGE.clinic 管理。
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
  function open(sc, arg) {
    const referral = PAGE.clinic.arrive(arg);
    const preferred = referral?.vet ? 'vet' : referral ? 'reception' : 'waiting';
    const first = Object.hasOwn(rooms, arg?.room) ? arg.room : preferred;
    sc.innerHTML = `<div class="cl3-nav"><div class="cl3-list"></div><section class="cl3-action" aria-live="polite"></section></div>`;
    const list = $('.cl3-list', sc), action = $('.cl3-action', sc);
    for (const [key, [name]] of Object.entries(rooms)) {
      const button = el(btn(name, 'w'), list);
      button.dataset.clinicRoom = key;
      tap(button, () => select(key));
    }

    function select(room) {
      for (const button of list.children) button.setAttribute('aria-pressed', String(button.dataset.clinicRoom === room));
      action.replaceChildren();
      el('<h2>'+zh(rooms[room][0])+'</h2>', action);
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
