# Diagrama de classes

Proposta de arquitetura da Arena de Batalha 2.0. O GitHub desenha o diagrama abaixo automaticamente.

Legenda: `-` privado · `#` protegido · `+` público · `*` método abstrato (cada subclasse implementa o seu).

```mermaid
classDiagram
    direction TB

    %% ===================== Personagens =====================
    class Jogador {
        <<abstract>>
        -_id: number
        -_nome: string
        -_vida: number
        -_vidaMaxima: number
        -_forcaAtaque: number
        -_energia: number
        -_energiaMaxima: number
        +get id() number
        +get nome() string
        +get vida() number
        +get vidaMaxima() number
        +get forcaAtaque() number
        +get energia() number
        +set nome(nome: string)
        +atacar(alvo: Jogador) ResultadoAcao
        +usarHabilidade(alvos: Jogador[]) ResultadoAcao*
        +receberDano(valor: number) number
        +recuperarVida(valor: number) void
        +recuperarEnergia(valor: number) void
        +estaVivo() boolean
        +getInvocacoes() Jogador[]
        +descreverHabilidade() string*
        #calcularDano(alvo: Jogador) number
        #ajustarDanoRecebido(valor: number) number
        #gastarEnergia(custo: number) void
        #verificarSePodeAgir() void
    }

    class Guerreiro {
        -_bonusAtaque: number
        #calcularDano(alvo: Jogador) number
        +usarHabilidade(alvos: Jogador[]) ResultadoAcao
        +descreverHabilidade() string
    }

    class Mago {
        +atacar(alvo: Jogador) ResultadoAcao
        +usarHabilidade(alvos: Jogador[]) ResultadoAcao
        +descreverHabilidade() string
    }

    class Arqueiro {
        -_chanceCritico: number
        -_sortear: Function
        #calcularDano(alvo: Jogador) number
        +usarHabilidade(alvos: Jogador[]) ResultadoAcao
        +descreverHabilidade() string
    }

    class Paladino {
        -_reducaoDano: number
        #ajustarDanoRecebido(valor: number) number
        +usarHabilidade(alvos: Jogador[]) ResultadoAcao
        +descreverHabilidade() string
    }

    class Necromante {
        -_servos: Servo[]
        -_limiteServos: number
        +usarHabilidade(alvos: Jogador[]) ResultadoAcao
        +getInvocacoes() Jogador[]
        +receberDano(valor: number) number
        +descreverHabilidade() string
        -invocarServo() Servo
        -dissiparServos() void
    }

    class Servo {
        -_invocador: Necromante
        +get invocador() Necromante
        +usarHabilidade(alvos: Jogador[]) ResultadoAcao
        +descreverHabilidade() string
    }

    Jogador <|-- Guerreiro
    Jogador <|-- Mago
    Jogador <|-- Arqueiro
    Jogador <|-- Paladino
    Jogador <|-- Necromante
    Jogador <|-- Servo
    Necromante "1" *-- "0..3" Servo : invoca

    %% ===================== Jogo =====================
    class Jogo {
        -_jogadores: Jogador[]
        +incluir(jogador: Jogador) void
        +consultar(id: number) Jogador
        +excluir(id: number) void
        +listarJogadores() Jogador[]
        +listarJogadoresVivos() Jogador[]
        +criarBatalha(modo: ModoBatalha) ModoBatalha
    }

    Jogo "1" o-- "*" Jogador : cadastra

    %% ===================== Modos de batalha =====================
    class ModoBatalha {
        <<abstract>>
        -_nome: string
        -_turno: number
        -_limiteTurnos: number
        -_registro: ResultadoAcao[]
        +get nome() string
        +get registro() ResultadoAcao[]
        +executarTurno() ResultadoAcao[]
        +executar() ResultadoBatalha
        +terminou() boolean
        #validar() void*
        #jogarTurno() ResultadoAcao[]*
        #definirVencedores() Jogador[]*
        #escolherAlvo(atacante: Jogador, adversarios: Jogador[]) Jogador
        #combatentesAtivos(lado: Jogador[]) Jogador[]
    }

    class Duelo {
        -_jogador1: Jogador
        -_jogador2: Jogador
    }

    class Sobrevivencia {
        -_heroi: Jogador
        -_ondas: Jogador[]
        -_ondaAtual: number
    }

    class Equipes {
        -_equipeA: Jogador[]
        -_equipeB: Jogador[]
    }

    ModoBatalha <|-- Duelo
    ModoBatalha <|-- Sobrevivencia
    ModoBatalha <|-- Equipes
    ModoBatalha ..> Jogador : usa

    class ResultadoAcao {
        <<interface>>
        +ator: string
        +alvo: string
        +tipo: string
        +valor: number
        +mensagem: string
    }

    class ResultadoBatalha {
        <<interface>>
        +vencedores: Jogador[]
        +turnos: number
        +registro: ResultadoAcao[]
    }

    ModoBatalha ..> ResultadoAcao
    ModoBatalha ..> ResultadoBatalha

    %% ===================== Exceções =====================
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
- **`Jogador` vira abstrata.** Todo personagem tem um ataque básico (`atacar`, gratuito) e uma habilidade especial (`usarHabilidade`, que gasta energia). Cada subclasse implementa a própria habilidade: polimorfismo de verdade, sem `instanceof`.
- **A mana do Mago vira a `energia` da classe base.** Todos os personagens passam a ter energia, e `gastarEnergia` lança `EnergiaInsuficienteError` quando falta.
- **Dois "ganchos" protegidos para as subclasses sobrescreverem:**
  - `calcularDano`: quanto o personagem causa (Guerreiro soma o bônus, Arqueiro pode dar crítico).
  - `ajustarDanoRecebido`: quanto o personagem sofre (Paladino reduz).

  `atacar` e `receberDano` continuam na base e chamam esses ganchos. As subclasses mudam só o que é delas, sem repetir a lógica de vida.
- **A validação dos atributos fica só no construtor de `Jogador`.** As subclasses chamam `super(...)` e validam apenas o atributo novo.
- **`verificarSePodeAgir`** lança `JogadorDerrotadoError` se um personagem derrotado tentar agir. Ela substitui as várias checagens de "está vivo" espalhadas hoje.
- **O Arqueiro recebe a função de sorteio no construtor** (`_sortear`, por padrão `Math.random`). Assim os testes conseguem forçar um crítico sem depender da sorte.

### Necromante e servos
- **A habilidade do Necromante invoca um `Servo`**, com até 3 ao mesmo tempo (`_limiteServos`). Se o limite já foi atingido, a habilidade lança `BatalhaInvalidaError`.
- **`Servo` é um `Jogador`.** Ele ataca, recebe dano e morre como qualquer personagem, então os modos de batalha o tratam igual aos outros, sem código especial. A habilidade do servo é o **Sacrifício**: ele morre e transfere a vida restante para o invocador.
- **Os modos descobrem os servos por polimorfismo.** `getInvocacoes()` retorna `[]` na base e os servos vivos no Necromante. Cada modo usa `combatentesAtivos(lado)`, que junta os personagens do lado com as invocações deles. Assim nenhum modo precisa saber que o Necromante existe.
- **Quando o Necromante é derrotado, os servos se desfazem.** `receberDano` é sobrescrito com `super.receberDano(...)` seguido de `dissiparServos()`.
- **Os servos não são cadastrados no `Jogo`.** Eles existem só durante a batalha, dentro do Necromante (composição).

### Jogo
- **`incluir`, `consultar` e `excluir` lançam exceções** (`JogadorDuplicadoError`, `JogadorNaoEncontradoError`) em vez de retornar `false` ou `null`. A interface captura com `try/catch` e mostra a mensagem.
- **A lógica de batalha sai do `Jogo` e vai para os modos.** O `Jogo` só cadastra os personagens e cria a batalha.

### Modos de batalha
- **`ModoBatalha` segue o padrão Template Method.** `executarTurno()` e `executar()` ficam na base e fazem o que é comum a todos os modos: validar, contar turnos, respeitar o limite de turnos e guardar o registro. Cada modo implementa só as próprias regras (`validar`, `jogarTurno`, `definirVencedores`).
- **`executarTurno()` roda um turno por vez.** A interface chama esse método a cada clique para mostrar a batalha acontecendo; `executar()` roda até o fim.
- **O limite de turnos evita o loop infinito** que existe hoje no `duelar`, já que o Necromante, o Paladino e as curas podem fazer uma batalha não terminar.
- **Divisão dos modos:** Duelo e Sobrevivência ficam com Renato. Equipes fica com Samuel, mas é só uma sugestão: ele pode trocar por outro modo, como Contra o chefe.

### Separação entre regras e interface
- **As classes de jogo não acessam o DOM.** Toda ação devolve um `ResultadoAcao`, com uma mensagem pronta e os valores. A interface só lê esses resultados para desenhar a arena e o registro da batalha.

## Pontos em aberto
- O nome e o tema do jogo podem mudar os nomes dos personagens, mas não a estrutura.
- Os valores de dano, energia e custo das habilidades serão definidos na implementação.
