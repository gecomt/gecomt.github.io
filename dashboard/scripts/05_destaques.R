# ---------------------------------------------------------------------------
# Painel do Mercado de Trabalho (GECOMT): destaques para a página inicial
# Lê os arquivos exportados em dashboard/data/ e grava destaques.json com os
# últimos valores de alguns indicadores (consumido por assets/js/inicio.js).
#
# Uso: Rscript dashboard/scripts/05_destaques.R
# ---------------------------------------------------------------------------
suppressPackageStartupMessages({
  library(dplyr)
  library(readr)
  library(jsonlite)
})

out <- Sys.getenv("PAINEL_OUT", "dashboard/data")
le  <- function(f) read_csv(file.path(out, f), show_col_types = FALSE, progress = FALSE)

ind <- le("pnadc_indicadores.csv")
ultimo_ind <- function(cod) {
  s <- ind |> filter(indicador == cod) |> arrange(data)
  u <- tail(s, 1)
  a <- s |> filter(data == u$data - 365 | data == seq(u$data, by = "-1 year", length.out = 2)[2])
  list(data = format(u$data), valor = u$valor, ano_anterior = if (nrow(a)) a$valor[1] else NA)
}

cg <- le("caged_uf_secao.csv") |> group_by(data) |> summarise(saldo = sum(saldo), .groups = "drop") |> arrange(data)
cc <- le("caged_contabil.csv") |> group_by(data) |> summarise(saldo = sum(saldo), .groups = "drop") |> arrange(data)
rc <- le("rais_contabil.csv")

dest <- list(
  desocupacao = ultimo_ind("tx_desocup"),
  rendimento  = ultimo_ind("rend_medio"),
  caged = list(data = format(max(cg$data)), saldo_mes = tail(cg$saldo, 1), saldo_12m = sum(tail(cg$saldo, 12))),
  contabeis = list(
    rais_ano = max(rc$ano),
    vinculos = sum(rc$vinculos[rc$ano == max(rc$ano)]),
    caged_data = format(max(cc$data)),
    saldo_12m = sum(tail(cc$saldo, 12))
  ),
  atualizado_em = format(Sys.Date())
)
write_json(dest, file.path(out, "destaques.json"), auto_unbox = TRUE, pretty = TRUE, digits = NA)
message("destaques.json gravado")
