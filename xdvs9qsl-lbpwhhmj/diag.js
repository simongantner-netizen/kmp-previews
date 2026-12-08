(function () {
  var t0 = performance.now(), ereignisse = [], box = null, zustand = "";
  function ms() { return Math.round(performance.now() - t0); }
  function zeigen() { if (box) box.textContent = zustand + "\n" + ereignisse.join("\n"); }
  function out(s) { ereignisse.push(ms() + " " + s); zeigen(); }
  var original = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    out("play() rs=" + this.readyState + " t=" + this.currentTime.toFixed(2));
    var p = original.call(this);
    if (p && p.then) p.then(function () { out("play ok"); }, function (e) { out("play abgelehnt " + e.name); });
    return p;
  };
  addEventListener("pageshow", function (e) { out("pageshow persisted=" + e.persisted); });
  document.addEventListener("DOMContentLoaded", function () {
    box = document.createElement("pre");
    box.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:9999;background:rgba(0,0,0,.8);color:#fff;font:12px/1.35 ui-monospace,monospace;padding:8px 10px;margin:0;max-width:52vw;white-space:pre-wrap;pointer-events:none";
    document.body.appendChild(box);
    var v = document.querySelector("[data-held-video]");
    if (!v) { out("kein Video"); return; }
    out("DOM rs=" + v.readyState + " ruhig=" + document.documentElement.classList.contains("ruhig") + " autoplay=" + v.autoplay + " muted=" + v.muted + " poster=" + (v.getAttribute("poster") || "-").split("/").pop());
    ["loadedmetadata", "loadeddata", "canplay", "canplaythrough", "play", "playing", "pause", "ended", "suspend", "stalled", "waiting", "error", "emptied", "seeked"].forEach(function (ev) {
      v.addEventListener(ev, function () { out(ev + " rs=" + v.readyState + " t=" + v.currentTime.toFixed(2)); });
    });
    new MutationObserver(function () { out("html class: " + document.documentElement.className); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    var eb = document.querySelector("[data-held-ersatz-bild]");
    if (eb) eb.addEventListener("load", function () { out("Ersatzbild geladen " + eb.src.slice(0, 30)); });
    setInterval(function () {
      zustand = "jetzt " + ms() + " ms: t=" + v.currentTime.toFixed(2) + " paused=" + v.paused + " ended=" + v.ended + " ersatz=" + document.documentElement.classList.contains("held-ohne-video") + " rs=" + v.readyState;
      zeigen();
    }, 200);
  });
})();
