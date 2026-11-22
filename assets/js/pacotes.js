// Páginas dos pacotes: bloco "Novidades" lido do NEWS.md do repositório no GitHub,
// sempre com a versão mais recente (primeira seção do arquivo).
(function () {
  "use strict";
  var caixas = document.querySelectorAll(".nv-novidades[data-repo]");
  if (!caixas.length) return;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2">$1</a>');
  }
  // Converte a primeira seção ("# pacote x.y.z") do NEWS.md em HTML simples
  function primeiraSecao(md) {
    var linhas = md.replace(/\r/g, "").split("\n");
    var ini = -1, fim = linhas.length;
    for (var i = 0; i < linhas.length; i++) {
      if (/^#\s/.test(linhas[i])) { if (ini < 0) ini = i; else { fim = i; break; } }
    }
    if (ini < 0) return null;
    var titulo = linhas[ini].replace(/^#\s+/, "");
    var html = "", item = null, maxItens = 8, n = 0, cortado = false;
    function fechaItem() { if (item !== null) { html += "<li>" + inline(item.trim()) + "</li>"; item = null; } }
    var emLista = false;
    for (var j = ini + 1; j < fim; j++) {
      var l = linhas[j];
      if (/^##+\s/.test(l)) {
        fechaItem(); if (emLista) { html += "</ul>"; emLista = false; }
        if (n >= maxItens) { cortado = true; break; }
        html += "<h4>" + inline(l.replace(/^##+\s+/, "")) + "</h4>";
      } else if (/^\s*[*-]\s+/.test(l)) {
        fechaItem();
        if (n >= maxItens) { cortado = true; continue; }
        if (!emLista) { html += "<ul>"; emLista = true; }
        item = l.replace(/^\s*[*-]\s+/, ""); n++;
      } else if (/^\s+\S/.test(l) && item !== null) {
        item += " " + l.trim();
      } else if (!l.trim()) {
        fechaItem();
      } else {
        fechaItem(); if (emLista) { html += "</ul>"; emLista = false; }
        html += "<p>" + inline(l) + "</p>";
      }
    }
    fechaItem(); if (emLista) html += "</ul>";
    return { titulo: titulo, html: html, cortado: cortado };
  }

  caixas.forEach(function (box) {
    var repo = box.dataset.repo;
    var bruto = "https://raw.githubusercontent.com/" + repo + "/main/NEWS.md";
    var pagina = "https://github.com/" + repo + "/blob/main/NEWS.md";
    fetch(bruto)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (md) {
        var s = primeiraSecao(md);
        if (!s) throw new Error("NEWS vazio");
        box.innerHTML =
          '<div class="nv-novidades-cab"><span class="nv-novidades-versao"><i class="bi bi-stars"></i> ' + esc(s.titulo) + "</span>" +
          '<a href="' + pagina + '">Histórico completo <i class="bi bi-box-arrow-up-right"></i></a></div>' +
          '<div class="nv-novidades-corpo">' + s.html + "</div>" +
          (s.cortado ? '<p class="nv-novidades-mais"><a href="' + pagina + '">Ver todas as mudanças desta versão <i class="bi bi-arrow-right"></i></a></p>' : "") +
          '<p class="nv-novidades-nota">Texto do arquivo NEWS.md do pacote, mantido no GitHub.</p>';
      })
      .catch(function () {
        box.innerHTML = '<p>Não foi possível carregar as novidades agora. Consulte o <a href="' + pagina + '">NEWS.md no GitHub</a>.</p>';
      });
  });
})();
