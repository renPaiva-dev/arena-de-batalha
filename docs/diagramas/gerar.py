"""Gera os diagramas de classes UML em SVG, sem dependências externas.

Uso, na raiz do projeto: python3 docs/diagramas/gerar.py
"""
import sys
from xml.sax.saxutils import escape

OUT = sys.argv[1] if len(sys.argv) > 1 else "docs/diagramas"

FS = 12.5            # fonte dos membros (monoespaçada)
CW = FS * 0.6        # largura de um caractere monoespaçado
LH = 17              # altura de linha
PAD = 10
TFS = 14             # fonte do nome da classe
TCW = 8.4            # largura média de um caractere do nome (negrito)
MONO = "DejaVu Sans Mono, Consolas, Menlo, monospace"
SANS = "DejaVu Sans, Segoe UI, Helvetica, Arial, sans-serif"
FILL, HEAD, BORDER, LINE = "#f3f8f1", "#d7e8d2", "#3d6b4c", "#333"


class Box:
    def __init__(self, nome, stereo=None, attrs=(), metodos=(), abstrata=False,
                 tracejada=False, nota=None, minw=0):
        self.nome, self.stereo, self.attrs, self.metodos = nome, stereo, list(attrs), list(metodos)
        self.abstrata, self.tracejada, self.nota = abstrata, tracejada, nota
        linhas = self.attrs + [m.rstrip("*") for m in self.metodos]
        w = max([len(self.nome) * TCW] + [len(l) * CW for l in linhas] +
                [len(nota) * CW if nota else 0])
        self.w = max(minw, w + 2 * PAD, 130)
        self.hh = (15 if stereo else 0) + 28
        self.h = self.hh
        if self.attrs:
            self.h += len(self.attrs) * LH + 10
        if self.metodos:
            self.h += len(self.metodos) * LH + 10
        if nota:
            self.h += LH + 10
        self.x = self.y = 0

    def at(self, x, y):
        self.x, self.y = x, y
        return self

    @property
    def cx(self): return self.x + self.w / 2
    @property
    def cy(self): return self.y + self.h / 2
    @property
    def r(self): return self.x + self.w
    @property
    def b(self): return self.y + self.h

    def svg(self):
        o = []
        dash = ' stroke-dasharray="5 4"' if self.tracejada else ""
        o.append(f'<rect x="{self.x}" y="{self.y}" width="{self.w}" height="{self.h}" rx="4" '
                 f'fill="{FILL}" stroke="{BORDER}" stroke-width="1.4"{dash}/>')
        o.append(f'<path d="M{self.x+0.7},{self.y+self.hh} V{self.y+4} q0,-3.3 3.3,-3.3 '
                 f'H{self.r-4} q3.3,0 3.3,3.3 V{self.y+self.hh} Z" fill="{HEAD}"/>')
        ty = self.y + 20
        if self.stereo:
            o.append(f'<text x="{self.cx}" y="{self.y+15}" text-anchor="middle" font-family="{SANS}" '
                     f'font-size="11" fill="#333">«{self.stereo}»</text>')
            ty += 15
        it = ' font-style="italic"' if self.abstrata else ""
        o.append(f'<text x="{self.cx}" y="{ty}" text-anchor="middle" font-family="{SANS}" '
                 f'font-size="{TFS}" font-weight="bold" fill="#111"{it}>{escape(self.nome)}</text>')
        y = self.y + self.hh
        for grupo in (self.attrs, self.metodos):
            if not grupo:
                continue
            o.append(f'<line x1="{self.x}" y1="{y}" x2="{self.r}" y2="{y}" stroke="{BORDER}" stroke-width="1"/>')
            y += 5
            for l in grupo:
                y += LH
                ital = ' font-style="italic"' if l.endswith("*") else ""
                o.append(f'<text x="{self.x+PAD}" y="{y-4}" font-family="{MONO}" font-size="{FS}" '
                         f'fill="#111"{ital}>{escape(l.rstrip("*"))}</text>')
            y += 5
        if self.nota:
            o.append(f'<line x1="{self.x}" y1="{y}" x2="{self.r}" y2="{y}" stroke="{BORDER}" stroke-width="1"/>')
            y += 5 + LH
            o.append(f'<text x="{self.cx}" y="{y-4}" text-anchor="middle" font-family="{SANS}" '
                     f'font-size="12" font-style="italic" fill="#444">{escape(self.nota)}</text>')
        return "\n".join(o)


