// Página inicial: preenche "O mercado de trabalho agora" com dashboard/data/destaques.json
(function () {
  "use strict";
  if (!document.body.classList.contains("gecomt-home")) return;
  var box = document.getElementById("nv-indicadores");
  if (!box) return;

  var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var nf = function (v, d) { return Number(v).toLocaleString("pt-BR", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var sinal = function (v, d) { return (v > 0 ? "+" : v < 0 ? "−" : "") + nf(Math.abs(v), d); };
  var mesAno = function (iso) { var p = String(iso).split("-"); return MES[+p[1] - 1] + "/" + p[0]; };
  var dataBR = function (iso) { var p = String(iso).split("-"); return p[2] + "/" + p[1] + "/" + p[0]; };

  function poe(chave, texto, classe) {
    var e = box.parentElement.querySelector('[data-ind="' + chave + '"]');
    if (!e) return;
    e.innerHTML = texto;
    if (classe) e.classList.add(classe);
  }
  function seta(v, bomQuandoSobe) {
    if (!v) return ["", ""];
    var sobe = v > 0;
    var bom = bomQuandoSobe ? sobe : !sobe;
    return ['<i class="bi bi-arrow-' + (sobe ? "up" : "down") + '-right"></i> ', bom ? "nv-bom" : "nv-ruim"];
  }

  fetch("/dashboard/data/destaques.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      var de = d.desocupacao, re = d.rendimento, cg = d.caged, ct = d.contabeis, s;

      poe("desoc", nf(de.valor, 1) + "%");
      if (de.ano_anterior != null) {
        var dv = Math.round((de.valor - de.ano_anterior) * 10) / 10;
        s = seta(dv, false);
        poe("desoc-var", s[0] + sinal(dv, 1) + " p.p. em 12 meses", s[1]);
      }
      poe("desoc-ref", "Trimestre móvel até " + mesAno(de.data) + " · PNAD Contínua");

      poe("rend", "R$ " + nf(re.valor));
      if (re.ano_anterior) {
        var rv = (re.valor / re.ano_anterior - 1) * 100;
        s = seta(rv, true);
        poe("rend-var", s[0] + sinal(rv, 1) + "% em 12 meses", s[1]);
      }
      poe("rend-ref", "Trimestre móvel até " + mesAno(re.data) + " · PNAD Contínua");

      poe("caged", sinal(cg.saldo_mes));
      s = seta(cg.saldo_12m, true);
      poe("caged-var", s[0] + sinal(cg.saldo_12m) + " em 12 meses", s[1]);
      poe("caged-ref", "Saldo de " + mesAno(cg.data) + " · Novo CAGED");

      poe("cont", nf(ct.vinculos));
      s = seta(ct.saldo_12m, true);
      poe("cont-var", s[0] + "saldo de " + sinal(ct.saldo_12m) + " em 12 meses", s[1]);
      poe("cont-ref", "Vínculos ativos na RAIS " + ct.rais_ano + " · 8 ocupações");

      poe("atualizado", "Dados atualizados em " + dataBR(d.atualizado_em) + ".");
      box.classList.add("nv-carregado");
    })
    .catch(function () {
      box.parentElement.querySelector(".nv-agora-rodape").innerHTML =
        'Não foi possível carregar os indicadores agora. <a href="/dashboard/">Abrir o Painel <i class="bi bi-arrow-right"></i></a>';
    });
})();
