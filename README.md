# Sinuqueira Raiz · sinuca bola 8 de boteco

Jogo de sinuca (bola 8) em 3D no navegador, num boteco raiz brasileiro, com multiplayer online.

- 3D com [three.js](https://threejs.org/) (r128): boteco com azulejo, piso de caquinho, balcão com estufa de salgados, geladeira de cerveja, mesas de plástico, engradados, TV com futebol e porta de aço
- Sons sintetizados (Web Audio): tacada, batida entre bolas, tabela, caçapa, giz e burburinho do bar
- Giz de verdade: o giz gasta a cada tacada; sem giz, efeito forte pode falhar o taco
- Física própria: colisões, tabelas, bocas das caçapas, efeito (alto, baixo e lateral)
- Regras da bola 8: mesa aberta, lisas e listradas, faltas, bola na mão só quando o adversário não acerta nenhuma bola ou a branca cai, bola 8 cantada
- Multiplayer via [Supabase Realtime](https://supabase.com/docs/guides/realtime) (broadcast + presence), sem servidor próprio

## Como jogar

- **Mirar:** arraste com o botão esquerdo. Setas giram a mira (Shift = fino).
- **Câmera:** arraste com o botão direito; roda do mouse aproxima; **C** recentraliza.
- **Tacar:** segure **Ctrl**, puxe o mouse para trás para dar força e solte o Ctrl. Esc cancela.
- **Pancada:** acima de 100% (faixa vermelha, até 135%) a tacada sai bem mais forte, com estalo alto, mesa tremendo, a branca dando um pulinho e o taco subindo depois da batida. Com pouco giz, a pancada pode falhar o taco.
- **Crítico aleatório:** toda pancada tem 25% de chance de sair crítica, com **3x** a força e a velocidade (aviso CRÍTICO! 3x, estrondo e branca pulando alto). No ranqueado não tem crítico aleatório: só o forçado (X).
- **Crítico forçado:** aperte **X** (ou o botão Forçar crítico) para armar; a próxima pancada sai crítica com certeza, com **2,1x** a força. Depois de usado, desarma.
- **Taco canhão de mola:** aperte **T** (ou o botão Taco) para abrir o menu de tacos e escolha. Cada toque no **Ctrl** dá uma carga na mola (a alavanca vermelha bombeia e o pistão recolhe), até **15 cargas**. **Espaço** dispara (no celular: botões Segure para tacar = carga e Disparar). A força cresce por carga: 1 carga = 0,25x a força máxima do taco normal, 7 cargas ≈ 1,2x, 15 cargas = **10x**. Os críticos (aleatório 3x e forçado 2,1x) multiplicam por cima. **Esc** descarrega. Não gasta giz e nunca falha, mas o efeito na branca é 40% mais fraco e o coice desvia um pouquinho a mira.
- **Varal (estilingue):** segure **Ctrl** e puxe o mouse para trás para esticar o elástico entre os dois postes; arrastar para o lado faz a branca sair em **curva** (o medidor mostra "CURVA → 40%"). Sem efeito, sem giz.
- **Taco Ensebado (lendário):** aparece de vez em quando (12% de chance no começo da sua vez, com aviso). Ele aparece com ✨ no menu de tacos (**T**). Toda bola que encostar na branca fica escorregadia e anda o **dobro**. Vale só uma tacada; depois volta para o seu taco.
- **Cajado Estelar:** varinha rosa e branca com estrela dourada. Aperte **Y** para escolher o poder: **Cartas mágicas** (cada tacada sorteia uma carta: Vento = a branca faz curva sozinha; Gelo = a bola atingida para seco; Espelho = a tacada sai duas vezes, a branca ganha um segundo empurrão; Sono = uma bola do adversário fica parada como pedra nessa jogada), **Selar** (a primeira bola que a branca tocar vira fantasma e nada bate nela nessa jogada) ou **Estrela guia** (mostra em dourado o caminho da branca até a segunda batida).
- **Cajado de Mago:** cajado de madeira com orbe. **Y** escolhe: **Bola de fogo** (a branca pega fogo e atravessa a primeira bola sem perder velocidade, empurrando ela) ou **Raio em cadeia** (cada bola que a branca acerta dá um choque na bola mais próxima, que leva um tranco).
- **Lança de Gelo:** a branca deixa um rastro de gelo azul; qualquer bola que cruzar o rastro desliza sem atrito até bater em algo (no máximo 2 vezes por bola).
- **Cajado do Tempo:** depois de tacar, aperte **Z** (ou o botão Voltar no tempo) enquanto as bolas rolam: tudo rebobina e você mira de novo. A tacada seguinte não pode voltar.
- **Taco Portal:** com o mouse sobre a mesa, aperte **P** para colocar o portal laranja e de novo para o azul (um terceiro P recomeça). Cada portal tem uma seta que aponta para onde a mira estava quando você apertou P: a bola que entra num portal sai pelo outro na direção da seta dele, com a mesma velocidade.
- **Varinha da Gravidade:** clique numa caçapa para escolher (anel roxo). Por 2 segundos depois da tacada, todas as bolas perto são puxadas para ela.
- **Taco Clone:** a branca sai junto com 2 clones translúcidos em leque. Os clones empurram a primeira bola que tocarem e somem; só a branca do meio conta para as regras.
- **Achar partida (matchmaking):** com o apelido preenchido, clique em **Achar partida**. Você entra numa fila pública; quando aparece outra pessoa, os dois são levados juntos para uma mesa nova e já sentam como jogador 1 e 2. Clique de novo para cancelar.
- **Mesas abertas:** o painel online lista as mesas que estão rolando agora (modo, quem está sentado e quantos assistem). **Jogar** entra numa vaga livre; **Assistir** entra como espectador. Marque **privada** antes de **Criar mesa** para ela não aparecer na lista (o código começa com Z e só entra quem recebe o link).
- **Perfil e amigos:** botão **Perfil e amigos** no menu (ou clique no nome de quem está sentado). Mostra liga, Elo, ranking, vitórias e as últimas 10 partidas. Amigos são adicionados pelo apelido; a lista mostra quem está online, em que mesa, com botões **Entrar na mesa** e **Chamar** (o chamado só aparece para quem também tem você como amigo). A lista fica no navegador e, com `supabase/amigos.sql` rodado, também na conta.
- **Chat de texto:** na mesa online, **Enter** abre o chat, **Enter** envia e **Esc** fecha (ou o botão **Chat**). As mensagens somem da tela depois de 15 segundos; até 120 letras e 6 mensagens a cada 10 s por pessoa.
- **Voltar para a mesa:** se a internet cair, o jogo tenta voltar sozinho e avisa na faixa de status. Se um jogador sentado sai, a vaga dele fica guardada por 90 segundos e ninguém senta no lugar. Quem fechou a aba vê **Voltar para a mesa** no menu (por 15 minutos) e volta para o mesmo assento.
- **Fila ranqueada:** botão ao lado de Achar partida. Pareia só com quem também está na fila ranqueada e procura primeiro alguém com Elo parecido (±100 no começo, a janela abre 10 pontos por segundo de espera); a mesa (código começando com 0) só aceita o taco normal, sem bebidas e sem super aderência. As vitórias ranqueadas aparecem no ranking do bar como "(N rank.)".
- **Elo do ranqueado:** todo mundo começa com 1000. Vencer quem tem Elo maior rende mais pontos; as 10 primeiras partidas valem mais (K=40, depois K=24) e o mínimo é 100. Ligas: Pé-Frio (<900), Freguês, Taco Firme (1050), Tubarão (1200), Mestre do Taco (1350) e Lenda do Boteco (1500+). Seu Elo aparece embaixo do apelido, no lugar à mesa e num banner com os pontos ganhos ou perdidos no fim da partida; o segundo quadro do bar alterna com o "Ranking ranqueado · Elo". Para jogar ranqueado é preciso digitar um apelido. O cálculo é feito no banco (`supabase/elo.sql`): o site não consegue mexer no Elo direto, mesa normal não pontua e a mesma dupla só pontua 5 vezes por dia.
- **Placar à prova de trapaça** (`supabase/seguranca.sql`, precisa do login anônimo ligado no Supabase): cada navegador ganha uma conta anônima, sem e-mail nem senha, e o primeiro que usa um apelido online vira dono dele (até 5 apelidos por navegador). Uma partida só entra no placar e no Elo quando os dois jogadores enviam o mesmo resultado. O site só lê o placar: não consegue inserir, editar nem apagar partidas, vitórias ou Elo. Limpar os dados do navegador perde a posse do apelido.
- **Conta para o ranqueado** (`supabase/contas.sql`): a fila ranqueada pede uma conta com e-mail e senha (botão "Criar conta / Entrar" no painel online). Ao criar a conta ou entrar, os apelidos que o navegador já tinha passam para ela, então dá para entrar em outro aparelho e continuar com o mesmo apelido e Elo. O banco só conta uma partida como ranqueada se os dois jogadores tiverem conta; senão ela vale como partida normal.
- **Placar do bar:** na parede esquerda do bar ficam dois quadros: **Confrontos** (quantas vezes cada jogador ganhou de cada um, nesta mesa) e **Ranking do bar** (vitórias de todo mundo que já jogou online). As partidas ficam salvas na tabela `partidas` do Supabase; crie ela rodando `supabase/partidas.sql` no SQL Editor. Os nomes contam pelo apelido (maiúsculas não importam).
- **Efeito:** clique na bolinha branca do painel.
- **Giz:** clique no giz azul da mesa ou aperte **G**.
- **Bola na mão:** arraste a branca.
- **Bola 8:** clique na caçapa para cantar (a azul é a cantada).
- **Celular:** arraste para mirar e segure o botão Tacar.
- **V** alterna para a visão de cima.
- **F** liga a câmera livre: WASD anda, mouse olha (clique para travar o mouse), E/Q sobe/desce, Shift corre, roda muda a velocidade. Dá para sair pela porta até a calçada.
- **H** esconde a interface (bom para prints).
- **R** (para quem está assistindo numa mesa online): anda com o próprio personagem, em primeira pessoa, com colisão. Os outros veem o seu avatar caminhando. Dá para sair pela porta e explorar a cidade.

## Menu principal

Idiomas: português, inglês e espanhol (Opções > Idioma; na primeira vez segue o idioma do navegador). Os textos ficam em `src/jogo/00c-textos.js`.

Abre ao entrar no jogo e com **M** (ou o botão Menu): jogar contra o bot, dois jogadores no mesmo PC, treino, online, personagem, créditos e **Opções** (volume geral, ambiente do bar, voz do chat, sensibilidade da mira e qualidade gráfica, tudo salvo no navegador).

**Tutorial:** no menu, "Como jogar" abre um treino guiado de 1 minuto (mirar, tacar, giz, efeito e bola na mão, tacos e menu). Cada passo avança sozinho quando você faz a ação.
- A mesa ocupa a tela inteira, com os controles numa faixa embaixo. Personagem, regras, controles, créditos e o painel online abrem pelo menu, por cima do jogo (Esc volta).
- Opções têm volume de **Música**: uma bossa de bar composta na hora pelo próprio jogo (Web Audio), sem arquivo de áudio e sem licença de terceiros.

## Taco inclinado (massé e pulo)
Com o taco normal, `[` e `]` (ou o controle "Taco inclinado") levantam o taco até 65°. Taco inclinado com efeito lateral faz massé: a branca curva para o lado do efeito, e a curva some conforme o efeito se gasta. A partir de uns 20°, com força e sem efeito lateral, a branca pula por cima das bolas. Quanto mais inclinado, menos força vai para a frente. A inclinação zera depois de cada tacada.

## Física
- **Tabela:** batida forte perde mais velocidade que batida fraca, e o ângulo de saída fica um pouco mais fechado que o de entrada, como numa mesa de verdade.
- **Throw:** o atrito entre as bolas desvia um pouco a bola atingida, de 2 a 3° num corte lento e quase nada numa batida forte. Efeito lateral também empurra a bola atingida para o lado contrário do efeito.

## Modos de jogo
Escolha no menu (M) ou no botão **Modo** embaixo da mesa (online, só quem está sentado; reinicia a partida). O ranqueado é sempre bola 8.
- **Bola 8**: lisas contra listradas, a 8 cantada no fim.
- **9 bolas**: bolas 1 a 9 em losango; acerte sempre a menor primeiro; a 9 numa tacada válida vence; toda falta dá bola na mão; três faltas seguidas perdem.
- **Sinuca brasileira**: 7 bolas que valem de 1 a 7 (vermelha a preta). Matar a bola da vez soma e ela sai; ganha uma tacada livre, em que qualquer bola soma e volta para a marca. Mirar em outra bola fora da tacada livre é tacada de penalidade: errar dá 7 pontos ao adversário. Branca na caçapa: 7 pontos e branca no D. Quando a preta cai por último, ganha quem tem mais pontos.

## Privacidade (LGPD)
- Política de privacidade e termos de uso no menu (**Privacidade**). O e-mail de contato vem de `contato` em `public/config.js`.
- Antes do primeiro online (entrar em mesa, fila, criar conta) aparece um aviso com o que fica visível e a idade mínima (13 anos). Só depois disso o jogo cria a conta anônima e anuncia o apelido no saguão. Mudar `LGV` em `src/jogo/15c-privacidade.js` faz o aviso aparecer de novo.
- **Baixar meus dados** gera um JSON com o que está no navegador e no banco; **Apagar meus dados e minha conta** apaga a conta, os apelidos, o Elo e os amigos, troca o apelido por "(apagado)" nas partidas dos adversários e limpa o navegador. No banco, isso usa `supabase/privacidade.sql` (rodar depois de `amigos.sql`).

## Duplas 2x2
Botão **Duplas 2x2** na barra (vale em qualquer modo, online ou no mesmo PC; não vale no ranqueado nem contra o bot). Jogadores 1 e 3 formam uma dupla e 2 e 4 a outra. A vez passa na ordem 1, 2, 3, 4: quem encaçapa continua; quando a dupla perde a vez, o próximo dela joga na volta seguinte. Online, a mesa espera os quatro sentarem. Partidas de duplas não entram no placar nem no Elo.

## Contra o bot e treino (modo local)

- **Adversário:** o botão troca entre pessoa (dois no mesmo aparelho) e bot fácil, médio ou difícil. O bot escolhe a bola e a caçapa testando várias tacadas na física do jogo; o nível muda quantas ele testa e o quanto a mira treme.
- **Treino:** só você joga, com a mesa sempre aberta. A 8 que cair antes da hora volta para a marca; limpe a mesa e mate a 8 por último.

## A cidade lá fora (fictícia)

Saindo pela porta do Bar do Zé:
- Rua das Palmeiras, com padaria, farmácia, mercado e lanchonete vizinhos do bar e carros estacionados
- **Faculdade Buxa** bem em frente, com a porta do bar de frente para a entrada: painel em V "Faculdade Buxa", canteiro de pastilha azul com palmeiras, escadarias laterais com corrimão laranja, prédio de pastilha azul e faixas vermelhas, galpões em arco, abrigo com propagandas, estacionamento e blocos de 3 andares com a área entre eles
- Praça Central com a Igreja Matriz (com vitrais), ao lado do lago
- Teatro Municipal de vidro e concreto e prédios
- Av. Central com canteiro central e ipês
- Lago Municipal com ilha, pista de caminhada, quiosques, pedalinhos, aquário e letreiro PARQUE
- Silos de cooperativa

## Online

1. Clique em **Criar mesa** e passe o código de 4 letras (ou o link da mesa) para os amigos.
2. Quem entra primeiro senta nas duas vagas; o resto **assiste**. Use **Levantar** e **Sentar** para trocar quem joga.
3. **Chat de voz:** clique em **Ligar microfone**. Todo mundo na mesa ouve, jogando ou assistindo. Clique no nome de alguém para silenciar só essa pessoa. A voz vai direto entre os navegadores (WebRTC); em algumas redes mais fechadas (4G, empresa) a conexão pode não fechar.
4. **Avatares:** cada pessoa aparece no boteco com um avatar 3D e o nome em cima (fica verde quando ela fala). No painel **Seu personagem** dá para escolher corpo (masculino ou feminino), 9 cabelos (curto, raspado, moicano, black power, comprido, rabo de cavalo, coque, careca, boné), cor do cabelo, tom de pele e cor da camisa, com prévia 3D. Fica salvo no navegador.

5. **Ranqueado:** só joga quem chegou pela **Fila ranqueada**; quem abre uma mesa ranqueada pelo código, pela lista ou por link entra para assistir. Cada tacada é refeita no jogo do adversário: se o resultado que chegou não bate com a física (bola que não caiu, falta escondida, bolas fora do lugar), a partida é contestada e não vale para o ranking. Banco: `supabase/ranqueado.sql` (rodar uma vez, depois de `contas.sql`). Revanche volta para a fila.
6. **Moderação:** no perfil de outro jogador (clique no nome dele) há **Silenciar** (esconde o chat e corta a voz dessa pessoa, guardado no aparelho) e **Denunciar** (motivo, texto e as últimas mensagens dela vão para a tabela `denuncias` no Supabase). Palavrões no chat aparecem com asteriscos e apelidos ofensivos são recusados (o jogo mostra "Visitante" no lugar). Banco: `supabase/moderacao.sql` (rodar depois de `privacidade.sql`); o começo do arquivo tem a consulta para ler as denúncias.

## Controle (gamepad)
Funciona no navegador e no app de PC (layout Xbox / Steam Deck): analógico esquerdo mira (LB = mira fina; setas ← → ajuste mínimo), analógico direito gira a câmera, segurar **A** carrega a força e soltar taca (ou o gatilho **RT** é a força: soltar taca), **B** cancela, **X** crítico forçado, **Y** tacos, **RB** giz (RB + analógico direito = efeito), **LT** + analógico esquerdo move a branca na bola na mão, setas ↑ ↓ inclinam o taco, **Select** visão de cima, **Start** menu, **R3** centraliza a câmera. Nos menus: setas/analógico escolhem, **A** aperta, **B** volta. Código em `src/jogo/15d-controle.js`.

## App de PC (Windows e Linux/Steam Deck)
A pasta `desktop/` tem o app em Electron. Ele abre o site (assim quem joga no app e quem joga no navegador estão sempre na mesma versão e se encontram online) e, sem internet, abre a cópia do jogo que vem dentro do instalador (bot, treino e dois no mesmo PC). F11 alterna a tela cheia; em telas de até 1280x800 (Steam Deck) já abre em tela cheia. Microfone só é liberado para o chat de voz do jogo.
- Gerar: no GitHub, **Actions > App de PC > Run workflow**. Sai um instalador e uma versão portátil para Windows e um AppImage para Linux/Steam Deck, em "Artifacts".
- Local: `cd desktop && npm install && npm start` (abre) ou `npm run dist` (gera em `desktop/saida/`).
- Sem integração com a Steam por enquanto.

## Desempenho e arquivos locais
- Three.js, supabase-js e as fontes Barlow ficam em `lib/` (com as licenças): o jogo abre sem CDN, só o online precisa de internet.
- Qualidade gráfica: Baixa desliga as sombras e usa 0,75x de resolução; Média usa sombra 1024; Alta, sombra 2048 e resolução cheia. Na Automática, um PC lento primeiro perde resolução e depois as sombras.
- Opções > Limite de FPS (sem limite, 60 ou 30) para economizar bateria.

## Rodar / publicar

O jogo usa [Vite](https://vite.dev) (precisa de Node 18+).

- Local: `npm install` e `npm run dev` (abre em `http://localhost:5173`; salvar um arquivo recarrega a página).
- Build: `npm run build` gera a pasta `dist/`; `npm run preview` serve o build.
- Vercel: cada push na `main` roda `npm run build` e publica `dist/` (configurado em `vercel.json`).

Onde está cada coisa:
- `index.html`: só o HTML (placar, menus, painéis).
- `src/estilo.css`: o visual.
- `src/jogo/`: o código do jogo, em partes numeradas (`00-base`, `01-fisica`, `02-regras`, `03-rede`, … `16-tutorial`). O `vite.config.js` junta as partes na ordem num só escopo, então uma parte enxerga as variáveis das anteriores, como antes.
- `public/`: arquivos copiados sem mexer: `config.js` (Supabase), `lib/` (Three.js, supabase-js, fontes) e `sfx/`.

### Supabase

Em `public/config.js`, preencha a **Project URL** e a chave **publishable** (ou `anon`) do seu projeto Supabase.
Nunca coloque a chave *secret* / `service_role` no código.
Se o online não conectar, confira em **Realtime → Settings** se o acesso público aos canais está permitido.

## Easter eggs
- **Super aderência:** passe giz 5 vezes seguidas antes de tacar (taco clássico ou Ensebado). O taco gruda na branca: efeito em dobro, nunca falha, e o efeito lateral faz a branca andar em curva.
- **Bebidas (B):** Refri de cola tira 2 de tontura e dá +12% de força nas 2 próximas tacadas. Cachaça (+1) e Pinga (+2) deixam a mira balançando sozinha e aumentam a chance de crítico; com 4+ a tela fica embaçada e torta. A tontura cai 1 por minuto e os outros veem seu boneco cambaleando.

## Créditos
- Sons de tacada, batida de bolas, tabela e caçapa: **Pool And Billiards SFX**, de Suraj Kispotta (CC0).