DEFS = f'''<defs>
<marker id="heranca" viewBox="0 0 18 18" refX="17" refY="9" markerWidth="18" markerHeight="18" markerUnits="userSpaceOnUse" orient="auto">
  <path d="M1,1 L17,9 L1,17 Z" fill="#fff" stroke="{LINE}" stroke-width="1.4"/></marker>
<marker id="agregacao" viewBox="0 0 22 14" refX="21" refY="7" markerWidth="22" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto">
  <path d="M1,7 L11,1 L21,7 L11,13 Z" fill="#fff" stroke="{LINE}" stroke-width="1.4"/></marker>
<marker id="composicao" viewBox="0 0 22 14" refX="21" refY="7" markerWidth="22" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto">
  <path d="M1,7 L11,1 L21,7 L11,13 Z" fill="{LINE}" stroke="{LINE}" stroke-width="1.4"/></marker>
<marker id="dependencia" viewBox="0 0 14 14" refX="13" refY="7" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto">
  <path d="M1,1 L13,7 L1,13" fill="none" stroke="{LINE}" stroke-width="1.5"/></marker>
</defs>'''


def linha(pts, marca=None, tracejada=False):
    d = "M" + " L".join(f"{x},{y}" for x, y in pts)
    m = f' marker-end="url(#{marca})"' if marca else ""
    t = ' stroke-dasharray="6 4"' if tracejada else ""
    return f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="1.4"{t}{m}/>'


def rotulo(x, y, txt, anchor="middle", tam=12.5, italico=False, negrito=False):
    st = ' font-style="italic"' if italico else ""
    nb = ' font-weight="bold"' if negrito else ""
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{SANS}" font-size="{tam}"{st}{nb} '
            f'fill="#111" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">{escape(txt)}</text>')


def salvar(nome, w, h, partes):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n'
           f'{DEFS}\n<rect width="{w}" height="{h}" rx="8" fill="#ffffff"/>\n' + "\n".join(partes) + "\n</svg>\n")
    open(f"{OUT}/{nome}", "w", encoding="utf-8").write(svg)


def arvore(pai, filhos, bus_y, desvio_x=None):
    """Herança no estilo árvore: um triângulo no pai e um barramento até os filhos."""
    o = [linha([(pai.cx, bus_y), (pai.cx, pai.b)], "heranca")]
    xs = [f.cx for f in filhos] + [pai.cx]
    o.append(linha([(min(xs), bus_y), (max(xs), bus_y)]))
    for f in filhos:
        o.append(linha([(f.cx, f.y), (f.cx, bus_y)]))
    return o


