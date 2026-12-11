/* Shared event contract. No vendor requests or replay initialization before consent. */
(function () {
  'use strict';
  if (window.__groupAnalyticsInstalled) return;
  var host = location.hostname.replace(/^www\./, ''), config;
  if (host === 'smart-soultion.com') config = ['smart',113756904,'ss-analytics-consent-v2','ss-google-analytics-consent-v1'];
  if (host === 'vedal-med.ru') config = ['vedal',112490942,'vedal.analytics.v2','vedal.google.analytics.v1'];
  if (host === 'c3ag.ru') config = ['c3ag',114300351,'c3ag.analytics.consent.v2'];
  if (host === 'astor-ai.ru') config = ['astor_site',114340712,'astor.site.analytics.v1'];
  if (host === 'globe.176-123-165-162.nip.io' || host === 'app.astor-ai.ru') config = ['astor_app',113931017,'astor.analytics.yandex.v1','astor.analytics.google.v1'];
  if (!config) return;
  window.__groupAnalyticsInstalled = true;
  function choice() {
    try {
      if (config[0] === 'c3ag' || config[0] === 'astor_site') return JSON.parse(localStorage.getItem(config[2]) || '{"yandex":true,"google":true}');
      if (config[0] === 'smart' || config[0] === 'vedal') {
        var y = localStorage.getItem(config[2]);
        var legacy = localStorage.getItem(config[0] === 'smart' ? 'ss-analytics-consent-v1' : 'vedal.analytics.v1');
        return {yandex:y ? ['yes','granted'].indexOf(y)>=0 : ['no','denied'].indexOf(legacy)<0, google:localStorage.getItem(config[3]) !== 'no'};
      }
      return {yandex:['yes','granted'].indexOf(localStorage.getItem(config[2])) >= 0, google:localStorage.getItem(config[3]) === 'yes'};
    } catch (_) { return {}; }
  }
  function emit(name, params) {
    var consent = choice(), data = Object.assign({site_surface:config[0]}, params || {});
    if (consent.yandex && typeof window.ym === 'function') window.ym(config[1], 'reachGoal', name, data);
    if (consent.google && typeof window.gtag === 'function') window.gtag('event', name, data);
  }
  // Mark private containers BEFORE loading Webvisor, including future React/chat DOM.
  function mask(root) {
    if (!root || !root.querySelectorAll) return;
    var selectors = 'form,input,textarea,[contenteditable="true"],[role="log"],.clio-panel,.clio-sheet,.clio-messages,#as-panel,#as-chat,#chatWidget,#chatLog,.assistant-panel,[data-analytics-private]';
    if (root.matches && root.matches(selectors)) root.classList.add('ym-hide-content','ym-disable-keys');
    root.querySelectorAll(selectors).forEach(function (el) { el.classList.add('ym-hide-content','ym-disable-keys'); });
  }
  mask(document);
  new MutationObserver(function (changes) {
    changes.forEach(function (change) { change.addedNodes.forEach(function (node) {
      if (node.nodeType !== 1) return;
      if (node.matches('form,input,textarea,[contenteditable="true"],[role="log"]')) node.classList.add('ym-hide-content','ym-disable-keys');
      mask(node);
    }); });
  }).observe(document.documentElement,{childList:true,subtree:true});
  var path = location.pathname, depths = {}, forms = new WeakSet(), videos = new WeakMap();
  function route() { if (path !== location.pathname) { path = location.pathname; depths = {}; } }
  document.addEventListener('scroll',function () {
    route();
    var height = document.documentElement.scrollHeight, viewport = innerHeight;
    if (height <= viewport || (!choice().yandex && !choice().google)) return;
    var depth = Math.min(100,Math.round((scrollY + viewport) / height * 100));
    [25,50,75,90,100].forEach(function (n) { if (depth >= n && !depths[n]) { depths[n] = true; emit('scroll_depth',{percent_scrolled:n}); } });
  },{passive:true});
  document.addEventListener('click',function (event) {
    var target = event.target instanceof Element ? event.target.closest('a') : null;
    if (!target) return;
    var raw = target.getAttribute('href') || '', channel = /^tel:/i.test(raw) ? 'phone' : /^mailto:/i.test(raw) ? 'email' : /^https:\/\/(t\.me|telegram\.me)\//i.test(raw) ? 'telegram' : /^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(raw) ? 'whatsapp' : null;
    if (channel) { emit('contact_click',{contact_channel:channel}); return; }
    try {
      var url = new URL(raw,location.origin);
      if (!/^https?:$/.test(url.protocol)) return;
      var ext = url.pathname.match(/\.(pdf|docx?|xlsx?|pptx?|zip|csv)$/i);
      if (ext) emit('download_click',{file_extension:ext[1].toLowerCase()});
      if (url.origin !== location.origin) emit('outbound_click',{link_domain:url.hostname});
    } catch (_) {}
  });
  document.addEventListener('focusin',function (event) {
    var form = event.target instanceof Element ? event.target.closest('form') : null;
    if (form && !forms.has(form) && (choice().yandex || choice().google)) { forms.add(form); emit('form_start'); }
  });
  document.addEventListener('submit',function () { emit('form_submit_attempt'); },true);
  ['play','timeupdate','ended'].forEach(function (type) { document.addEventListener(type,function (event) {
    var video = event.target;
    if (!(video instanceof HTMLVideoElement) || video.autoplay || video.loop || video.getAttribute('aria-hidden') === 'true') return;
    if (!choice().yandex && !choice().google) return;
    var reached = videos.get(video) || {}; videos.set(video,reached);
    if (type === 'play' && !reached.start) { reached.start = true; emit('video_start'); }
    if (type === 'ended' && !reached.end) { reached.end = true; emit('video_complete'); }
    if (type === 'timeupdate' && Number.isFinite(video.duration) && video.duration > 0) [25,50,75].forEach(function (n) {
      if (video.currentTime / video.duration * 100 >= n && !reached[n]) { reached[n] = true; emit('video_progress',{video_percent:n}); }
    });
  },true); });
})();

// Keep the notice above Vedalina's floating launcher, including phone safe areas.
(function () {
  var style = document.createElement('style');
  style.id = 'vedal-cookie-above-chat';
  style.textContent = 'html body aside[aria-label="Использование cookie"]{bottom:calc(112px + env(safe-area-inset-bottom, 0px))!important}';
  document.head.appendChild(style);
})();

;(function(){var s=document.createElement("style");s.id="analytics-compact-right";s.textContent=".ss-consent,.astor-analytics-notice,aside[aria-label=\"\u0418\u0441\u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u043d\u0438\u0435 cookie\"]{box-sizing:border-box!important;left:auto!important;right:12px!important;bottom:80px!important;width:220px!important;max-width:calc(100vw - 24px)!important;padding:10px!important;border-radius:10px!important;font-size:11px!important;line-height:1.4!important;gap:8px!important}.ss-consent p,.astor-analytics-notice p,aside[aria-label=\"\u0418\u0441\u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u043d\u0438\u0435 cookie\"] p{font-size:11px!important;line-height:1.4!important;margin:0 0 8px!important}.ss-consent button,.astor-analytics-notice button,aside[aria-label=\"\u0418\u0441\u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u043d\u0438\u0435 cookie\"] button{height:30px!important;min-height:30px!important;padding:5px 12px!important;font-size:12px!important;line-height:1.3!important}";document.head.appendChild(s);})();
