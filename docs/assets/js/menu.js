// Menu do site do GECOMT: painel "Produção" com cartões, barra compacta ao rolar
// e redes sociais no menu do celular.
(function () {
  "use strict";

  var PRODUCAO = [
    { fim: "pacotes/datacaged.html", icone: "box-seam", desc: "Microdados do CAGED em R, com DuckDB" },
    { fim: "pacotes/datarais.html", icone: "boxes", desc: "Quatro décadas de RAIS em R" },
    { fim: "dashboard/index.html", icone: "bar-chart-line", desc: "PNAD Contínua, Novo CAGED e RAIS" },
    { fim: "producao.html#dados-abertos", icone: "database", desc: "Espelhos dos microdados no Hugging Face" }
  ];

  var REDES = [
    ["https://github.com/gecomt", "github", "GitHub"],
    ["https://instagram.com/gecomt.ufersa", "instagram", "Instagram"],
    ["https://x.com/gecomt_ufersa", "twitter-x", "X"],
    ["https://www.youtube.com/@gecomt", "youtube", "YouTube"],
    ["/blog/index.xml", "rss", "RSS do blog"]
  ];

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function montaProducao() {
    var toggles = document.querySelectorAll(".navbar .dropdown-toggle");
    var menu = null;
    toggles.forEach(function (t) {
      if (/Produ/.test(t.textContent)) menu = t.parentElement.querySelector(".dropdown-menu");
    });
    if (!menu || menu.classList.contains("nv-mega")) return;
    menu.classList.add("nv-mega");

    menu.querySelectorAll("a.dropdown-item").forEach(function (a) {
      var href = a.getAttribute("href") || "";
      var info = PRODUCAO.filter(function (p) { return href.indexOf(p.fim) !== -1; })[0];
      var nome = a.textContent.trim();
      if (info) {
        a.classList.add("nv-mega-item");
        a.innerHTML = "";
        a.appendChild(el("span", "nv-mega-ic", '<i class="bi bi-' + info.icone + '"></i>'));
        var txt = el("span", "nv-mega-txt");
        txt.appendChild(el("strong", null, nome.replace(/\s*\(.*\)$/, "")));
        txt.appendChild(el("small", null, info.desc));
        a.appendChild(txt);
      } else {
        a.classList.add("nv-mega-todos");
        a.innerHTML = nome + ' <i class="bi bi-arrow-right"></i>';
        a.closest("li").classList.add("nv-mega-rodape");
      }
    });
  }

  function redesNoCelular() {
    var col = document.querySelector("#navbarCollapse");
    if (!col || col.querySelector(".nv-menu-redes")) return;
    var box = el("div", "nv-menu-redes");
    REDES.forEach(function (r) {
      var a = el("a", null, '<i class="bi bi-' + r[1] + '"></i>');
      a.href = r[0];
      a.setAttribute("aria-label", "GECOMT: " + r[2]);
      box.appendChild(a);
    });
    col.appendChild(box);
  }

  function rolagem() {
    var ativo = false;
    function aplica() {
      var r = window.scrollY > 12;
      if (r !== ativo) {
        ativo = r;
        document.body.classList.toggle("nv-rolado", r);
      }
    }
    window.addEventListener("scroll", aplica, { passive: true });
    aplica();
  }

  // Link "Pular para o conteúdo" (primeiro item da página para quem navega por teclado)
  function pularConteudo() {
    if (document.querySelector(".nv-pular")) return;
    var alvo = document.getElementById("quarto-document-content") || document.querySelector("main") ||
               document.querySelector(".page-layout-custom, #quarto-content");
    if (!alvo) return;
    if (!alvo.id) alvo.id = "conteudo";
    if (!alvo.hasAttribute("tabindex")) alvo.setAttribute("tabindex", "-1");
    var a = el("a", "nv-pular", "Pular para o conteúdo");
    a.href = "#" + alvo.id;
    a.addEventListener("click", function (ev) { ev.preventDefault(); alvo.focus(); alvo.scrollIntoView(); });
    document.body.insertBefore(a, document.body.firstChild);
  }

  function inicia() {
    pularConteudo();
    montaProducao();
    redesNoCelular();
    rolagem();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inicia);
  else inicia();
})();