# ---------------------------------------------------------------- 1. visão geral
def visao_geral():
    jogo = Box("Jogo", minw=170).at(40, 60)
    jogador = Box("Jogador", "abstract", abstrata=True, minw=170).at(390, 52)
    racao = Box("ResultadoAcao", "interface", minw=170).at(740, 52)
    erro = Box("JogoError", "abstract", abstrata=True, minw=170).at(40, 282)
    modo = Box("ModoBatalha", "abstract", abstrata=True, minw=170).at(390, 282)
    rbat = Box("ResultadoBatalha", "interface", minw=170).at(740, 282)
    jogo.y = jogador.cy - jogo.h / 2
    o = [b.svg() for b in (jogo, jogador, racao, erro, modo, rbat)]
    y = jogador.cy
    # Jogo <>-- Jogador
    o += [linha([(jogador.x, y), (jogo.r, y)], "agregacao"),
          rotulo((jogo.r + jogador.x) / 2, y - 8, "cadastra", italico=True),
          rotulo(jogo.r + 28, y + 18, "0..*"), rotulo(jogador.x - 10, y + 18, "0..*", "end")]
    # ModoBatalha <>-- Jogador
    o += [linha([(jogador.cx, jogador.b), (modo.cx, modo.y)], "agregacao"),
          rotulo(jogador.cx + 10, (jogador.b + modo.y) / 2 + 4, "participantes", "start", italico=True),
          rotulo(jogador.cx - 8, jogador.b + 18, "2..*", "end"), rotulo(modo.cx - 8, modo.y - 26, "0..*", "end")]
    # dependências
    o += [linha([(jogador.r, y), (racao.x, y)], "dependencia", True),
          rotulo((jogador.r + racao.x) / 2, y - 8, "gera", italico=True)]
    y2 = modo.cy
    o += [linha([(modo.r, y2), (rbat.x, y2)], "dependencia", True),
          rotulo((modo.r + rbat.x) / 2, y2 - 8, "retorna", italico=True)]
    # ResultadoBatalha <>-- ResultadoAcao
    o += [linha([(racao.cx, racao.b), (rbat.cx, rbat.y)], "agregacao"),
          rotulo(racao.cx + 10, (racao.b + rbat.y) / 2 + 4, "registro", "start", italico=True),
          rotulo(racao.cx - 8, racao.b + 18, "0..*", "end"), rotulo(rbat.cx - 8, rbat.y - 26, "0..*", "end")]
    # ModoBatalha <>-- ResultadoAcao (o _registro do modo)
    o += [linha([(racao.x + 15, racao.b), (modo.r - 15, modo.y)], "agregacao"),
          rotulo(662, (racao.b + modo.y) / 2 + 4, "registro", "start", italico=True),
          rotulo(740, racao.b + 25, "0..*", "start"), rotulo(574, modo.y - 12, "0..1", "start")]
    # ResultadoBatalha --- Jogador (vencedores), contornando o diagrama por cima
    xv, yv = rbat.r + 32, jogador.y - 28
    o += [linha([(jogador.x + 135, jogador.y), (jogador.x + 135, yv), (xv, yv), (xv, rbat.cy), (rbat.r, rbat.cy)]),
          rotulo((jogador.x + 135 + xv) / 2, yv - 6, "vencedores", italico=True),
          rotulo(jogador.x + 141, jogador.y - 8, "0..*", "start"),
          rotulo((rbat.r + xv) / 2, rbat.cy - 6, "0..*")]
    # lança
    o += [linha([(modo.x, y2), (erro.r, y2)], "dependencia", True),
          rotulo((modo.x + erro.r) / 2, y2 - 8, "lança", italico=True),
          linha([(jogo.cx, jogo.b), (erro.cx, erro.y)], "dependencia", True),
          rotulo(jogo.cx + 10, (jogo.b + erro.y) / 2 + 4, "lança", "start", italico=True),
          linha([(jogador.x + 20, jogador.b), (erro.r - 20, erro.y)], "dependencia", True),
          rotulo((jogador.x + erro.r) / 2 + 22, (jogador.b + erro.y) / 2 + 4, "lança", "start", italico=True)]
    # legenda
    ly = int(modo.b) + 70
    o.append(f'<line x1="30" y1="{ly-22}" x2="920" y2="{ly-22}" stroke="#ddd"/>')
    itens = [("heranca", False, "herança"), ("agregacao", False, "agregação (o todo fica no losango)"),
             ("composicao", False, "composição"), (None, False, "associação"),
             ("dependencia", True, "dependência (usa / lança)")]
    x = 40
    for marca, tr, txt in itens:
        largura_item = 60 + len(txt) * 6.6
        if x + largura_item > 930:
            x, ly = 40, ly + 26
        o.append(linha([(x, ly), (x + 50, ly)], marca, tr))
        o.append(rotulo(x + 60, ly + 4, txt, "start", 12))
        x += largura_item + 30
    o.append(rotulo(40, ly + 30, "0..* = zero ou mais · 0..1 = zero ou um · 2..* = dois ou mais · 1 = exatamente um",
                    "start", 12))
    vis = [("+", "público (qualquer classe usa)"), ("#", "protegido (a classe e as subclasses)"),
           ("-", "privado (só a própria classe)")]
    x = 40
    for simb, txt in vis:
        o.append(f'<text x="{x}" y="{ly+56}" font-family="{MONO}" font-size="14" font-weight="bold" '
                 f'fill="#111">{simb}</text>')
        o.append(rotulo(x + 16, ly + 56, txt, "start", 12))
        x += 16 + len(txt) * 6.6 + 34
    o.append(f'<text x="{x}" y="{ly+56}" font-family="{SANS}" font-size="12" font-style="italic" '
             f'fill="#111">itálico</text>')
    o.append(rotulo(x + 44, ly + 56, "= abstrato", "start", 12))
    o.append(rotulo(40, ly + 82, "Construtores, get/set comuns, parâmetros e tipos de retorno foram omitidos; "
                    "/ = atributo derivado (calculado por um get).", "start", 12))
    salvar("visao-geral.svg", 960, ly + 100, o)


