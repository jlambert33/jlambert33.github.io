# Modelo de site acadêmico

Um site pessoal para docentes e pesquisadores, montado a partir de arquivos de dados em YAML.
Para atualizar o site, você edita os arquivos da pasta `data/` e não precisa mexer no código.

- Fórmulas em LaTeX: `$...$` no meio do texto e `$$...$$` num parágrafo próprio, renderizadas com KaTeX.
- Três cores: uma principal clara, uma secundária escura e uma de destaque, todas definidas em `site.yml`.
- Tema claro e escuro, com um botão no menu.
- Páginas e blocos modulares: você liga, desliga e reordena tudo em `site.yml`.
- Funciona em computador e celular.
- Não precisa de compilação: os arquivos vão direto para o GitHub Pages.

## Estrutura

```
index.html            página base (não precisa editar)
assets/
  site.css            estilo
  site.js             monta o site a partir dos dados (não precisa editar)
  favicon.svg         ícone da aba
data/
  site.yml            nome, cores, páginas, blocos, rodapé
  publications.yml    artigos, preprints, teses, trabalhos em andamento
  talks.yml           palestras
  teaching.yml        disciplinas por semestre
  students.yml        orientandos atuais e anteriores
  links.yml           grupos de links (página Misc)
```

## Como editar

1. Abra o arquivo de `data/` que você quer mudar. No GitHub, clique no lápis ✎ para editar pelo navegador.
2. Siga o formato dos itens que já estão no arquivo. Em YAML, a **indentação com espaços** importa, e tabs não funcionam.
3. Coloque o texto entre aspas quando ele tiver `:` ou `#`, ou quando começar com `[`, `{`, `*` ou `-`.
4. Salve (commit). O site atualiza em um ou dois minutos.

Dentro dos textos você pode usar: `**negrito**`, `*itálico*`, `[link](https://...)`, listas com `- `,
`$fórmula$` e `$$fórmula$$`. Uma linha em branco separa os parágrafos.

## Regras automáticas

- Um bloco cujo arquivo de dados está vazio não aparece.
- Uma página que fica sem nenhum bloco sai do menu.
- `hide: true` esconde qualquer página ou bloco sem apagar o conteúdo.
- As palestras são ordenadas da mais recente para a mais antiga. Uma data futura (`AAAA-MM-DD`) recebe a etiqueta "Upcoming".
- As disciplinas são agrupadas por ano, e o ano mais recente aparece destacado.
- As publicações são separadas por tipo (`article`, `preprint`, `thesis`, `progress`) e ordenadas por ano.

## Blocos disponíveis

| tipo | o que mostra | campos principais |
|---|---|---|
| `profile` | nome, subtítulo, texto e botões | `subtitle`, `text`, `photo`, `buttons`, `aside` (outro bloco ao lado) |
| `text` | texto livre com fórmulas | `title`, `text` |
| `cards` | cartões lado a lado | `items: [{title, text, links, accent}]` |
| `callout` | faixa escura com um botão | `title`, `text`, `button: {label, url}` |
| `image` | foto larga com legenda | `src`, `alt`, `caption`, `credit`, `height` |
| `publications` | lista de `publications.yml`, com botão BibTeX | `groups: [{type, title}]`, `bibtex: false` (tira os botões) |
| `talks` | lista de `talks.yml` | `title`, `limit` (mostra só as N mais recentes) |
| `teaching` | disciplinas de `teaching.yml` | `title` |
| `students` | orientandos de `students.yml` | `title` |
| `links` | grupos de `links.yml` | `title` |
| `bruhat` | ordem de Bruhat interativa de $S_3$ ou $S_4$ | `n`, `start`, `caption` |
| `lehmer` | diagrama do código de Lehmer interativo | `title`, `text`, `examples` |
| `columns` | outros blocos lado a lado (empilhados no celular) | `blocks: [...]`, `widths: [7, 4]` |
| `html` | HTML seu, usado como está | `html` |

