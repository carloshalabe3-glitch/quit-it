// Runs before the page, only in the iPhone app. Gives app.js the native features and
// keeps a second copy of the saved data in the app's own protected file.
(function () {
  var boot = /*BOOT*/{}/*END*/;
  function send(name, body) {
    return window.webkit.messageHandlers.quitit.postMessage(Object.assign({ name: name }, body || {}));
  }

  // iOS can clear web storage; if it ever does, put the saved copy back before the page reads it.
  var saved = boot.saved || {};
  if (localStorage.getItem('ledger.v1') === null && saved['ledger.v1']) {
    Object.keys(saved).forEach(function (key) { localStorage.setItem(key, saved[key]); });
  }
  function mirror() {
    var copy = {};
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (key.indexOf('ledger.') === 0) copy[key] = localStorage.getItem(key);
    }
    send('save', { data: copy });
  }
  ['setItem', 'removeItem', 'clear'].forEach(function (method) {
    var original = Storage.prototype[method];
    Storage.prototype[method] = function () {
      original.apply(this, arguments);
      if (this === window.localStorage) mirror();
    };
  });

  // Same swipe-from-the-edge as the Home Screen web app.
  Object.defineProperty(navigator, 'standalone', { value: true });

  new MutationObserver(function () {
    send('theme', { dark: document.documentElement.getAttribute('data-theme') === 'dark' });
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-theme'] });

  window.QuitItNative = {
    version: boot.version,
    language: boot.language,
    faceId: !!boot.faceId,
    checkFaceId: function () { return send('faceId').catch(function () { return false; }); },
    share: function (image, filename) { return send('share', { image: image, filename: filename }).catch(function () { return false; }); },
    feedback: function (to, subject) { return send('feedback', { to: to, subject: subject }).catch(function () { return false; }); },
    haptic: function (kind) { send('haptic', { kind: kind }); }
  };
})();
