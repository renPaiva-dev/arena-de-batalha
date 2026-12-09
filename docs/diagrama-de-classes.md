# Diagrama de classes

Arquitetura da Arena de Batalha 2.0, dividida em quatro diagramas para ficar legível: primeiro a visão geral e depois cada parte em detalhe. As imagens ficam em [diagramas/](diagramas/) e são geradas pelo script `diagramas/gerar.py` (`python3 docs/diagramas/gerar.py`).

Legenda: `-` privado · `#` protegido · `+` público · *itálico* = abstrato (cada subclasse implementa o seu). Construtores, `get`/`set` comuns, parâmetros e tipos de retorno foram omitidos; `/` marca um atributo derivado, calculado por um `get` (`Paladino.reducaoAtual`, `Sobrevivencia.totalOndas`). A mesma legenda, com os tipos de seta e as multiplicidades, está no rodapé do primeiro diagrama.

## 1. Visão geral

Como as partes se ligam. Os membros de cada classe aparecem nos diagramas seguintes.

![Visão geral das classes](diagramas/visao-geral.svg)

## 2. Personagens

![Hierarquia dos personagens](diagramas/personagens.svg)

## 3. Jogo e modos de batalha

![Jogo e modos de batalha](diagramas/modos-de-batalha.svg)

O `Jogo` não conhece os modos: a interface pega os participantes no `Jogo` e entrega a lista para o modo escolhido.

## 4. Exceções

![Hierarquia das exceções](diagramas/excecoes.svg)

## Decisões principais

### Personagens
- **`Jogador` é abstrata.** Todo personagem tem um ataque básico (`atacar`, gratuito) e uma habilidade especial (`usarHabilidade`, que gasta energia).
- **`usarHabilidade` segue o padrão Template Method.** A base verifica se o personagem pode agir, se há alvos e se a habilidade teria efeito (o gancho `habilidadeTeriaEfeito`, que sem efeito lança `HabilidadeSemEfeitoError`), desconta a energia (`custoHabilidade`) e só então chama `executarHabilidade`, que cada subclasse implementa. Nenhuma subclasse repete essas verificações.
- **A mana do Mago virou a `energia` da classe base.** Todos os personagens têm energia, e o `Jogo` deixou de precisar de `instanceof Mago`; o nome do recurso (Mana, Essência) vem de `nomeEnergia()`, sobrescrito por cada classe.
- **Dois ganchos protegidos para as subclasses sobrescreverem:**
  - `calcularDano`: quanto o personagem causa (Guerreiro soma o bônus, Arqueiro pode dar crítico).
  - `ajustarDanoRecebido`: quanto o personagem sofre (Paladino reduz).

  `atacar` e `receberDano` ficam na base e chamam esses ganchos. As subclasses mudam só o que é delas, sem repetir a lógica de vida.
- **Listas internas nunca saem do objeto.** Os getters de lista (`Jogo.listarJogadores`, `ModoBatalha.registro`, `Equipes.equipeA`/`equipeB`, `Coroa.participantes`, `Cronomante.historicoVida`, `Necromante.servos`) devolvem cópias, e os modos copiam as listas recebidas no construtor. Quem está de fora consegue ler, mas não consegue incluir ou tirar participantes no meio da batalha.
- **A validação dos atributos comuns fica só no construtor de `Jogador`.** As subclasses chamam `super(...)` e validam apenas o atributo novo.
- **O Paladino tem um recurso próprio, a Fé.** Um quarto do dano bloqueado pelo escudo vira fé (até 100); a fé soma até +10% à redução de dano (teto de 60%) e é consumida pela Luz Sagrada, que cura 10% da vida máxima mais 20% da fé gasta.
- **O Cronomante guarda a vida que tinha antes dos dois últimos golpes**, sobrescrevendo `receberDano` com `super`. A habilidade Rebobinar volta a vida para como estava dois golpes atrás e causa no alvo dano igual a 75% da vida recuperada; `habilidadeTeriaEfeito` é sobrescrito para ele só rebobinar quando há vida a recuperar. Como `usarHabilidade` também consulta esse gancho, a regra vale para a IA (`podeUsarHabilidade`) e para quem chama a habilidade direto, que recebe `HabilidadeSemEfeitoError` sem gastar energia.
- **O Necromante invoca servos** (até 2 vivos, 30 de vida cada). A habilidade Erga-se invoca um servo e ataca no mesmo turno; com 2 servos vivos, ou ferido, ela drena 15 de vida de um servo para curar o Necromante. Com 2 servos vivos e a vida cheia, `habilidadeTeriaEfeito` devolve falso, porque o dreno curaria 0: a IA ataca em vez de gastar essência à toa, e uma chamada direta lança `HabilidadeSemEfeitoError`. Cada servo vivo soma 5 ao dano (`calcularDano`) e o primeiro servo absorve metade do dano recebido (`ajustarDanoRecebido`). Os servos não são `Jogador`: são só dados (`Servo`) que pertencem ao Necromante, por isso a relação é de composição. `Jogador.servos` devolve uma lista vazia e só o Necromante o sobrescreve.
- **`restaurar()` devolve o personagem ao estado do cadastro** (vida máxima e energia inicial). Cada classe com estado próprio sobrescreve e chama `super.restaurar()`: o Guerreiro volta ao bônus inicial, o Paladino zera a fé, o Necromante perde os servos, o Cronomante limpa o histórico e o Arqueiro esquece o último crítico. O botão *Reiniciar combatentes* restaura só os participantes da batalha e prepara outra igual.
- **O Arqueiro recebe a função de sorteio no construtor** (por padrão `Math.random`). Assim os testes conseguem forçar um crítico.

