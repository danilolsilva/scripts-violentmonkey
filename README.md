# Scripts Violentmonkey

Userscripts para o [Violentmonkey](https://violentmonkey.github.io/) que melhoram o YouTube, o Instagram, o Futemax e o Cuponomia no navegador.
Testados no Google Chrome com Violentmonkey.

| Script | O que faz | Instalar |
| --- | --- | --- |
| **YouTube – data e hora exatas nos cards** | Troca o "Transmitido há 2 anos" por início → fim exatos da live, ou data/hora de publicação do vídeo | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/youtube-data-hora.user.js) |
| **YouTube – marcar onde parei (Ctrl+clique)** | Marca com "Parei aqui" o último vídeo que você abriu com Ctrl+clique numa lista | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/youtube-marcar-onde-parei.user.js) |
| **YouTube – atalhos de velocidade (. , ;)** | `.` acelera e `,` desacelera de 1 em 1 (até 10x), `;` volta ao normal — só com o vídeo tocando | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/youtube-velocidade-atalhos.user.js) |
| **YouTube: desativar atalho "/"** | Impede que a tecla "/" jogue o foco para a pesquisa do YouTube | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/youtube-desativar-atalho-pesquisa.user.js) |
| **Instagram – barra de progresso nos vídeos** | Barra clicável e arrastável nos vídeos, com tempo atual e duração | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/instagram-barra-progresso.user.js) |
| **Instagram – data e hora exatas nas postagens** | Acrescenta a data e hora exatas ao "3 h", "2 sem." etc., inclusive na aba Reels | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/instagram-data-hora.user.js) |
| **Instagram – corrige posts que abrem invisíveis** | Impede que o bloqueador de anúncios esconda posts normais por causa de comentários como "Adorei" | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/instagram-posts-invisiveis.user.js) |
| **Futemax – sem pop-ups e abas novas** | Bloqueia pop-unders e abas novas e roda os players em sandbox | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/futemax-antipopup.user.js) |
| **Cuponomia – clicar no cupom só copia o código** | Clicar no código copia o cupom e mostra "Copiado", sem abrir aba nova nem ir para a loja | [instalar](https://raw.githubusercontent.com/danilolsilva/scripts-violentmonkey/main/cuponomia-copiar-cupom.user.js) |
| **YouTube – Exibição de data** *(de terceiros: kor-bim)* | Troca o "há X" pela data na busca, playlists, página do vídeo e Shorts | [Greasy Fork](https://greasyfork.org/scripts/561532) |

## Como instalar

1. Instale a extensão [Violentmonkey](https://violentmonkey.github.io/get-it/).
2. Clique em **instalar** na tabela acima. O Violentmonkey abre a tela de instalação; confirme.
3. Recarregue o site.

Os scripts têm `@updateURL`, então o Violentmonkey busca as novas versões deste repositório sozinho.
Se você já tinha instalado um deles colando o código, instalar pelo link acima substitui o antigo (mesmo nome e namespace) e passa a receber atualizações.

Todos os horários aparecem no fuso horário do seu computador.

---

## YouTube – data e hora exatas nos cards

Arquivo: [`youtube-data-hora.user.js`](youtube-data-hora.user.js)

Acrescenta uma linha embaixo de "▷ 92 · Transmitido há 2 anos" em cada card de vídeo:

| Tipo de vídeo | Exemplo |
| --- | --- |
| Live encerrada | `05/11/2026 08:59 → 18:08` (início → fim; se passou da meia-noite, mostra a data do fim) |
| Ao vivo agora | `Ao vivo desde 22/10/2026 11:57` |
| Live agendada | `Agendada: 16/11/2026 16:05` |
| Vídeo comum | `05/11/2026 13:35` (publicação) |

Passando o mouse, aparecem o dia da semana e os segundos.

- **Onde funciona:** abas do canal (Vídeos, Ao vivo — inclusive alternando "Mais recentes / Mais antigos"), página inicial, barra lateral da página de vídeo e busca.
- **Como funciona:** os cards não trazem a hora exata, então o script consulta a mesma API interna que o player do YouTube usa (`/youtubei/v1/player`, ~10 KB por vídeo; nada é reproduzido). Só consulta os cards que estão na tela ou perto dela, até 4 por vez, e guarda o resultado no armazenamento do script para não consultar de novo.
- **Busca:** se outra extensão já estiver mostrando a data completa, o script não duplica.

## YouTube – marcar onde parei (Ctrl+clique)

Arquivo: [`youtube-marcar-onde-parei.user.js`](youtube-marcar-onde-parei.user.js)

Para quem vai abrindo os vídeos de uma lista em abas novas (por exemplo, as lives de um canal em "Mais antigos"):

- **Ctrl+clique** (ou clique do meio) num vídeo: o card ganha contorno azul e o selo **"▶ Parei aqui"**.
- Os vídeos abertos antes ficam com o selo **"✓ Aberto"**.
- Cada lista tem o seu "Parei aqui" (a aba Ao vivo de um canal, a aba Vídeos, uma playlist...).
- As marcações ficam salvas e aparecem também em outras abas do YouTube.

No menu do Violentmonkey (ícone da extensão, com o YouTube aberto):

- **Ir até onde parei**: rola a lista, carregando mais vídeos se precisar, até o card marcado.
- **Tirar o "Parei aqui" desta lista** e **Limpar todas as marcações**.

## YouTube – atalhos de velocidade (. , ;)

Arquivo: [`youtube-velocidade-atalhos.user.js`](youtube-velocidade-atalhos.user.js)

Com o vídeo **tocando**:

| Tecla | Ação |
| --- | --- |
| `.` | acelera 1x (1x → 2x → 3x … até **10x**) |
| `,` | desacelera 1x (até 1x) |
| `;` | volta à velocidade normal (1x) |

- Uma velocidade quebrada vai para o inteiro seguinte: de 1,25x, `.` vai para 2x e `,` para 1x.
- Aparece um aviso "3x" no topo do player a cada mudança.
- Com o vídeo **pausado**, as teclas ficam com o YouTube: `,` e `.` continuam voltando/avançando quadro a quadro.
- `Shift+,` e `Shift+.` continuam sendo os atalhos originais do YouTube (passos de 0,25x).
- Não age enquanto você digita (busca, comentários).
- Até 4x a velocidade é aplicada pelo player do YouTube (o menu dele mostra o valor certo); acima disso, direto no vídeo, e o menu do YouTube continua mostrando 4x. Ao passar para o próximo vídeo, o YouTube aplica a velocidade do menu dele.

## YouTube: desativar atalho "/"

Arquivo: [`youtube-desativar-atalho-pesquisa.user.js`](youtube-desativar-atalho-pesquisa.user.js)

No YouTube, apertar "/" joga o foco para a caixa de pesquisa. O script intercepta a tecla antes do YouTube e desativa esse atalho; os demais atalhos continuam funcionando.

## Instagram – barra de progresso nos vídeos

Arquivo: [`instagram-barra-progresso.user.js`](instagram-barra-progresso.user.js)

O Instagram esconde a barra de progresso no navegador. Este script coloca uma barra fina na base de cada vídeo:

- **Clique** para pular para um ponto; **arraste** para avançar/voltar.
- Com o mouse em cima, a barra engrossa e mostra o tempo atual / total e o tempo sob o cursor.
- A parte já carregada aparece num tom mais claro.
- Funciona no **feed**, nos **posts** (página e janela) e na aba **Reels**.
- A faixa clicável tem 12 px e fica abaixo do botão de som, que continua funcionando. O clique na barra não pausa, não curte e não abre o post.
- Lives (sem duração definida) ficam sem barra. Stories ainda não foram testados.

## Instagram – data e hora exatas nas postagens

Arquivo: [`instagram-data-hora.user.js`](instagram-data-hora.user.js)

O Instagram mostra datas vagas ("1 d" para um post de dois dias atrás, "4 sem", "15 de outubro") e a dica do mouse só traz o dia. Este script mantém o texto original e acrescenta a data e hora exatas:

- **Feed:** `perfil • 15 h · 16/11/2026 23:56`
- **Comentários:** `2 h · 17/11/2026 01:17`
- **Post aberto:** `há 2 dias · 15/11/2026 09:39`
- **Aba Reels:** uma linha embaixo do nome do autor, ex.: `2 sem · 03/11/2026 09:55`

Passando o mouse, aparecem o dia da semana e os segundos.

- **Feed, posts e comentários:** o horário exato já vem na página (atributo `datetime` do elemento `<time>`), então não há nenhuma consulta extra.
- **Reels:** lá a página não tem data. O script pega o código do reel na URL e consulta a API interna do Instagram (`/api/v1/media/{id}/info/`), 1 vez por reel, só quando o reel está parado na tela. Enquanto carrega, aparece "…".

## Instagram – corrige posts que abrem invisíveis

Arquivo: [`instagram-posts-invisiveis.user.js`](instagram-posts-invisiveis.user.js)

**Sintoma:** ao abrir certos posts, só aparece o fundo escuro e o X; o post fica invisível.

**Causa:** um filtro de bloqueador de anúncios esconde o post (`display: none !important` no bloco dentro do `<article>`) sempre que **qualquer texto** dentro dele contém "Ad", "Patrocinado" ou "Sponsored", em qualquer posição e sem checar se é a palavra inteira. O filtro deveria pegar só o rótulo de anúncio, mas um único comentário "**Ad**oreiiii 😍", "**Ad**miro" ou "Isso foi **Patrocinado**?" basta para esconder o post. Depois de esconder, o bloqueador não solta mais.

**Correção:** antes de o texto entrar na página, o script coloca um caractere invisível (U+2060, *word joiner*) entre a 1ª e a 2ª letra dessas palavras ("A⁠dorei"). Na tela nada muda, mas o filtro deixa de reconhecer. Texto que é **só** o rótulo ("Patrocinado", "Sponsored", "Ad") não é tocado, então anúncios de verdade continuam bloqueados. Só mexe em texto dentro de posts.

- Roda em `document-start` e no contexto da página (`@inject-into page`), porque precisa corrigir o texto antes de o bloqueador ver.
- Efeito colateral: ao copiar um comentário com essas palavras, o caractere invisível vai junto.

**Alternativa direto no AdBlock:** a regra culpada é um snippet da lista *ABP Anti-Circumvention* (`instagram.com#$#hide-if-contains-visible-text '/Ad|…|Patrocinado|…/' 'article>div[class]' 'span[class]'`), com a expressão sem âncoras. O arquivo [`adblock-instagram-filtros.txt`](adblock-instagram-filtros.txt) tem uma exceção que desliga essa regra e a mesma regra com `^…$` (só o rótulo exato), para colar em AdBlock → engrenagem → **Customize** → **Edit** (AdBlock 6.47.0+). Use isso **ou** o script, não os dois. As linhas foram geradas da lista de 17/11/2026; se a eyeo mudar a regra, a exceção deixa de casar e a regra nova volta a valer. Não foi testado dentro do AdBlock.

## Futemax – sem pop-ups e abas novas

Arquivo: [`futemax-antipopup.user.js`](futemax-antipopup.user.js)

O site abre pop-unders e abas novas no primeiro clique, e os players (iframes de terceiros) carregam anúncios próprios. O script:

- Desativa o `window.open` e os cliques/formulários que abrem abas sem você pedir.
- Impede o carregamento dos scripts de rede de anúncio vistos no site e nos players.
- Roda cada player em iframe com **sandbox**, sem permissão para abrir abas, redirecionar a página, mostrar alertas ou baixar arquivos. Quem bloqueia é o próprio navegador.
- Marca com ⚠ as opções de player cujo player aninhado foi detectado pelo Windows Defender como malware (`Trojan:JS/Cryxos`). Dá para esconder essas opções trocando `riskyOptions` para `'hide'` no início do script.

O `@match` pega todos os sites porque o script precisa rodar dentro dos iframes dos players, que estão em domínios que mudam o tempo todo. Na primeira linha ele verifica se está no Futemax (ou num iframe embutido nele) e, se não estiver, não faz nada.

## Cuponomia – clicar no cupom só copia o código

Arquivo: [`cuponomia-copiar-cupom.user.js`](cuponomia-copiar-cupom.user.js)

No Cuponomia, clicar em "Ver Cupom" (ou no código) abre uma aba nova com a página do cupom e leva a aba atual para a loja. Com o script, o clique só:

- **copia o código** para a área de transferência;
- mostra o aviso **"✓ Copiado: CÓDIGO"** em cima do botão;
- revela o código no botão, se ainda estava escondido atrás do "Ver Cupom".

Detalhes:

- Funciona na página de cada loja e na página inicial, inclusive em cupons carregados depois.
- Clicar no código de um **cupom expirado** também copia (eles às vezes ainda funcionam).
- **Ctrl/Shift+clique** no código e o clique no **título** do cupom continuam com o comportamento do site, para quem quiser ir para a loja pelo link do Cuponomia (com o cashback).
- Botões de oferta ("Ver Desconto") não mudam.
- Se o navegador não deixar copiar, o aviso fica vermelho e o código fica selecionado: é só apertar Ctrl+C.
- Cupons que não trazem o código na página (por exemplo, exclusivos que pedem login ou a extensão) seguem o fluxo do site.

## Scripts de terceiros

### YouTube – Exibição de data (유튜브 날짜 표시기)

Arquivo: [`youtube-datas.user.js`](youtube-datas.user.js), de **kor-bim**, publicado no [Greasy Fork](https://greasyfork.org/scripts/561532) sob licença MIT. Está aqui **sem alterações**; as atualizações continuam vindo do Greasy Fork, do próprio autor. Para instalar, use a [página dele no Greasy Fork](https://greasyfork.org/scripts/561532).

Troca o "há X" pela data e hora (sem manter o relativo) na busca, em playlists, na página do vídeo e nos Shorts. Em português ele não age nos cards das abas do canal (o código procura textos como "ago" e "전", não "há"); para esses, use o *YouTube – data e hora exatas nos cards*. Usados juntos, o nosso percebe a data que ele já colocou e não duplica.

## Limitações

- As APIs usadas (YouTube `youtubei/v1/player` e Instagram `api/v1/media/…/info`) são internas e não oficiais. Se mudarem, a parte que depende delas para de funcionar (no Instagram, só a data dos Reels; o resto continua).
- O YouTube e o Instagram mudam o layout de vez em quando; se algo sumir, abra uma [issue](https://github.com/danilolsilva/scripts-violentmonkey/issues).

## Licença

[MIT](LICENSE), exceto [`youtube-datas.user.js`](youtube-datas.user.js), que é de kor-bim (também MIT; os direitos são do autor, conforme o cabeçalho do arquivo).
