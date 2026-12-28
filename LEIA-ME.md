# 🦜 Arara Dindin v3 – passo a passo

## Arquivos
- **index.html** – o app inteiro (visual, telas e lógica). É o único que você edita no dia a dia.
- **manifest.json** – nome, cor e ícone quando instalado no celular.
- **sw.js** – deixa o app abrir sem internet.
- **Google-Apps-Script/Codigo.gs** – código para colar na planilha do Google (sincronização).
- **icon-192.png / icon-512.png** – ícone do app.
- **splash.jpg** – imagem de abertura em tela cheia (1220 x 2712 px). A atual junta as 3 imagens das araras com o nome do app.

## Telas (menu no topo, em cascata)
Toque em **☰** no topo para abrir o menu: os itens descem um depois do outro. Toque numa opção (ou fora do menu) para fechar.
Telas: Resumo · Cartões · Bancos · Investimentos · Salário · Fixos · Despesas mensais · Config.
Use as setas ‹ › para trocar de mês.

## Novidades da v2
- **Salário:** Salário, Insalubridade, VT, INSS e IR. O app calcula Bruto (salário + insalubridade), Total de descontos (VT + INSS + IR) e Líquido. Mês sem valor salvo copia o último mês salvo, então você só altera quando mudar.
- **Fixos:** gasto que se repete todo mês, com mês de início e fim opcional. Pode ser ligado a um cartão (soma no total do cartão) ou "Sem cartão" (débito/boleto).
- **Resumo:** mostra Salário líquido, Total de gastos e Sobra, mais dois gráficos (gasto por cartão no mês e gastos dos últimos 6 meses).
- Seus dados da v1 continuam funcionando (a linha `db.sal=db.sal||{}...` cria os campos novos).

## Aba Despesas mensais (orçamento)
- Já vem com a lista da sua planilha, dividida em **Essenciais** e **Não essenciais**, com os valores médios (Moradia 950, Água 80, Investimentos 300, Academia 200, Cartão 1000, Combustível 250, Internet 300, Netflix/Amazon/Net 15, Salão 110, Telefonia 60). Os totais batem com a planilha: 1.530,00 + 1.735,00 = 3.265,00.
- **Mudar nome ou valor:** toque no campo, edite e saia do campo (o total atualiza).
- **Excluir:** toque no ✕ da linha. **Incluir:** use "Nova despesa" no fim de cada grupo (nome + valor médio).
- **Diferença para a aba Fixos:** Despesas é o **planejamento** (valor médio) e não soma nos gastos reais. O total planejado aparece só como referência no Resumo. Fixos, Cartões e Bancos é que contam como gasto real.
- **Mudar a lista inicial:** no `index.html`, procure `db.desp=[...S('ess',` (só vale para quem abre o app pela primeira vez; quem já usa edita na própria aba).
- **Criar um terceiro grupo (ex.: Lazer):** em `vDespesas`, acrescente `+bloco('laz','Lazer')` junto dos outros `bloco(...)` e some `tot('laz')` no total geral.

## Aba Cartões (separada por cartão)
- Cada cartão tem a **sua própria caixa** com as despesas do mês e o total dele. Cartão sem gasto no mês não aparece.
- Use **Mostrar** para ver só um cartão ou todos. O total no fim acompanha o filtro.
- **Mudar a ordem das despesas dentro do cartão:** em `vCartoes`, procure `.sort((a,b)=>a.e.date<b.e.date?-1:1)`. Troque `-1:1` por `1:-1` para a data mais recente primeiro.
- **Mostrar também os cartões sem gasto:** apague a linha que começa com `if(!cs.length&&!fs.length)return ''`.

## Abas Bancos e Investimentos (separadas por conta)
- Cada banco (e cada investimento) tem **a sua própria caixa** com os lançamentos do mês, o total do mês e o saldo acumulado. Conta sem lançamento no mês não aparece.
- Use **Mostrar** para ver só uma conta ou todas. O total no fim acompanha o filtro.
- As duas abas usam a mesma função (`vMov`), então a mudança vale para as duas.
- **Data mais recente primeiro:** em `doItem`, troque `-1:1` por `1:-1` no `.sort(...)`.
- **Mostrar também contas sem lançamento:** apague a linha `if(!ms.length)return '';`.
- **Mudar o ícone da caixa:** em `vMov`, procure `k=='bancos'?'🏦':'📈'`.

