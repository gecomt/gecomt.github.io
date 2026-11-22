// Página individual de membro (equipe/<slug>.qmd): preenche o cabeçalho do perfil
// com os dados de equipe/membros.yml, publicados em /equipe.html (JSON "nv-membros").
(function () {
  "use strict";
  var box = document.querySelector(".nv-perfil[data-membro]");
  if (!box) return;
  var ICONES = { Lattes: "mortarboard-fill", ORCID: "person-badge", GitHub: "github", Site: "globe2", "E-mail": "envelope" };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  fetch("/equipe.html", { credentials: "same-origin" })
    .then(function (r) { return r.text(); })
    .then(function (html) {
      var m = html.match(/<script type="application\/json" id="nv-membros">([\s\S]*?)<\/script>/);
      if (!m) return;
      var p = JSON.parse(m[1]).filter(function (x) { return x.s === box.dataset.membro; })[0];
      if (!p) return;
      var links = (p.l || []).map(function (l) {
        return '<a href="' + esc(l[1]) + '" title="' + esc(l[0]) + '" aria-label="' + esc(l[0]) + '"><i class="bi bi-' + (ICONES[l[0]] || "link-45deg") + '"></i> ' + esc(l[0]) + "</a>";
      }).join("");
      box.innerHTML =
        (p.i ? '<img class="nv-autor-foto" src="' + esc(p.i) + '" alt="Foto de ' + esc(p.n) + '">' : "") +
        '<div class="nv-autor-txt">' +
        (p.f ? '<p class="nv-autor-funcao">' + esc(p.f) + "</p>" : "") +
        (p.d ? '<p class="nv-autor-desc">' + esc(p.d) + "</p>" : "") +
        '<div class="nv-autor-links nv-perfil-links">' + links + "</div></div>";
    })
    .catch(function () {});
})();
