# Diagrama de classes

Arquitetura da Arena de Batalha 2.0. O GitHub desenha o diagrama automaticamente; no VS Code, use a extensão *Markdown Preview Mermaid Support*.

Legenda: `-` privado · `#` protegido · `+` público · *itálico* = abstrato (cada subclasse implementa o seu). Os `get`/`set` comuns foram omitidos.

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
        + atacar()
        + usarHabilidade()
        + podeUsarHabilidade()
        + receberDano()
        + recuperarVida()
        + recuperarEnergia()
        + estaVivo()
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
        # calcularDano()
        # executarHabilidade()
        - danoComCritico()
    }
    class Paladino {
        - _reducaoDano: number
        - _fe: number
        + reducaoAtual()
        # ajustarDanoRecebido()
        # executarHabilidade()
        - ganharFe()
    }
    class Jogo {
        - _jogadores: Jogador[]
        + incluir(), consultar(), excluir()
        + listarJogadores(), listarJogadoresVivos()
        + contarJogadoresVivos(), consultarMaisForte()
        + recuperarEnergia()
    }
    class ModoBatalha {
        <<abstract>>
        - _nome: string
        - _turno: number
        - _limiteTurnos: number
        - _registro: ResultadoAcao[]
        - _validado: boolean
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
    class ResultadoAcao {
        <<interface>>
        + ator, alvo, tipo
        + valor, mensagem
    }
    class ResultadoBatalha {
        <<interface>>
        + modo, vencedores
        + turnos, registro
    }
    class JogoError {
        <<abstract>>
    }
    class ExcecoesDoJogo {
        JogadorDuplicadoError
        JogadorNaoEncontradoError
        JogadorDerrotadoError
        EnergiaInsuficienteError
        BatalhaInvalidaError
    }

    Jogador <|-- Guerreiro
    Jogador <|-- Mago
    Jogador <|-- Arqueiro
    Jogador <|-- Paladino
    Jogo "1" o-- "0..*" Jogador
    ModoBatalha <|-- Duelo
    ModoBatalha <|-- Sobrevivencia
    ModoBatalha "1" o-- "2..*" Jogador : participantes
    ModoBatalha ..> ResultadoBatalha : retorna
    Jogador ..> ResultadoAcao : gera
    JogoError <|-- ExcecoesDoJogo
```

> A caixa **ExcecoesDoJogo** agrupa as cinco subclasses de `JogoError` para o diagrama não ficar largo demais; no código cada uma é uma classe própria.

## Decisões principais

### Personagens
- **`Jogador` é abstrata.** Todo personagem tem um ataque básico (`atacar`, gratuito) e uma habilidade especial (`usarHabilidade`, que gasta energia).
- **`usarHabilidade` segue o padrão Template Method.** A base verifica se o personagem pode agir e se há alvos, desconta a energia (`custoHabilidade`) e só então chama `executarHabilidade`, que cada subclasse implementa. Nenhuma subclasse repete essas verificações.
- **A mana do Mago virou a `energia` da classe base.** Todos os personagens têm energia, e o `Jogo` deixou de precisar de `instanceof Mago`.
- **Dois ganchos protegidos para as subclasses sobrescreverem:**
  - `calcularDano`: quanto o personagem causa (Guerreiro soma o bônus, Arqueiro pode dar crítico).
  - `ajustarDanoRecebido`: quanto o personagem sofre (Paladino reduz).

  `atacar` e `receberDano` ficam na base e chamam esses ganchos. As subclasses mudam só o que é delas, sem repetir a lógica de vida.
- **A validação dos atributos comuns fica só no construtor de `Jogador`.** As subclasses chamam `super(...)` e validam apenas o atributo novo.
- **O Paladino tem um recurso próprio, a Fé.** Metade do dano bloqueado pelo escudo vira fé (até 100); a fé soma até +15% à redução de dano (teto de 60%) e é consumida pela Luz Sagrada, que cura 15% da vida máxima mais 25% da fé gasta.
- **O Arqueiro recebe a função de sorteio no construtor** (por padrão `Math.random`). Assim os testes conseguem forçar um crítico.

### Jogo
- **O `Jogo` só cadastra e consulta os personagens.** A lógica de batalha saiu dele e foi para os modos.

### Modos de batalha
- **`ModoBatalha` também segue o Template Method.** `executarTurno()` e `executar()` ficam na base e fazem o que é comum: validar, contar turnos, respeitar o limite de turnos e guardar o registro. Cada modo implementa só as próprias regras (`validar`, `jogarTurno`, `definirVencedores`).
- **As ações são automáticas:** `agir` usa a habilidade quando há energia e, se não houver, ataca o adversário vivo com menos vida (`escolherAlvo`).
- **`executarTurno()` roda um turno por vez.** A interface pode chamar esse método a cada clique para mostrar a batalha acontecendo; `executar()` roda até o fim.
- **O limite de turnos evita batalhas infinitas** (o antigo `duelar` podia entrar em loop).

### Separação entre regras e interface
- **As classes de jogo não acessam o DOM.** Toda ação devolve um `ResultadoAcao`, com uma mensagem pronta e os valores. A interface só lê esses resultados.

### Exceções
- **As exceções personalizadas são parte do Samuel.** Enquanto não existem, o código lança `Error` com mensagem clara, marcado com `TODO(Samuel)` nos pontos onde cada exceção deve entrar.

## Próximos passos
- **Necromante:** invoca servos que lutam por ele. Será o terceiro personagem novo.
- **Modo do Samuel** (por exemplo, Equipes), herdando de `ModoBatalha`.