## Editar sem apagar (botão ✏️)
- Em cada gasto de cartão, lançamento de banco/investimento e gasto fixo há um **✏️**. Toque, altere o que quiser e toque em **Salvar**. O registro continua o mesmo, só muda o conteúdo. **Cancelar** fecha sem mudar nada.
- Compra a prazo: mudar valor, data ou número de parcelas atualiza todas as parcelas de uma vez.
- Dá para trocar o cartão, banco ou investimento do lançamento (útil se lançou na conta errada) e transformar Entrada em Saída.
- **Onde fica no código:** `editar(tipo,id)` monta a janela e `salvarEd()` grava (procure `PASSO 5A`). O objeto `KE` define os textos Entrada/Saída e Aporte/Retirada.
- **Colocar um campo novo na edição:** em `editar`, acrescente um `<input id="e-meu">` no `h=` do tipo desejado e, em `salvarEd`, inclua `meu:g('meu')` no `Object.assign` do mesmo tipo.
- **Tirar o botão ✏️ de uma lista:** apague o trecho `<button class="x ed" onclick="editar(...)">✏️</button>` da linha correspondente.

## Bancos: só o movimento do mês
- Cada banco mostra apenas os **lançamentos do mês escolhido**, o **Movimento do mês** e, no fim da tela, o **Total do mês**. O valor **não** se soma ao do mês anterior.
- O Resumo mostra, para cada banco, só o movimento do mês.
- **Investimentos** continuam mostrando "Total anterior" e "Total acumulado", porque investimento é um valor que vai se acumulando. Para o investimento também mostrar só o mês, em `vMov` troque `k=='bancos'?0:iniMes(c.d,c.fk,a.id)` por `0` e apague as linhas `Total anterior` e `Total acumulado`.
- **Para voltar a puxar o saldo do mês anterior nos bancos:** em `vMov`, troque `k=='bancos'?0:iniMes(c.d,c.fk,a.id)` por `iniMes(c.d,c.fk,a.id)` e mostre de novo as linhas "Saldo inicial" e "Saldo final" (`${k=='bancos'?'':` ... `}` vira só o conteúdo da linha).

## Data da compra x mês da fatura (Cartões)
- Ao lançar um gasto, você informa a **data real da compra** e o **Mês da fatura (1ª cobrança)**. A compra aparece (ou começa a ser parcelada) a partir desse mês, não no mês da data.
- Deixando o mês da fatura vazio, vale o mesmo mês da compra. O botão **Mês seguinte** preenche o mês depois da data da compra.
- Exemplo: compra em 28/11, a prazo em 3x, mês da fatura 12/2026. As parcelas caem em dezembro, janeiro e fevereiro. Em novembro a compra não entra na soma.
- Na lista, se a cobrança começa em outro mês, aparece "comprado em dd/mm · 1ª cobrança mm/aaaa". A data mostrada na linha continua sendo a da compra.
- Compras antigas, lançadas antes desta mudança, continuam no mês da compra. Para mudar, toque no ✏️ e ajuste o mês da fatura.
- **Onde fica no código:** a regra está em `cobrancas()`: `k=mi(m)-mi(e.bill||e.date.slice(0,7))`. O campo novo é `bill`, no formulário (`id="c-b"`), em `addGasto` e na edição (`id="e-b"`).
- **Fechamento automático (ex.: fatura fecha dia 20):** em `addGasto`, troque `$('#c-b').value||$('#c-d').value.slice(0,7)` por uma regra que use o dia, por exemplo: `$('#c-b').value||sh($('#c-d').value.slice(0,7),+$('#c-d').value.slice(8)>20?1:0)`. Troque o 20 pelo dia de fechamento do seu cartão.

## Sincronizar com a planilha do Google (nos dois sentidos)
O app e a planilha viram duas cópias dos mesmos dados. **App → Planilha** escreve tudo na planilha. **Planilha → App** lê a planilha e atualiza o app. Quem escreve por último vale.

**Montagem (uma vez só, no computador é mais fácil)**
1. Crie uma planilha **nova** no Google Drive, por exemplo "Arara Dindin – dados". Não use a planilha dos seus meses, porque o app apaga e reescreve as abas dele.
2. Na planilha: **Extensões > Apps Script**. Apague o que estiver lá, abra o arquivo `Google-Apps-Script/Codigo.gs` desta pasta, copie tudo e cole.
3. Na 1ª linha do código, troque `troque-esta-senha` por uma senha longa só sua. Salve (ícone do disquete).
4. **Implantar > Nova implantação > ícone de engrenagem > App da Web.** Em "Executar como" deixe **Eu**; em "Quem pode acessar" escolha **Qualquer pessoa**. Toque em Implantar e autorize (se aparecer "app não verificado": Avançado > Acessar).
5. Copie o **URL do app da Web** (termina em `/exec`). Abrir esse URL no navegador deve mostrar "Arara Dindin online".
6. No app: **Config > Planilha do Google**. Cole o URL e a senha, toque em **App → Planilha**. Confira se as abas apareceram na planilha: Contas, Cartões, Bancos, Investimentos, Fixos, Salário e Despesas.
7. Marque **Sincronizar automaticamente** se quiser o envio automático.

