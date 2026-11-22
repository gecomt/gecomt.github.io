# ---------------------------------------------------------------------------
# Painel do Mercado de Trabalho (GECOMT): há competência nova do Novo CAGED?
# Compara a competência mais recente no espelho do Hugging Face (datacaged)
# com a última já exportada em dashboard/data/meta.json. Usado pela
# atualização automática (.github/workflows/painel.yml).
#
# Saída (também gravada em $GITHUB_OUTPUT, se existir):
#   caged_novo=true|false   caged_ano=AAAA   caged_ano_ini=AAAA
# ---------------------------------------------------------------------------
suppressPackageStartupMessages(library(jsonlite))

meta  <- fromJSON(Sys.getenv("PAINEL_META", "dashboard/data/meta.json"))
atual <- as.integer(gsub("-", "", substr(meta$caged_ultimo, 1, 7)))

hf     <- suppressMessages(datacaged::caged_hf_files())
ultimo <- max(as.integer(hf$competencia))
novo   <- ultimo > atual
ano    <- ultimo %/% 100
# nos primeiros meses do ano, as declarações fora do prazo ainda alteram o ano anterior
ano_ini <- if (ultimo %% 100 <= 3) ano - 1L else ano

saida <- c(sprintf("caged_novo=%s", tolower(novo)), sprintf("caged_ano=%d", ano),
           sprintf("caged_ano_ini=%d", ano_ini))
message("Último exportado: ", atual, " · último disponível: ", ultimo)
writeLines(saida)
gh <- Sys.getenv("GITHUB_OUTPUT")
if (nzchar(gh)) cat(saida, file = gh, sep = "\n", append = TRUE)
