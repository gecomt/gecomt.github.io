# ---------------------------------------------------------------------------
# Painel do Mercado de Trabalho (GECOMT): há competência nova do Novo CAGED?
# Compara a competência mais recente no espelho do Hugging Face (datacaged)
# com a última já exportada em dashboard/data/meta.json. Usado pela
# atualização automática (.github/workflows/painel.yml).
#
# Saída (também gravada em $GITHUB_OUTPUT, se existir):
#   caged_novo=true|false   caged_ano=AAAA
# ---------------------------------------------------------------------------
suppressPackageStartupMessages(library(jsonlite))

meta  <- fromJSON(Sys.getenv("PAINEL_META", "dashboard/data/meta.json"))
atual <- as.integer(gsub("-", "", substr(meta$caged_ultimo, 1, 7)))

hf     <- suppressMessages(datacaged::caged_hf_files())
ultimo <- max(as.integer(hf$competencia))
novo   <- ultimo > atual
ano    <- ultimo %/% 100

saida <- c(sprintf("caged_novo=%s", tolower(novo)), sprintf("caged_ano=%d", ano))
message("Último exportado: ", atual, " · último disponível: ", ultimo)
writeLines(saida)
gh <- Sys.getenv("GITHUB_OUTPUT")
if (nzchar(gh)) cat(saida, file = gh, sep = "\n", append = TRUE)