**Como funciona o automático**
- Cada alteração no app é enviada à planilha cerca de 3 segundos depois. Se estiver sem internet, fica pendente e é enviada quando a conexão voltar.
- Ao abrir o app: se houver algo pendente, ele envia; se não houver, **puxa** as mudanças que você fez na planilha.
- Antes de cada puxada o app guarda uma cópia. O botão **Desfazer última puxada** volta ao que havia antes.

**Editar pela planilha (para o app puxar)**
- **Linha nova:** escreva na primeira linha vazia da aba, **deixando a coluna ID vazia**. O app cria o ID sozinho.
- Datas: `2026-11-28` ou `28/11/2026`. Mês da fatura: `2026-12` ou `12/2026`. Valores: `1234.56` ou `1.234,56`. Tipo da compra: `A prazo` ou `À vista`.
- **Apagar:** apague a linha inteira. **Mudar valor:** edite a célula.
- Bancos/Investimentos: valor positivo é entrada/aporte, negativo é saída/retirada.
- O nome do cartão, banco ou investimento da linha precisa ser igual ao que está na aba **Contas**. Nome que não existir vira uma conta nova. Para renomear uma conta, troque o nome na aba Contas e em todas as linhas dela (Ctrl+H, localizar e substituir).
- Linha sem data válida é ignorada.
- **Não escreva em outras colunas nem mude o cabeçalho** dessas abas: a cada envio o app limpa e reescreve cada aba. Para suas contas e gráficos, crie uma aba com outro nome (por exemplo "Meus cálculos") que leia dessas.

**Se aparecer "Failed to fetch" (falha ao enviar)**
1. Abra o link `/exec` no navegador, de preferência numa aba anônima. Deve aparecer `{"ok":true,"msg":"Arara Dindin online"}`.
2. Se pedir login do Google, mostrar erro ou "página não encontrada": em Apps Script, **Implantar > Gerenciar implantações > lápis (editar)**. Confira **Executar como: Eu** e **Quem pode acessar: Qualquer pessoa**. Escolha **Nova versão** e implante. Use o URL que termina em `/exec` (não o que termina em `/dev`).
3. Se nunca autorizou: no editor, escolha a função `doGet` ao lado do botão Executar, toque em Executar e aceite as permissões.
4. Se o link mostra "online" no navegador mas o app falha: teste no Chrome do computador, desligue bloqueador de anúncios, VPN ou DNS privado, e confira se o link e a senha foram colados sem espaços.
5. Contas de trabalho ou escola (Google Workspace) podem proibir o acesso "Qualquer pessoa". Nesse caso use uma conta pessoal do Google para a planilha.

**Cuidados**
- Quem tiver o URL **e** a senha consegue ler e gravar seus dados. Não compartilhe os dois. Para trocar a senha, mude no `Codigo.gs`, em Implantar > Gerenciar implantações > editar > Nova versão, e atualize no app.
- Se mudar o `Codigo.gs` depois, é preciso criar uma **nova versão** da implantação para valer.
- Se mexer no celular e na planilha ao mesmo tempo, vale a última alteração enviada. Faça backup em Config de vez em quando.

**Onde fica no código**
- `Codigo.gs`: `doPost` com as ações `gravar` (app → planilha) e `ler` (planilha → app). A lista `ABAS` diz quais abas o app controla.
- `index.html`, procure `PASSO 5C`: `paraAbas()` monta as linhas de cada aba, `deAbas()` faz o caminho de volta, `enviar()`/`puxar()` falam com o script e `agendaEnvio()` controla o envio automático (o `3000` é o tempo de espera em milissegundos).
- **Incluir uma coluna nova numa aba:** acrescente o título e o valor em `paraAbas` (mesma posição) e leia em `deAbas` (`r[posição]`).

## Tela de abertura (splash)
Ao abrir, o app mostra `splash.jpg` cobrindo a tela toda por 2 segundos e depois some suavemente.
- **Trocar a imagem:** crie uma imagem de **1220 x 2712 px** (Xiaomi Redmi Note 14 Pro 5G; no 4G é 1080 x 2400, também funciona) e salve com o nome `splash.jpg`, substituindo o da pasta. Deixe o desenho importante no centro, pois as bordas podem ser cortadas.
- **Se a imagem for PNG:** no `index.html`, procure `<img src="splash.jpg"` e troque por `splash.png`. No `sw.js`, troque `'splash.jpg'` por `'splash.png'`.
- **Mudar o tempo:** no `index.html`, procure `SPLASH_MS=2000` (2000 = 2 segundos). Use `0` para não ter abertura.
- **Mudar a cor de fundo enquanto a imagem carrega:** em `#splash{... background:#f7f4f1 ...}`.
- Depois de trocar, envie os arquivos de novo e atualize a página no Chrome. Se a imagem antiga continuar aparecendo, feche o app e abra de novo.

