# Diagrama de classes

Arquitetura da Arena de Batalha 2.0, dividida em quatro diagramas para ficar legível: primeiro a visão geral e depois cada parte em detalhe. O GitHub desenha os diagramas automaticamente; no VS Code, use a extensão *Markdown Preview Mermaid Support*.

Legenda: `-` privado · `#` protegido · `+` público · *itálico* = abstrato (cada subclasse implementa o seu). Os `get`/`set` comuns foram omitidos.

## 1. Visão geral

Como as partes se ligam. Os membros de cada classe aparecem nos diagramas seguintes.

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#eef5ec','primaryBorderColor':'#4a7a5a','primaryTextColor':'#111','lineColor':'#222','fontFamily':'DejaVu Sans, Verdana, sans-serif'},'class':{'hideEmptyMembersBox':true}}}%%
classDiagram
    direction LR
    class Jogo
    class Jogador {
        <<abstract>>
    }
    class ModoBatalha {
        <<abstract>>
    }
    class ResultadoAcao {
        <<interface>>
    }
    class ResultadoBatalha {
        <<interface>>
    }
    class JogoError {
        <<abstract>>
    }
    Jogo "1" o-- "0..*" Jogador : cadastra
    ModoBatalha "1" o-- "2..*" Jogador : participantes
    Jogador ..> ResultadoAcao : gera
    ModoBatalha ..> ResultadoBatalha : retorna
    Jogo ..> JogoError : lança
    Jogador ..> JogoError : lança
    ModoBatalha ..> JogoError : lança
```

## 2. Personagens

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#eef5ec','primaryBorderColor':'#4a7a5a','primaryTextColor':'#111','lineColor':'#222','fontFamily':'DejaVu Sans, Verdana, sans-serif'},'class':{'hideEmptyMembersBox':true}}}%%
classDiagram
    class Jogador {
        <<abstract>>
        - _id: number
        - _nome: string
        - _vida: number
        - _vidaMaxima: number
        - _forcaAtaque: number
        - _energia: number
        - _energiaInicial: number
        + atacar()
        + usarHabilidade()
        + podeUsarHabilidade()
        + receberDano()
        + recuperarVida()
        + recuperarEnergia()
        + estaVivo()
        + restaurar()
        + custoHabilidade()*
        + descreverHabilidade()*
        # executarHabilidade()*
        # calcularDano()
        # ajustarDanoRecebido()
        # gastarEnergia()
        # verificarSePodeAgir()
        # criarResultado()
    }
    class Guerreiro {
        - _bonusAtaque: number
        - _bonusInicial: number
        + restaurar()
        # calcularDano()
        # executarHabilidade()
    }
    class Mago {
        + atacar()
        # executarHabilidade()
    }
    class Arqueiro {
        - _chanceCritico: number
        - _sortear: Function
        - _ultimoFoiCritico: boolean
        + atacar()
        + restaurar()
        # calcularDano()
        # executarHabilidade()
        - danoComCritico()
    }
    class Paladino {
        - _reducaoDano: number
        - _fe: number
        + reducaoAtual()
        + restaurar()
        # ajustarDanoRecebido()
        # executarHabilidade()
        - ganharFe()
    }
    class Cronomante {
        - _historicoVida: number[]
        + podeUsarHabilidade()
        + receberDano()
        + restaurar()
        # executarHabilidade()
    }
    class Necromante {
        - _servos: Servo[]
        - _proximoServo: number
        + restaurar()
        # calcularDano()
        # ajustarDanoRecebido()
        # executarHabilidade()
        - servosVivos()
        - invocarServo()
        - drenarServo()
    }
    class Servo {
        <<interface>>
        + nome: string
        + vida: number
        + vidaMaxima: number
    }
    Jogador <|-- Guerreiro
    Jogador <|-- Mago
    Jogador <|-- Arqueiro
    Jogador <|-- Paladino
    Jogador <|-- Cronomante
    Jogador <|-- Necromante
    Necromante "1" *-- "0..*" Servo
```

