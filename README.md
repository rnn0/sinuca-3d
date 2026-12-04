# Sinuca de Boteco 3D · bola 8

Jogo de sinuca (bola 8) em 3D no navegador, num boteco raiz brasileiro, com multiplayer online. Inspirado no *Bilhar 3D Pool* da Steam.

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
- **Crítico aleatório:** toda pancada tem 25% de chance de sair crítica, com **3x** a força e a velocidade (aviso CRÍTICO! 3x, estrondo e branca pulando alto).
- **Crítico forçado:** aperte **X** (ou o botão Forçar crítico) para armar; a próxima pancada sai crítica com certeza, com **2,1x** a força. Depois de usado, desarma.
- **Taco canhão de mola:** aperte **T** (ou o botão Taco) para trocar. Cada toque no **Ctrl** dá uma carga na mola (a alavanca vermelha bombeia e o pistão recolhe), até **15 cargas**. **Espaço** dispara (no celular: botões Segure para tacar = carga e Disparar). A força cresce por carga: 1 carga = 0,25x a força máxima do taco normal, 7 cargas ≈ 1,2x, 15 cargas = **10x**. Os críticos (aleatório 3x e forçado 2,1x) multiplicam por cima. **Esc** descarrega. Não gasta giz e nunca falha, mas o efeito na branca é 40% mais fraco e o coice desvia um pouquinho a mira.
- **Varal (estilingue):** segure **Ctrl** e puxe o mouse para trás para esticar o elástico entre os dois postes; arrastar para o lado faz a branca sair em **curva** (o medidor mostra "CURVA → 40%"). Sem efeito, sem giz.
- **Marreta:** segure **Ctrl** e puxe para levantar a marreta; ao soltar ela bate de cima e a branca **pula por cima das outras bolas** (quanto mais forte, mais tempo no ar), perde força ao cair e a mira é menos precisa.
- **GRAXA VÉIA (lendário):** aparece de vez em quando (12% de chance no começo da sua vez, com aviso). Aperte **T** até achar o taco preto e dourado. Toda bola que encostar na branca fica escorregadia e anda o **dobro**, e os gêmeos gritam a cada batida. Vale só uma tacada; depois volta para o seu taco.
- **Cajado Estelar:** varinha rosa e branca com estrela dourada. Aperte **Y** para escolher o poder: **Cartas mágicas** (cada tacada sorteia uma carta: Vento = a branca faz curva sozinha; Gelo = a bola atingida para seco; Espelho = a tacada sai duas vezes, a branca ganha um segundo empurrão; Sono = uma bola do adversário fica parada como pedra nessa jogada), **Selar** (a primeira bola que a branca tocar vira fantasma e nada bate nela nessa jogada) ou **Estrela guia** (mostra em dourado o caminho da branca até a segunda batida).
- **Cajado de Mago:** cajado de madeira com orbe. **Y** escolhe: **Bola de fogo** (a branca pega fogo e atravessa a primeira bola sem perder velocidade, empurrando ela) ou **Raio em cadeia** (cada bola que a branca acerta dá um choque na bola mais próxima, que leva um tranco).
- **Martelo do Trovão:** bate de cima como a marreta (sem pulo). Quando a branca para, cai um raio nela e empurra todas as bolas em volta para fora.
- **Lança de Gelo:** a branca deixa um rastro de gelo azul; qualquer bola que cruzar o rastro desliza sem atrito até bater em algo (no máximo 2 vezes por bola).
- **Cajado do Tempo:** depois de tacar, aperte **Z** (ou o botão Voltar no tempo) enquanto as bolas rolam: tudo rebobina e você mira de novo. A tacada seguinte não pode voltar.
- **Taco Portal:** com o mouse sobre a mesa, aperte **P** para colocar o portal laranja e de novo para o azul (um terceiro P recomeça). Cada portal tem uma seta que aponta para onde a mira estava quando você apertou P: a bola que entra num portal sai pelo outro na direção da seta dele, com a mesma velocidade.
- **Varinha da Gravidade:** clique numa caçapa para escolher (anel roxo). Por 2 segundos depois da tacada, todas as bolas perto são puxadas para ela.
- **Taco Clone:** a branca sai junto com 2 clones translúcidos em leque. Os clones empurram a primeira bola que tocarem e somem; só a branca do meio conta para as regras.
- **Achar partida (matchmaking):** com o apelido preenchido, clique em **Achar partida**. Você entra numa fila pública; quando aparece outra pessoa, os dois são levados juntos para uma mesa nova e já sentam como jogador 1 e 2. Clique de novo para cancelar.
- **Fila ranqueada:** botão ao lado de Achar partida. Pareia só com quem também está na fila ranqueada; a mesa (código começando com 0) só aceita o taco normal, sem bebidas, sem super aderência e sem os gêmeos atrapalhando. As vitórias ranqueadas aparecem no ranking do bar como "(N rank.)".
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

## Márcio e Marcelo (Graxa Véia)

Os gêmeos andam pelo boteco. Quando alguém dá uma **pancada** (acima de 100%) e encaçapa alguma bola, os dois pulam e gritam **"OOOOOOOH GRAXA VÉIIIIA"** (balão + voz sintetizada do navegador). Clique neles, ou chegue perto andando/na câmera livre e aperte **E**, para conversar.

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

## Rodar / publicar

É um site estático: `index.html` + `config.js`. Não tem build.

- Local: `python3 -m http.server` e abra `http://localhost:8000`
- Vercel: *Add New → Project*, importe este repositório e clique em Deploy (sem configurações).

### Supabase

Em `config.js`, preencha a **Project URL** e a chave **publishable** (ou `anon`) do seu projeto Supabase.
Nunca coloque a chave *secret* / `service_role` no código.
Se o online não conectar, confira em **Realtime → Settings** se o acesso público aos canais está permitido.

## Easter eggs
- **Super aderência:** passe giz 5 vezes seguidas antes de tacar (taco clássico ou Graxa Véia). O taco gruda na branca: efeito em dobro, nunca falha, e o efeito lateral faz a branca andar em curva.
- **Bola nos gêmeos:** toda pancada tem 18% de chance de uma bola voar da mesa na cabeça do Márcio ou do Marcelo. Ele fica vermelho, ganha um curativo e passa uns 25 segundos bravo, xingando e balançando o punho.
- **Bebidas (B):** Coca-Cola tira 2 de tontura e dá +12% de força nas 2 próximas tacadas. Cachaça (+1) e Pinga (+2) deixam a mira balançando sozinha e aumentam a chance de crítico; com 4+ a tela fica embaçada e torta. A tontura cai 1 por minuto e os outros veem seu boneco cambaleando.
- **GRAAAXAAA:** em 8% das tacadas, os gêmeos vêm até a mesa no meio da jogada e chacoalham ela gritando. As bolas tremem e qualquer bola (menos a branca e a 8) muito perto de uma caçapa cai e conta como encaçapada.

## Créditos
- Sons de tacada, batida de bolas, tabela e caçapa: **Pool And Billiards SFX**, de Suraj Kispotta (CC0).