## Como atualizar o app já instalado
1. **Faça backup** antes: Config > Baixar backup.
2. Troque o `index.html` (no GitHub: Add file > Upload files > Commit changes). Mantenha os outros arquivos.
3. Espere 1 a 2 minutos, abra o link no Chrome e atualize a página. Seus dados continuam salvos.

## Como fazer alterações (procure o texto indicado dentro do index.html)

**Mudar a velocidade da cascata do menu:** procure `calc(var(--i)*45ms)` no `<style>`. Aumente o 45 para ficar mais lento ou reduza para ficar mais rápido. Para o menu abrir mais devagar, mude `.4s` em `#menu{...transition:max-height .4s ...}`.


**Trocar cores/visual:** no começo, em `:root{...}`. `--ac` = verde dos botões, `--bg` = fundo, `--card` = caixas, `--neg` = vermelho dos gastos.

**Mudar nomes iniciais de cartões/bancos/investimentos:** procure `let db=`. Só vale para quem abre o app pela primeira vez. Para quem já usa, renomeie na aba Config.

**Mudar o nome do app:** troque `Arara Dindin` em `<title>`, no `<b>` do `<header>` e no `manifest.json`.

**Gráfico de 12 meses em vez de 6:** em `vResumo`, procure `[5,4,3,2,1,0]` e troque por `[11,10,9,8,7,6,5,4,3,2,1,0]`. Mude também o título "últimos 6 meses".

**Parcela começar só no mês seguinte à compra:** na função `cobrancas`, troque `const k=mi(m)-mi(e.date.slice(0,7));` por `const k=mi(m)-mi(e.date.slice(0,7))-1;`.

**Criar um campo novo no salário (ex.: Plano de saúde, como desconto):**
1. Em `CAMPOS`, acrescente `['plano','Plano de saúde']`.
2. Em `calcSal`, some na parte dos descontos: `const d=s.vt+s.inss+s.ir+(s.plano||0);`
3. Em `salMes`, não precisa mexer (o `||0` cuida dos meses antigos).
Para um **ganho** novo (ex.: bônus), faça o passo 1 e some na parte do bruto: `const b=s.base+s.insal+(s.bonus||0);`

**Mudar quais opções existem em Entrada/Saída:** procure `const K=` e altere os textos em `t:['Entrada','Saída']`.

**Criar uma tela nova (3 passos):**
1. No `<div id="menu">` (perto do topo do `<body>`), copie uma linha de botão e mude `data-t="minhatela"`, o número em `--i:` (próximo da sequência), o `ir('minhatela')` e o texto.
2. Em `render`, acrescente `minhatela:vMinhaTela` na lista.
3. Crie a função `function vMinhaTela(){ return \`<div class="card">Olá</div>\`; }`. Ela devolve o HTML da tela.

## Como o código funciona (ordem do index.html)
1. **Visual** (`<style>`), incluindo a tela de abertura `#splash`.
2. **Dados** (`db`): cartões, bancos, investimentos, `exp` (gastos de cartão), `mov` (bancos), `inv` (investimentos), `sal` (salário por mês), `fix` (fixos), `desp` (despesas/orçamento). `save()` grava no navegador.
3. **Auxiliares:** `R()` formata dinheiro, `sh()`/`mover()` trocam o mês, `mi()` transforma "2026-11" em número para comparar meses.
4. **`cobrancas(m)`** – regra à vista/a prazo: calcula `k` = meses desde a compra. À vista só aparece em k=0; a prazo aparece de k=0 até k=parcelas-1, valor = total ÷ parcelas.
5. **`fixosDoMes`, `gastoMes`, `calcSal`, `salMes`, `barras`** – fixos, total do mês, cálculo do salário e gráfico de barras (feito só com HTML/CSS, sem internet).
6. **Telas:** `vResumo`, `vCartoes`, `vMov` (Bancos e Investimentos), `vSalario`, `vFixos`, `vDespesas`, `vConfig`. Cada uma devolve o HTML e `render()` coloca na tela.
7. **Ações:** `addGasto`, `addMov`, `addFixo`, `salvarSal` e as de apagar leem os campos, gravam em `db`, chamam `save()` e `render()`.
8. **Abertura:** `SPLASH_MS` e o `setTimeout` escondem a imagem `splash.jpg` depois do tempo definido.
9. **Instalação:** a última linha registra o `sw.js`.

## Lembrete
Os dados ficam **no aparelho**. Celular e PC não sincronizam sozinhos: use Config > Baixar backup e importe no outro aparelho.