## 3. Jogo e modos de batalha

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#eef5ec','primaryBorderColor':'#4a7a5a','primaryTextColor':'#111','lineColor':'#222','fontFamily':'DejaVu Sans, Verdana, sans-serif'},'class':{'hideEmptyMembersBox':true}}}%%
classDiagram
    class Jogo {
        - _jogadores: Jogador[]
        + incluir()
        + consultar()
        + excluir()
        + listarJogadores()
        + listarJogadoresVivos()
        + contarJogadoresVivos()
        + consultarMaisForte()
        + recuperarEnergia()
    }
    class ModoBatalha {
        <<abstract>>
        - _nome: string
        - _turno: number
        - _limiteTurnos: number
        - _registro: ResultadoAcao[]
        + verificar()
        + executarTurno()
        + executar()
        + terminou()
        + resultado()
        # validar()*
        # jogarTurno()*
        # definirVencedores()*
        # agir()
        # escolherAlvo()
        # vivos()
    }
    class Duelo {
        - _jogador1: Jogador
        - _jogador2: Jogador
    }
    class Sobrevivencia {
        - _heroi: Jogador
        - _ondas: Jogador[]
        - _ondaAtual: number
        - descansar()
    }
    class Coroa {
        - _participantes: Jogador[]
        - _portador: Jogador
        # escolherAlvo()
        - adversariosDe()
        - passarCoroa()
    }
    class Equipes {
        - _equipeA: Jogador[]
        - _equipeB: Jogador[]
        # escolherAlvo()
        - jogarEquipe()
        - aplicarApoio()
        - somarVida()
    }
    class ResultadoBatalha {
        <<interface>>
        + modo: string
        + vencedores: Jogador[]
        + turnos: number
        + registro: ResultadoAcao[]
    }
    class ResultadoAcao {
        <<interface>>
        + ator: string
        + alvo: string
        + tipo: string
        + valor: number
        + mensagem: string
    }
    ModoBatalha <|-- Duelo
    ModoBatalha <|-- Sobrevivencia
    ModoBatalha <|-- Coroa
    ModoBatalha <|-- Equipes
    ModoBatalha ..> ResultadoBatalha : retorna
    ResultadoBatalha "1" o-- "0..*" ResultadoAcao : registro
```

O `Jogo` não conhece os modos: a interface pega os participantes no `Jogo` e entrega a lista para o modo escolhido.

## 4. Exceções

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#eef5ec','primaryBorderColor':'#4a7a5a','primaryTextColor':'#111','lineColor':'#222','fontFamily':'DejaVu Sans, Verdana, sans-serif'},'class':{'hideEmptyMembersBox':true}}}%%
classDiagram
    class Error
    class JogoError {
        <<abstract>>
    }
    class JogadorDuplicadoError
    class JogadorNaoEncontradoError
    class JogadorDerrotadoError
    class EnergiaInsuficienteError
    class BatalhaInvalidaError
    Error <|-- JogoError
    JogoError <|-- JogadorDuplicadoError
    JogoError <|-- JogadorNaoEncontradoError
    JogoError <|-- JogadorDerrotadoError
    JogoError <|-- EnergiaInsuficienteError
    JogoError <|-- BatalhaInvalidaError
```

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
- **Todas as exceções do jogo herdam de `JogoError`**, que herda de `Error`. Assim a interface pode tratar qualquer erro do jogo com um único `catch` e mostrar a mensagem no banner.
- `JogadorDuplicadoError` e `JogadorNaoEncontradoError` são lançadas pelo `Jogo`; `JogadorDerrotadoError` e `EnergiaInsuficienteError`, pelo `Jogador`; `BatalhaInvalidaError`, pelos modos de batalha, quando os participantes não servem para o modo ou a batalha já terminou.
