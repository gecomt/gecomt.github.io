/* GECOMT: recursos ao final dos posts do blog (adaptado do site do ContabiliDados)
   - "Leia também": até 3 posts com categorias em comum (índice JSON em /blog/)
   - "Como citar" em ABNT (NBR 6023:2018) e BibTeX, com botão de copiar
   - "Compartilhe": WhatsApp, LinkedIn, X, e-mail e copiar link
   Os dados da citação vêm das metatags citation_* geradas pelo Quarto
   (google-scholar: true em blog/posts/_metadata.yml). */
(function () {
  "use strict";
  var caminho = location.pathname;
  if (!/\/blog\/posts\/[^/]+\/(index\.html)?$/.test(caminho)) return;
  var main = document.getElementById("quarto-document-content");
  if (!main) return;

  var SITE = "Blog do GECOMT";
  var CIDADE = "Mossoró";
  var ENTIDADE = "GRUPO DE ESTUDOS SOBRE CONTABILIDADE E MERCADO DE TRABALHO";
  var MESES = ["jan.", "fev.", "mar.", "abr.", "maio", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
  var SUFIXOS = ["filho", "filha", "júnior", "junior", "jr.", "neto", "neta", "sobrinho", "sobrinha"];

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function meta(nome) {
    return Array.prototype.map.call(document.querySelectorAll('meta[name="' + nome + '"]'),
      function (m) { return (m.getAttribute("content") || "").trim(); }).filter(Boolean);
  }
  function dataBR(d) { return d.getDate() + " " + MESES[d.getMonth()] + " " + d.getFullYear(); }
  function copiar(texto, botao) {
    var ok = function () {
      var orig = botao.innerHTML;
      botao.innerHTML = '<i class="bi bi-check2" aria-hidden="true"></i> Copiado';
      setTimeout(function () { botao.innerHTML = orig; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(ok, function () { prompt("Copie:", texto); });
    } else { prompt("Copie:", texto); }
  }
  function antesDoTopo(no) {
    var apendice = document.getElementById("quarto-appendix");
    if (apendice && apendice.parentNode) { apendice.parentNode.insertBefore(no, apendice); return; }
    var topo = document.getElementById("quarto-back-to-top");
    if (topo && topo.parentNode === main) main.insertBefore(no, topo); else main.appendChild(no);
  }

  /* ---------- dados do post ---------- */
  var url = meta("citation_fulltext_html_url")[0] || (location.origin + caminho.replace(/index\.html$/, ""));
  var titulo = (meta("citation_title")[0] || (document.querySelector("h1.title") || {}).textContent || document.title).trim();
  var autores = meta("citation_author");
  if (!autores.length) {
    var p = document.querySelector(".quarto-title-meta-contents p:not(.date)");
    if (p) autores = p.textContent.split(/,| e /).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  var dataPub = (meta("citation_publication_date")[0] || meta("citation_online_date")[0] || "").replace(/\//g, "-");
  var data = /^\d{4}-\d{2}-\d{2}/.test(dataPub) ? new Date(dataPub.slice(0, 10) + "T12:00:00") : null;
  var hoje = new Date();

  function ehEntidade(nome) { return /gecomt|equipe|grupo de estudos/i.test(nome); }
  // Autor pessoal no padrão ABNT: SOBRENOME, Prenomes (com Filho, Júnior, Neto etc.)
  function abnt(nome) {
    if (ehEntidade(nome)) return ENTIDADE;
    var partes = nome.trim().split(/\s+/);
    if (partes.length < 2) return nome.toUpperCase();
    var sob = partes.pop();
    if (SUFIXOS.indexOf(sob.toLowerCase()) >= 0 && partes.length > 1) sob = partes.pop() + " " + sob;
    return sob.toUpperCase() + ", " + partes.join(" ");
  }
  function bibNome(nome) {
    if (ehEntidade(nome)) return "{Grupo de Estudos sobre Contabilidade e Mercado de Trabalho}";
    var partes = nome.trim().split(/\s+/);
    if (partes.length < 2) return nome;
    var sob = partes.pop();
    if (SUFIXOS.indexOf(sob.toLowerCase()) >= 0 && partes.length > 1) sob = partes.pop() + " " + sob;
    return sob + ", " + partes.join(" ");
  }

  /* ---------- Como citar ---------- */
  var aut = autores.length > 3 ? abnt(autores[0]) + " et al." : autores.map(abnt).join("; ");
  var ref = (aut ? esc(aut) + ". " : "") + esc(titulo) + ". <strong>" + SITE + "</strong>, " + CIDADE +
    (data ? ", " + dataBR(data) : "") + ". Disponível em: " + esc(url) + ". Acesso em: " + dataBR(hoje) + ".";
  var refTxt = ref.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  var primeiro = autores[0] && !ehEntidade(autores[0]) ? autores[0].split(/\s+/).pop() : "gecomt";
  var chave = primeiro.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "") +
    (data ? data.getFullYear() : "");
  var bib = "@online{" + chave + ",\n" +
    "  author       = {" + autores.map(bibNome).join(" and ") + "},\n" +
    "  title        = {" + titulo + "},\n" +
    "  organization = {" + SITE + "},\n" +
    (data ? "  date         = {" + dataPub.slice(0, 10) + "},\n" : "") +
    "  url          = {" + url + "},\n" +
    "  urldate      = {" + hoje.toISOString().slice(0, 10) + "},\n" +
    "  langid       = {portuguese}\n}";

  var citar = el("section", "nv-extra nv-citar");
  citar.innerHTML =
    '<h2 class="nv-extra-tit">Como citar</h2>' +
    '<div class="nv-citar-abas" role="tablist">' +
      '<button type="button" class="ativa" data-fmt="abnt" role="tab" aria-selected="true">ABNT</button>' +
      '<button type="button" data-fmt="bib" role="tab" aria-selected="false">BibTeX</button></div>' +
    '<div class="nv-citar-caixa" data-fmt="abnt"><p>' + ref + "</p></div>" +
    '<div class="nv-citar-caixa" data-fmt="bib" hidden><pre>' + esc(bib) + "</pre></div>" +
    '<button type="button" class="nv-share nv-citar-copiar"><i class="bi bi-clipboard" aria-hidden="true"></i> Copiar citação</button>';
  var fmt = "abnt";
  citar.querySelectorAll(".nv-citar-abas button").forEach(function (b) {
    b.addEventListener("click", function () {
      fmt = b.dataset.fmt;
      citar.querySelectorAll(".nv-citar-abas button").forEach(function (x) {
        x.classList.toggle("ativa", x === b); x.setAttribute("aria-selected", x === b);
      });
      citar.querySelectorAll(".nv-citar-caixa").forEach(function (c) { c.hidden = c.dataset.fmt !== fmt; });
    });
  });
  citar.querySelector(".nv-citar-copiar").addEventListener("click", function () { copiar(fmt === "abnt" ? refTxt : bib, this); });

  /* ---------- Compartilhe ---------- */
  var txt = encodeURIComponent(titulo + " | " + SITE);
  var u = encodeURIComponent(url);
  var share = el("section", "nv-extra nv-compartilhar");
  share.innerHTML =
    '<h2 class="nv-extra-tit">Compartilhe</h2><div class="nv-share-botoes">' +
    '<a class="nv-share" href="https://wa.me/?text=' + txt + "%20" + u + '" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> WhatsApp</a>' +
    '<a class="nv-share" href="https://www.linkedin.com/sharing/share-offsite/?url=' + u + '" target="_blank" rel="noopener"><i class="bi bi-linkedin" aria-hidden="true"></i> LinkedIn</a>' +
    '<a class="nv-share" href="https://x.com/intent/post?text=' + txt + "&url=" + u + '&via=gecomt_ufersa" target="_blank" rel="noopener"><i class="bi bi-twitter-x" aria-hidden="true"></i> X</a>' +
    '<a class="nv-share" href="mailto:?subject=' + txt + "&body=" + u + '"><i class="bi bi-envelope" aria-hidden="true"></i> E-mail</a>' +
    '<button type="button" class="nv-share" data-copiar-link><i class="bi bi-link-45deg" aria-hidden="true"></i> Copiar link</button></div>' +
    '<p class="nv-assinar"><i class="bi bi-envelope-paper" aria-hidden="true"></i> Receba os próximos posts ' +
    '<a href="https://blogtrottr.com/?subscribe=https://gecomt.github.io/blog/index.xml" rel="noopener">por e-mail</a> ou pelo <a href="/blog/index.xml">RSS</a>.</p>';
  share.querySelector("[data-copiar-link]").addEventListener("click", function () { copiar(url, this); });

  /* ---------- Leia também ---------- */
  var leia = el("section", "nv-extra nv-leia");
  function montaRelacionados(indice) {
    var GENERICAS = { "Anúncio": 1, "GECOMT": 1 };
    var atual = caminho.replace(/index\.html$/, "");
    var este = indice.filter(function (p) { return p.u === atual; })[0];
    var minhas = (este ? este.c : []).filter(function (c) { return !GENERICAS[c]; });
    var outros = indice.filter(function (p) { return p.u !== atual; });
    var pontuados = outros.map(function (p) {
      return { p: p, s: p.c.filter(function (c) { return minhas.indexOf(c) >= 0; }).length };
    });
    pontuados.sort(function (a, b) { return b.s - a.s || (b.p.d > a.p.d ? 1 : b.p.d < a.p.d ? -1 : 0); });
    // relacionados primeiro; se faltarem, completa com os mais recentes
    var top = pontuados.slice(0, 3).map(function (x) { return x.p; });
    if (!top.length) return false;
    leia.innerHTML = '<h2 class="nv-extra-tit">Leia também</h2><div class="nv-leia-grade">' + top.map(function (p) {
      var d = p.d ? dataBR(new Date(p.d + "T12:00:00")) : "";
      return '<a class="nv-leia-card" href="' + esc(p.u) + '">' +
        (p.i ? '<img src="' + esc(p.i) + '" alt="" loading="lazy">' : "") +
        '<span class="nv-leia-txt"><span class="nv-leia-tit">' + esc(p.t) + "</span>" +
        '<span class="nv-leia-meta">' + esc(d) + "</span></span></a>";
    }).join("") + "</div>";
    return true;
  }

  /* ---------- Sobre o autor (dados de equipe/membros.yml, via /equipe.html) ---------- */
  var autorBox = el("section", "nv-extra nv-autor");
  var ICONES = { Lattes: "mortarboard-fill", ORCID: "person-badge", GitHub: "github", Site: "globe2", "E-mail": "envelope" };
  function norm(t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
  function cartaoAutor(m) {
    var perfil = m.s ? "/equipe/" + m.s + ".html" : "";
    var links = (m.l || []).map(function (l) {
      return '<a href="' + esc(l[1]) + '" title="' + esc(l[0]) + '" aria-label="' + esc(l[0]) + '"><i class="bi bi-' + (ICONES[l[0]] || "link-45deg") + '"></i></a>';
    }).join("");
    return '<div class="nv-autor-item">' +
      (m.i ? '<img class="nv-autor-foto" src="' + esc(m.i) + '" alt="Foto de ' + esc(m.n) + '" loading="lazy">' : "") +
      '<div class="nv-autor-txt"><p class="nv-autor-nome">' + (perfil ? '<a href="' + perfil + '">' + esc(m.n) + "</a>" : esc(m.n)) + "</p>" +
      (m.f ? '<p class="nv-autor-funcao">' + esc(m.f) + "</p>" : "") +
      (m.d ? '<p class="nv-autor-desc">' + esc(m.d) + "</p>" : "") +
      '<div class="nv-autor-links">' + links + (perfil ? '<a class="nv-autor-perfil" href="' + perfil + '">Perfil e publicações <i class="bi bi-arrow-right"></i></a>' : "") + "</div>" +
      "</div></div>";
  }
  function montaAutores(membros) {
    var achados = [], entidade = false;
    autores.forEach(function (a) {
      if (ehEntidade(a)) { entidade = true; return; }
      var m = membros.filter(function (x) { return norm(x.a) === norm(a) || norm(x.n).indexOf(norm(a)) >= 0; })[0];
      if (m) achados.push(m);
    });
    // nomes do autor no cabeçalho viram links para o perfil
    document.querySelectorAll(".quarto-title-meta-contents p.author, .quarto-title-meta-contents p:not(.date)").forEach(function (p) {
      var m = membros.filter(function (x) { return x.s && norm(x.a) === norm(p.textContent); })[0];
      if (m && !p.querySelector("a")) p.innerHTML = '<a href="/equipe/' + m.s + '.html">' + esc(p.textContent.trim()) + "</a>";
    });
    var html = achados.map(cartaoAutor).join("");
    if (entidade) {
      html += '<div class="nv-autor-item"><img class="nv-autor-foto nv-autor-logo" src="/assets/images/gecomt_emblema_transparente_fundo_escuro.svg" alt="Emblema do GECOMT">' +
        '<div class="nv-autor-txt"><p class="nv-autor-nome"><a href="/sobre.html">Equipe GECOMT</a></p>' +
        '<p class="nv-autor-funcao">Grupo de Estudos sobre Contabilidade e Mercado de Trabalho (UFERSA)</p>' +
        '<p class="nv-autor-desc">Texto produzido coletivamente pelos integrantes do grupo de pesquisa.</p>' +
        '<div class="nv-autor-links"><a class="nv-autor-perfil" href="/equipe.html">Conheça a equipe <i class="bi bi-arrow-right"></i></a></div></div></div>';
    }
    if (!html) return false;
    var n = achados.length + (entidade ? 1 : 0);
    autorBox.innerHTML = '<h2 class="nv-extra-tit">' + (n > 1 ? "Sobre os autores" : "Sobre o autor") + "</h2>" + html;
    return true;
  }

  var bloco = el("div", "nv-pos-post");
  bloco.appendChild(citar);
  bloco.appendChild(share);
  antesDoTopo(bloco);
  function indiceJSON(pagina, id) {
    return fetch(pagina, { credentials: "same-origin" })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var re = new RegExp('<script type="application/json" id="' + id + '">([\\s\\S]*?)</script>');
        var m = html.match(re);
        return m ? JSON.parse(m[1]) : null;
      });
  }
  indiceJSON("/equipe.html", "nv-membros")
    .then(function (membros) { if (membros && montaAutores(membros)) bloco.insertBefore(autorBox, bloco.firstChild); })
    .catch(function () { /* sem dados da equipe */ });
  indiceJSON("/blog/index.html", "nv-indice-posts")
    .then(function (indice) {
      if (!indice) return;
      var atual = caminho.replace(/index\.html$/, "");
      var este = indice.filter(function (p) { return p.u === atual; })[0];
      if (este) poeCapa(este.i);
      if (montaRelacionados(indice)) bloco.insertBefore(leia, citar);
    })
    .catch(function () { /* sem índice, segue sem "Leia também" */ });

  /* ---------- Barra de progresso de leitura ---------- */
  var barra = el("div", "nv-progresso");
  barra.setAttribute("aria-hidden", "true");
  document.body.appendChild(barra);
  var agendado = false;
  function progresso() {
    agendado = false;
    var r = main.getBoundingClientRect();
    var total = r.height - window.innerHeight * 0.6;
    var feito = Math.min(1, Math.max(0, -r.top / (total > 0 ? total : 1)));
    barra.style.transform = "scaleX(" + feito.toFixed(4) + ")";
  }
  window.addEventListener("scroll", function () { if (!agendado) { agendado = true; requestAnimationFrame(progresso); } }, { passive: true });
  window.addEventListener("resize", progresso);
  progresso();

  /* ---------- Imagem de capa ao fundo do cabeçalho (imagem do post, do índice do blog) ---------- */
  function poeCapa(img) {
    var banner = document.querySelector(".quarto-title-banner");
    if (!img || !banner) return;
    banner.style.setProperty("--nv-capa", 'url("' + String(img).replace(/"/g, "%22") + '")');
    banner.classList.add("nv-com-capa");
  }
})();