# ---------------------------------------------------------------- 2. personagens
def personagens():
    jogador = Box("Jogador", "abstract", abstrata=True, attrs=[
        "- _id: number", "- _nome: string", "- _vida: number", "- _vidaMaxima: number",
        "- _forcaAtaque: number", "- _energia: number", "- _energiaInicial: number"], metodos=[
        "+ atacar()", "+ usarHabilidade()", "+ podeUsarHabilidade()", "+ receberDano()",
        "+ recuperarVida()", "+ recuperarEnergia()", "+ estaVivo()", "+ restaurar()",
        "+ nomeClasse()*", "+ custoHabilidade()*", "+ descreverHabilidade()*", "# executarHabilidade()*",
        "+ nomeEnergia()", "+ atributosExtras()", "+ medidoresExtras()", "+ /servos: Servo[]",
        "# habilidadeTeriaEfeito()", "# calcularDano()", "# ajustarDanoRecebido()", "# gastarEnergia()",
        "# verificarSePodeAgir()", "# criarResultado()"])
    W = 240
    hab = ["+ nomeClasse()", "+ custoHabilidade()", "+ descreverHabilidade()"]  # abstratos em Jogador
    guer = Box("Guerreiro", attrs=["- _bonusAtaque: number", "- _bonusInicial: number"],
               metodos=hab + ["+ atributosExtras()", "+ restaurar()", "# calcularDano()", "# executarHabilidade()"], minw=W)
    mago = Box("Mago", metodos=hab + ["+ nomeEnergia()", "+ atacar()", "# executarHabilidade()"], minw=W)
    arq = Box("Arqueiro", attrs=["- _chanceCritico: number", "- _sortear: () => number",
                                 "- _ultimoFoiCritico: boolean"],
              metodos=hab + ["+ atributosExtras()", "+ atacar()", "+ restaurar()", "# calcularDano()",
                             "# executarHabilidade()",
                             "- danoComCritico()"], minw=W)
    pal = Box("Paladino", attrs=["- _reducaoDano: number", "- _fe: number", "+ /reducaoAtual: number"],
              metodos=hab + ["+ atributosExtras()", "+ medidoresExtras()", "+ restaurar()", "# ajustarDanoRecebido()",
                             "# executarHabilidade()", "- ganharFe()"], minw=W)
    cro = Box("Cronomante", attrs=["- _historicoVida: number[]"],
              metodos=hab + ["+ atributosExtras()", "+ receberDano()", "+ restaurar()", "# habilidadeTeriaEfeito()",
                             "# executarHabilidade()"], minw=W)
    nec = Box("Necromante", attrs=["- _servos: Servo[]", "- _proximoServo: number", "+ /servos: Servo[]"],
              metodos=hab + ["+ nomeEnergia()", "+ atributosExtras()", "+ restaurar()", "# habilidadeTeriaEfeito()", "# calcularDano()", "# ajustarDanoRecebido()",
                       "# executarHabilidade()", "- servosVivos()", "- invocarServo()",
                       "- drenarServo()"], minw=W)
    servo = Box("Servo", "interface", attrs=["+ nome: string", "+ vida: number", "+ vidaMaxima: number"],
                minw=W)
    G, L = 50, 60
    total = 3 * W + 2 * G
    largura = total + 2 * L
    jogador.at(L + total / 2 - jogador.w / 2, 30)
    y1 = jogador.b + 70
    for i, b in enumerate((guer, mago, arq)):
        b.at(L + i * (W + G), y1)
    y2 = max(b.b for b in (guer, mago, arq)) + 70
    for i, b in enumerate((pal, cro, nec)):
        b.at(L + i * (W + G), y2)
    servo.at(nec.x, nec.b + 80)
    o = [b.svg() for b in (jogador, guer, mago, arq, pal, cro, nec, servo)]
    bus1, bus2, trilho = y1 - 32, y2 - 32, L - 30
    o.append(linha([(jogador.cx, bus1), (jogador.cx, jogador.b)], "heranca"))
    o.append(linha([(trilho, bus1), (arq.cx, bus1)]))
    o.append(linha([(trilho, bus1), (trilho, bus2), (nec.cx, bus2)]))
    for b in (guer, mago, arq, pal, cro, nec):
        o.append(linha([(b.cx, b.y), (b.cx, bus1 if b.y == y1 else bus2)]))
    o += [linha([(servo.cx, servo.y), (nec.cx, nec.b)], "composicao"),
          rotulo(nec.cx + 10, nec.b + 20, "1", "start"),
          rotulo(servo.cx + 10, servo.y - 8, "0..*", "start"),
          rotulo(nec.cx - 10, (nec.b + servo.y) / 2 + 4, "servos", "end", italico=True)]
    # nota
    nx, ny = L, servo.y
    nota = ["Todos herdam de Jogador e implementam custoHabilidade,",
            "descreverHabilidade e executarHabilidade. Os ganchos",
            "calcularDano (dano causado) e ajustarDanoRecebido (dano",
            "sofrido) mudam o dano sem repetir a lógica de vida.",
            "habilidadeTeriaEfeito vale para a IA e para usarHabilidade.",
            "nomeClasse, nomeEnergia, atributosExtras, medidoresExtras",
            "e servos dizem à interface o que exibir, sem instanceof.", "Itálico = abstrato."]
    hn = len(nota) * 18 + 16
    o.append(f'<path d="M{nx},{ny} H{nx+2*W+G-16} L{nx+2*W+G},{ny+16} V{ny+hn} H{nx} Z" '
             f'fill="#fffbe6" stroke="#b59a3a" stroke-width="1.2"/>')
    for i, t in enumerate(nota):
        o.append(f'<text x="{nx+12}" y="{ny+24+i*18}" font-family="{SANS}" font-size="13" fill="#333">{escape(t)}</text>')
    salvar("personagens.svg", largura, max(servo.b, ny + hn) + 30, o)