### Jogo
- **O `Jogo` só cadastra e consulta os personagens.** A lógica de batalha saiu dele e foi para os modos.

### Modos de batalha
- **`ModoBatalha` também segue o Template Method.** `executarTurno()` e `executar()` ficam na base e fazem o que é comum: validar, contar turnos, respeitar o limite de turnos e guardar o registro. Cada modo implementa só as próprias regras (`validar`, `jogarTurno`, `definirVencedores`).
- **As ações são automáticas:** `agir` usa a habilidade quando há energia e, se não houver, ataca o adversário vivo com menos vida (`escolherAlvo`).
- **`executarTurno()` roda um turno por vez.** A interface pode chamar esse método a cada clique para mostrar a batalha acontecendo; `executar()` roda até o fim.
- **A Coroa** é um todos contra todos (3 ou mais). Quem derrota alguém primeiro conquista a coroa, e quem derrota o portador a toma; ao conquistá-la, recupera 40% da vida máxima. O portador causa 50% de dano extra, calculado sobre o dano que o alvo sofreu de fato (uma cura não vira dano, e uma Explosão Arcana não soma no alvo o dano dos outros), mas `escolherAlvo` é sobrescrito para que todos ataquem ele. Vence o último vivo ou quem estiver com a coroa quando os turnos acabarem.
- **Equipes** coloca duas equipes uma contra a outra. Todos atacam o adversário com maior força (`escolherAlvo` sobrescrito), a iniciativa alterna a cada turno e, no fim de cada turno, o aliado mais ferido de cada equipe recupera 10% da vida máxima. Se os turnos acabarem, vence a equipe com mais vida total.
- **O limite de turnos evita batalhas infinitas** (o antigo `duelar` podia entrar em loop).

### Separação entre regras e interface
- **As classes de jogo não acessam o DOM.** Toda ação devolve um `ResultadoAcao`, com uma mensagem pronta e os valores. A interface só lê esses resultados.
- **A identidade de um combatente é o id, não o nome.** O `Jogo` só impede id repetido, então pode haver duas "Ana". Por isso o `ResultadoAcao` traz `idAtor`, e é por ele que a interface destaca quem agiu e escolhe o ícone da classe no grimório; `ator` e `alvo` são só texto para exibição.
- **A interface não pergunta o tipo do objeto (sem `instanceof`).** Quem sabe o que exibir é o próprio objeto, por métodos sobrescritos:
  - `Jogador`: `nomeClasse()` (abstrato), `nomeEnergia()`, `atributosExtras()`, `medidoresExtras()` e `servos`. A base devolve o padrão (Energia, listas vazias) e cada classe sobrescreve só o que tem de próprio: o bônus do Guerreiro, a fé do Paladino, o histórico do Cronomante...
  - `ModoBatalha`: `descreverEstado()`, `papelDe(jogador)` (equipe ou portador da coroa) e `tituloResultado()`, que preenche o `titulo` do `ResultadoBatalha`. Os modos chamam `super` e acrescentam a sua parte (ondas, portador, equipes de pé).

  Um personagem ou modo novo aparece na interface sem mudar os painéis.

### Exceções
- **Todas as exceções do jogo herdam de `JogoError`**, que herda de `Error`. Assim a interface pode tratar qualquer erro do jogo com um único `catch` e mostrar a mensagem no banner. Só os erros da própria interface (campo vazio no formulário, elemento que falta no HTML) usam `Error` direto.
- `JogadorDuplicadoError` e `JogadorNaoEncontradoError` são lançadas pelo `Jogo`; `EnergiaInsuficienteError`, `AlvoInvalidoError` (habilidade sem nenhum alvo vivo além do próprio personagem) e `HabilidadeSemEfeitoError` (habilidade que não faria nada, como o Rebobinar sem vida a recuperar), pelo `Jogador`; `AtributoInvalidoError`, pelo construtor do `Jogador` e das subclasses, quando um atributo do cadastro está fora do intervalo; `JogadorDerrotadoError`, pelo `Jogador` (ao agir ou atacar alguém já derrotado) e pelo `Jogo` (ao recuperar a energia de um derrotado); `BatalhaInvalidaError`, pelos modos de batalha, quando os participantes não servem para o modo ou a batalha já terminou.