Exemplo de uma página nova:

```yaml
  - id: events
    title: Events
    blocks:
      - type: text
        title: IV BMLNS 2026
        text: Brazilian Meeting on Loops and Nonassociative Systems. [Website](https://...)
```

## BibTeX

Cada publicação tem um botão **BibTeX**. Ele mostra a referência e a copia para a área de transferência.
Para ter a referência exata, cole a entrada do MathSciNet, do zbMATH ou da revista no campo `bibtex:`:

```yaml
  bibtex: |
    @article{...,
      author = {...},
      ...
    }
```

Sem esse campo, o site monta uma entrada a partir de título, ano, local de publicação, links de arXiv e DOI,
e da lista `bibauthors` (por exemplo `[Jordan Lambert, Lonardo Rabelo]`).
Trabalhos em andamento não têm botão.

## Duas línguas (EN e PT)

Com `languages: [en, pt]` no `site.yml`, aparece um botão **EN/PT** no topo. Qualquer texto pode ser
escrito uma vez só (aparece igual nas duas línguas) ou nas duas:

```yaml
title: {en: Research, pt: Pesquisa}
text:
  en: >
    Text in English...
  pt: >
    Texto em português...
```

Um texto escrito em uma língua só aparece assim mesmo nas duas, então não é preciso traduzir tudo.
As palavras do próprio site (Em breve, Slides, Contato...) já vêm nas duas línguas.
Na primeira visita, o site abre na língua do navegador do visitante; depois, lembra a escolha.
Para um site em uma língua só, use `languages: [pt]` ou `languages: [en]`.

## Cores, fontes e logo

O `site.yml` já traz, em comentário, oito paletas de três cores testadas, sugestões de fontes do
Google Fonts e a opção `header_logo` para pôr o logo da universidade no topo, ao lado do nome.
Para usar uma delas, tire o `#` do começo das linhas e comente as que você não quer mais.

## Fotos e logotipos

Coloque o arquivo em `assets/` (por exemplo `assets/uff.jpg`). Depois preencha `src` no bloco `image`
ou em `footer.logo` do `site.yml` e tire o `hide: true`.
O logotipo oficial da UFF está em https://www.uff.br/comunicacao/logotipos-da-uff/, junto com o manual de aplicação da marca.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo `site`) e envie todos estes arquivos.
   Pelo navegador: **Add file → Upload files**.
2. Em **Settings → Pages**, escolha *Deploy from a branch*, depois a branch `main` e a pasta `/ (root)`.
3. O site fica disponível em `https://SEU-USUARIO.github.io/site/`.

### Usar um domínio próprio (por exemplo jordan.mat.br)

1. Em **Settings → Pages → Custom domain**, escreva `www.jordan.mat.br` e salve.
2. No Registro.br, na zona DNS do domínio:
   - crie um `CNAME` com nome `www` apontando para `SEU-USUARIO.github.io`;
   - crie quatro registros `A` para o domínio sem `www`: `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153` e `185.199.111.153`.
3. Quando o certificado for emitido, marque **Enforce HTTPS**.

## Testar no seu computador

O site lê os arquivos YAML pela rede, então ele não abre com dois cliques no `index.html`.
Abra um terminal nesta pasta e rode:

```
python3 -m http.server
```

Depois acesse http://localhost:8000.

## Depois de atualizar o código

Quando trocar `assets/site.js` ou `assets/site.css`, mude também o número `?v=...` que aparece depois
deles no `index.html` (qualquer número novo serve). Assim o navegador dos visitantes busca a versão nova
em vez de usar a antiga guardada na memória. Para mudanças só em `data/`, não é preciso.

## Compartilhar com colegas

Marque o repositório como *Template repository* em **Settings**.
Assim, um colega só precisa clicar em **Use this template**, apagar os dados de exemplo e preencher os dele.
