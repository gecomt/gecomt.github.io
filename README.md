# Blog do GECOMT

Site e blog do **Grupo de Estudos sobre Contabilidade e Mercado de Trabalho (GECOMT/UFERSA)**,
feito em [Quarto](https://quarto.org) a partir da estrutura do repositório
[quarto-web](https://github.com/quarto-dev/quarto-web).

## Estrutura

```
_quarto.yml                 configuração do site (menu, rodapé, URL)
_extensions/gecomt/         tipo de projeto "gecomt" (tema, formato e opções, como o quartoorg)
  scss/gecomt.scss          tema claro (paleta da marca)
  scss/gecomt-dark.scss     tema escuro
  scss/partials/            regras de navbar, página inicial, listagens, rodapé
assets/images/              favicon, imagem de compartilhamento e emblemas recortados
assets/images/logos/        todos os arquivos de logo originais
index.qmd                   página inicial
dashboard/                  Painel do Mercado de Trabalho (dados e scripts em R)
pacotes/datacaged.qmd       página dedicada ao dataCAGED
pacotes/datarais.qmd        página dedicada ao dataRAIS
assets/images/pacotes/      logos hexagonais dos pacotes
sobre.qmd, equipe.qmd, producao.qmd
equipe/membros.yml          membros: cartões da página Equipe e caixa de autor dos posts
equipe/<slug>.qmd           página individual de cada membro (perfil e posts)
participe.qmd, 404.qmd      como participar do grupo; página de endereço inexistente
_templates/                 modelos EJS das listagens (blog, página inicial, equipe)
_ferramentas/cartoes_og.py  gera a imagem de compartilhamento (og.png) de cada post
assets/js/                  modo leitura, recursos dos posts, menu, página inicial, pacotes
.github/workflows/painel.yml  atualização automática semanal do painel
blog/index.qmd              listagem do blog (categorias, filtro, RSS)
blog/posts/AAAA-MM-DD-slug/ um post por pasta (index.qmd + thumbnail.png)
_modelos/novo-post.qmd      modelo para novos posts
```

## Paleta

| Cor | Hex | Uso |
|---|---|---|
| Azul institucional | `#133355` | navbar, banners, títulos |
| Azul claro | `#1B4472` | gradientes, links |
| Azul escuro | `#0F2A48` | rodapé, gradientes |
| Dourado | `#F3C043` | destaques sobre fundo escuro, botões |
| Dourado (fundo claro) | `#E0A82E` | detalhes sobre fundo branco |
| Cinza | `#5A6470` / `#BDC3C8` | textos secundários |

Tipografia: Poppins (títulos) e Inter (texto), via Google Fonts.

## Uso

```bash
quarto preview      # pré-visualização local
quarto render       # gera o site em docs/
```

### Novo post

1. Crie a pasta `blog/posts/AAAA-MM-DD-slug/`;
2. Copie `_modelos/novo-post.qmd` para `index.qmd` dentro dela e edite;
3. Inclua uma `thumbnail.png` (1200 x 675 px), usada nos cartões do blog e ao fundo do cabeçalho;
4. Use em `author` o mesmo nome do campo `autor` de `equipe/membros.yml`, para que a caixa
   "Sobre o autor" e o link para o perfil apareçam.

A imagem de compartilhamento nas redes (`og.png`, 1200 x 630 px) é criada automaticamente antes
de cada renderização por `_ferramentas/cartoes_og.py` (requer Python com Pillow).

Posts com código R ou Python executável usam `freeze`, de modo que o resultado
fica salvo em `_freeze/` e não é recalculado na publicação.

### Posts de um pacote

Inclua a categoria `dataCAGED` ou `dataRAIS` no post para que ele apareça
automaticamente na seção "Posts sobre..." da página do pacote.

### Novo membro

Edite `equipe/membros.yml` (instruções no próprio arquivo), coloque a foto quadrada em `equipe/` e
crie `equipe/<slug>.qmd` copiando `equipe/alexsandro-prado.qmd` (troque o nome em
`include: author` e em `data-membro`). Os links de Lattes, ORCID, GitHub, site e e-mail viram
ícones nos cartões, no perfil e na caixa de autor dos posts.

### Comentários nos posts (opcional)

Os comentários usam o [giscus](https://giscus.app) (Discussions do GitHub). Para ativá-los:
habilite *Discussions* em *Settings* do repositório, crie a categoria "Comentários", instale o
aplicativo [giscus](https://github.com/apps/giscus) no repositório e descomente o bloco
`comments` em `blog/posts/_metadata.yml`.

## Painel do Mercado de Trabalho

O painel (`dashboard/index.qmd`) substitui a antiga versão em shinyapps.io e é gerado como página
estática (Quarto Dashboard + Observable JS), sem necessidade de servidor. Os dados ficam em
`dashboard/data/` e são produzidos pelos scripts de `dashboard/scripts/`:

| Script | Fonte | Saída |
|---|---|---|
| `01_caged.R` | Novo CAGED (pacote `datacaged`) | agregados por competência, UF e seção CNAE; recorte de 8 ocupações contábeis por setor |
| `02_pnadc.R` | PNAD Contínua (API SIDRA/IBGE) | indicadores em trimestres móveis |
| `03_rais.R` | RAIS (download com `datarais`, leitura com DuckDB) | vínculos ativos e remuneração das 8 ocupações contábeis, por setor público e privado |
| `04_exportar.R` | agregados acima | CSV/JSON leves em `dashboard/data/` |
| `05_destaques.R` | arquivos de `dashboard/data/` | `destaques.json` (indicadores da página inicial) |
| `00_verifica.R` | espelho do CAGED no Hugging Face | informa se há competência nova |

### Atualização automática

O fluxo `.github/workflows/painel.yml` roda toda segunda-feira (e sob demanda, em *Actions >
Atualiza o painel > Run workflow*). Ele verifica se há competência nova do Novo CAGED, reprocessa o
ano correspondente (e o anterior, de janeiro a março), atualiza a PNAD Contínua, exporta os dados,
renderiza o site e publica, apenas quando algum dado mudou. A RAIS, anual, continua manual.

### Atualização manual

Na raiz do repositório:

```bash
Rscript dashboard/scripts/01_caged.R 2026 2026   # reprocessa o ano corrente do CAGED
Rscript dashboard/scripts/02_pnadc.R
Rscript dashboard/scripts/03_rais.R              # apenas quando sair nova RAIS
Rscript dashboard/scripts/04_exportar.R
Rscript dashboard/scripts/05_destaques.R
quarto render
```

O CAGED é processado em blocos de seis meses (um DuckDB temporário por bloco, variável
`CAGED_BLOCO`), o que mantém baixos o uso de disco e de memória. Em máquinas com pouca memória
(8 GB), convém reprocessar um ano por chamada (`Rscript dashboard/scripts/01_caged.R 2024 2024`),
pois a sessão do R acumula memória entre os blocos.
Como as declarações fora do prazo de um ano chegam nos arquivos do ano seguinte, ao reprocessar
o ano corrente convém reprocessar também o anterior. Os agregados intermediários ficam em
`dashboard/data-raw/` (versionados, cerca de 2,5 MB, pois a atualização automática parte deles).

O painel aceita filtros no endereço, o que permite compartilhar uma visão específica:
`pnad` (ano inicial da PNAD), `uf`, `setor` e `caged` (Novo CAGED), `cbo` (lista de ocupações
separadas por vírgula), `vinculo` (`Público` ou `Privado`) e `ufc` (UF dos profissionais
contábeis). Exemplo: `/dashboard/?ufc=24&cbo=252210#profissionais-contábeis`.

## Publicação no GitHub Pages

O site é publicado a partir da pasta `docs/` da branch `main` do repositório
`gecomt/gecomt.github.io` (*Settings > Pages > Deploy from a branch > main /docs*).

```bash
quarto render
git add -A
git commit -m "Atualiza site"
git push
```

Os posts antigos (2024) foram migrados e mantêm os endereços originais por meio de
redirecionamentos (`aliases`).

### Ocupações e setores do recorte contábil

Ocupações (CBO 2002): 2522-05 auditor, 2522-10 contador, 2522-15 perito contábil, 2348-15
professor de contabilidade, 3511-05 técnico de contabilidade, 3511-10 chefe de contabilidade
(técnico), 3511-15 consultor contábil (técnico) e 4131-10 auxiliar de contabilidade.

Setor público: na RAIS, natureza jurídica do grupo 1 (administração pública); no Novo CAGED, que
não informa a natureza jurídica, seção O da CNAE (administração pública, defesa e seguridade social).