# ---------------------------------------------------------------- 3. jogo e modos
def modos():
    jogo = Box("Jogo", attrs=["- _jogadores: Jogador[]"], metodos=[
        "+ incluir()", "+ consultar()", "+ excluir()", "+ listarJogadores()",
        "+ listarJogadoresVivos()", "+ contarJogadoresVivos()", "+ consultarMaisForte()",
        "+ recuperarEnergia()"])
    jogador = Box("Jogador", "abstract", abstrata=True, tracejada=True, nota="(detalhe no diagrama 2)")
    modo = Box("ModoBatalha", "abstract", abstrata=True, attrs=[
        "- _nome: string", "- _turno: number", "- _limiteTurnos: number",
        "- _registro: ResultadoAcao[]"], metodos=[
        "+ verificar()", "+ executarTurno()", "+ executar()", "+ terminou()", "+ resultado()",
        "+ descreverEstado()", "+ papelDe()", "# tituloResultado()", "# validar()*", "# jogarTurno()*", "# definirVencedores()*", "# agir()",
        "# escolherAlvo()", "# vivos()"])
    rbat = Box("ResultadoBatalha", "interface", attrs=[
        "+ modo: string", "+ vencedores: Jogador[]", "+ titulo: string", "+ turnos: number", "+ registro: ResultadoAcao[]"])
    racao = Box("ResultadoAcao", "interface", attrs=[
        "+ idAtor: number", "+ ator: string", "+ alvo: string", "+ tipo: string", "+ valor: number", "+ mensagem: string"])
    W = 225
    regras = ["# validar()", "# jogarTurno()", "# definirVencedores()"]  # abstratos em ModoBatalha
    duelo = Box("Duelo", attrs=["- _jogador1: Jogador", "- _jogador2: Jogador"], metodos=regras, minw=W)
    sobre = Box("Sobrevivencia", attrs=["- _heroi: Jogador", "- _ondas: Jogador[]", "- _ondaAtual: number",
                                        "+ /totalOndas: number"],
                metodos=regras + ["+ descreverEstado()", "# tituloResultado()", "- descansar()"], minw=W)
    coroa = Box("Coroa", attrs=["- _participantes: Jogador[]", "- _portador: Jogador | null"],
                metodos=regras + ["+ descreverEstado()", "+ papelDe()", "# escolherAlvo()",
                                  "- adversariosDe()", "- passarCoroa()"], minw=W)
    equip = Box("Equipes", attrs=["- _equipeA: Jogador[]", "- _equipeB: Jogador[]"],
                metodos=regras + ["+ descreverEstado()", "+ papelDe()", "# tituloResultado()", "# escolherAlvo()",
                                  "- jogarEquipe()", "- aplicarApoio()", "- somarVida()"],
                minw=W)
    L, G = 30, 30
    total = 4 * W + 3 * G
    largura = total + 2 * L
    jogo.w = jogador.w = max(jogo.w, jogador.w)
    rbat.w = racao.w = max(rbat.w, racao.w)
    modo.at(L + total / 2 - modo.w / 2, 30)
    jogo.at(L, 30)
    jogador.at(L, jogo.b + 66)
    rbat.at(largura - L - rbat.w, 30)
    racao.at(rbat.x, modo.b - racao.h)
    yf = max(modo.b, jogador.b) + 80
    for i, b in enumerate((duelo, sobre, coroa, equip)):
        b.at(L + i * (W + G), yf)
    o = [b.svg() for b in (jogo, jogador, modo, rbat, racao, duelo, sobre, coroa, equip)]
    o += arvore(modo, (duelo, sobre, coroa, equip), yf - 34)
    # Jogo <>-- Jogador
    o += [linha([(jogador.cx, jogador.y), (jogo.cx, jogo.b)], "agregacao"),
          rotulo(jogo.cx + 10, jogo.b + 20, "0..*", "start"),
          rotulo(jogador.cx + 10, jogador.y - 8, "0..*", "start"),
          rotulo(jogo.cx - 10, (jogo.b + jogador.y) / 2 + 4, "cadastra", "end", italico=True)]
    # ModoBatalha <>-- Jogador
    y = jogador.cy
    o += [linha([(jogador.r, y), (modo.x, y)], "agregacao"),
          rotulo(jogador.r + 8, y + 18, "2..*", "start"), rotulo(modo.x - 26, y + 18, "0..*", "end"),
          rotulo((jogador.r + modo.x) / 2, y - 8, "participantes", italico=True)]
    # ModoBatalha ..> ResultadoBatalha
    y = rbat.cy
    o += [linha([(modo.r, y), (rbat.x, y)], "dependencia", True),
          rotulo((modo.r + rbat.x) / 2, y - 8, "retorna", italico=True)]
    # ModoBatalha <>-- ResultadoAcao (o _registro do modo)
    y = racao.cy
    o += [linha([(racao.x, y), (modo.r, y)], "agregacao"),
          rotulo((modo.r + racao.x) / 2, y - 8, "registro", italico=True),
          rotulo(modo.r + 26, y + 18, "0..1", "start"), rotulo(racao.x - 8, y + 18, "0..*", "end")]
    # ResultadoBatalha <>-- ResultadoAcao
    o += [linha([(racao.cx, racao.y), (rbat.cx, rbat.b)], "agregacao"),
          rotulo(rbat.cx + 10, rbat.b + 20, "0..*", "start"),
          rotulo(racao.cx + 10, racao.y - 8, "0..*", "start"),
          rotulo(rbat.cx - 10, (rbat.b + racao.y) / 2 + 4, "registro", "end", italico=True)]
    salvar("modos-de-batalha.svg", largura, max(b.b for b in (duelo, sobre, coroa, equip)) + 30, o)


