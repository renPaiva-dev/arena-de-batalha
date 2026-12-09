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
- **`usarHabilidade` segue o padrão Template Method.** A base verifica se o personagem pode agir e se há alvos, desconta a energia (`custoHabilidade`) e só então chama `executarHabilidade`, que cada subclasse implementa. Nenhuma subclasse repete essas verificações.
- **A mana do Mago virou a `energia` da classe base.** Todos os personagens têm energia, e o `Jogo` deixou de precisar de `instanceof Mago`.
- **Dois ganchos protegidos para as subclasses sobrescreverem:**
  - `calcularDano`: quanto o personagem causa (Guerreiro soma o bônus, Arqueiro pode dar crítico).
  - `ajustarDanoRecebido`: quanto o personagem sofre (Paladino reduz).

  `atacar` e `receberDano` ficam na base e chamam esses ganchos. As subclasses mudam só o que é delas, sem repetir a lógica de vida.
- **Listas internas nunca saem do objeto.** Os getters de lista (`Jogo.listarJogadores`, `ModoBatalha.registro`, `Equipes.equipeA`/`equipeB`, `Coroa.participantes`, `Cronomante.historicoVida`, `Necromante.servos`) devolvem cópias, e os modos copiam as listas recebidas no construtor. Quem está de fora consegue ler, mas não consegue incluir ou tirar participantes no meio da batalha.
- **A validação dos atributos comuns fica só no construtor de `Jogador`.** As subclasses chamam `super(...)` e validam apenas o atributo novo.
- **O Paladino tem um recurso próprio, a Fé.** Um quarto do dano bloqueado pelo escudo vira fé (até 100); a fé soma até +10% à redução de dano (teto de 60%) e é consumida pela Luz Sagrada, que cura 10% da vida máxima mais 20% da fé gasta.
- **O Cronomante guarda a vida que tinha antes dos dois últimos golpes**, sobrescrevendo `receberDano` com `super`. A habilidade Rebobinar volta a vida para como estava dois golpes atrás e causa no alvo dano igual a 75% da vida recuperada; `podeUsarHabilidade` é sobrescrito para ele só rebobinar quando já perdeu vida.
- **O Necromante invoca servos** (até 2 vivos, 30 de vida cada). A habilidade Erga-se invoca um servo e ataca no mesmo turno; com 2 servos vivos, ou ferido, ela drena 15 de vida de um servo para curar o Necromante. Cada servo vivo soma 5 ao dano (`calcularDano`) e o primeiro servo absorve metade do dano recebido (`ajustarDanoRecebido`). Os servos não são `Jogador`: são só dados (`Servo`) que pertencem ao Necromante, por isso a relação é de composição.
- **`restaurar()` devolve o personagem ao estado do cadastro** (vida máxima e energia inicial). Cada classe com estado próprio sobrescreve e chama `super.restaurar()`: o Guerreiro volta ao bônus inicial, o Paladino zera a fé, o Necromante perde os servos, o Cronomante limpa o histórico e o Arqueiro esquece o último crítico. O botão *Reiniciar combatentes* restaura só os participantes da batalha e prepara outra igual.
- **O Arqueiro recebe a função de sorteio no construtor** (por padrão `Math.random`). Assim os testes conseguem forçar um crítico.

### Jogo
- **O `Jogo` só cadastra e consulta os personagens.** A lógica de batalha saiu dele e foi para os modos.

### Modos de batalha
- **`ModoBatalha` também segue o Template Method.** `executarTurno()` e `executar()` ficam na base e fazem o que é comum: validar, contar turnos, respeitar o limite de turnos e guardar o registro. Cada modo implementa só as próprias regras (`validar`, `jogarTurno`, `definirVencedores`).
- **As ações são automáticas:** `agir` usa a habilidade quando há energia e, se não houver, ataca o adversário vivo com menos vida (`escolherAlvo`).
- **`executarTurno()` roda um turno por vez.** A interface pode chamar esse método a cada clique para mostrar a batalha acontecendo; `executar()` roda até o fim.
- **A Coroa** é um todos contra todos (3 ou mais). Quem derrota alguém primeiro conquista a coroa, e quem derrota o portador a toma; ao conquistá-la, recupera 40% da vida máxima. O portador causa 50% de dano extra, mas `escolherAlvo` é sobrescrito para que todos ataquem ele. Vence o último vivo ou quem estiver com a coroa quando os turnos acabarem.
- **Equipes** coloca duas equipes uma contra a outra. Todos atacam o adversário com maior força (`escolherAlvo` sobrescrito), a iniciativa alterna a cada turno e, no fim de cada turno, o aliado mais ferido de cada equipe recupera 10% da vida máxima. Se os turnos acabarem, vence a equipe com mais vida total.
- **O limite de turnos evita batalhas infinitas** (o antigo `duelar` podia entrar em loop).

### Separação entre regras e interface
- **As classes de jogo não acessam o DOM.** Toda ação devolve um `ResultadoAcao`, com uma mensagem pronta e os valores. A interface só lê esses resultados.

### Exceções
- **Todas as exceções do jogo herdam de `JogoError`**, que herda de `Error`. Assim a interface pode tratar qualquer erro do jogo com um único `catch` e mostrar a mensagem no banner. Só os erros da própria interface (campo vazio no formulário, elemento que falta no HTML) usam `Error` direto.
- `JogadorDuplicadoError` e `JogadorNaoEncontradoError` são lançadas pelo `Jogo`; `EnergiaInsuficienteError` e `AlvoInvalidoError` (habilidade sem nenhum alvo vivo além do próprio personagem), pelo `Jogador`; `AtributoInvalidoError`, pelo construtor do `Jogador` e das subclasses, quando um atributo do cadastro está fora do intervalo; `JogadorDerrotadoError`, pelo `Jogador` (ao agir ou atacar alguém já derrotado) e pelo `Jogo` (ao recuperar a energia de um derrotado); `BatalhaInvalidaError`, pelos modos de batalha, quando os participantes não servem para o modo ou a batalha já terminou.