# ---------------------------------------------------------------- 4. exceções
def excecoes():
    err = Box("Error", nota="(nativa do JavaScript)", minw=200)
    base = Box("JogoError", "abstract", abstrata=True, minw=200)
    filhas = [Box("JogadorDuplicadoError", nota="lançada pelo Jogo", minw=270),
              Box("JogadorNaoEncontradoError", nota="lançada pelo Jogo", minw=270),
              Box("JogadorDerrotadoError", nota="lançada pelo Jogador e pelo Jogo", minw=270),
              Box("EnergiaInsuficienteError", nota="lançada pelo Jogador", minw=270),
              Box("BatalhaInvalidaError", nota="lançada pelos modos de batalha", minw=270),
              Box("AtributoInvalidoError", nota="lançada ao criar um personagem", minw=270),
              Box("AlvoInvalidoError", nota="lançada pelo Jogador", minw=270),
              Box("HabilidadeSemEfeitoError", nota="lançada pelo Jogador", minw=270)]
    G = 16
    altura = sum(f.h for f in filhas) + G * (len(filhas) - 1)
    y = 30
    for f in filhas:
        f.at(470, y)
        y += f.h + G
    base.at(40, 30 + altura / 2 - base.h / 2)
    err.at(40, base.y - err.h - 70)
    if err.y < 20:
        d = 20 - err.y
        err.y += d
        base.y += d
        for f in filhas:
            f.y += d
    o = [b.svg() for b in [err, base] + filhas]
    o.append(linha([(base.cx, base.y), (err.cx, err.b)], "heranca"))
    bx = 390
    o.append(linha([(bx, base.cy), (base.r, base.cy)], "heranca"))
    o.append(linha([(bx, filhas[0].cy), (bx, filhas[-1].cy)]))
    for f in filhas:
        o.append(linha([(f.x, f.cy), (bx, f.cy)]))
    salvar("excecoes.svg", 780, max(f.b for f in filhas) + 30, o)


visao_geral()
personagens()
modos()
excecoes()
