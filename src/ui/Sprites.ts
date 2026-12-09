import { ClasseId } from "./FabricaPersonagens.js";

interface Sprite {
    paleta: Record<string, string>;
    pixels: string[];
}

const CORES: Record<string, string> = {
    K: "#1a1410",
    S: "#e0b48a",
    M: "#a9b3bd",
    R: "#a8322d",
    B: "#6b4226",
    G: "#d4a843",
    W: "#ece6d6",
    Y: "#f5e38a",
    C: "#5fd3e6"
};

const SPRITES: Record<ClasseId, Sprite> = {
    guerreiro: {
        paleta: {},
        pixels: [
            "......RRR.......",
            ".....KMMMMK..W..",
            ".....KMMMMK..W..",
            ".....KMKKMK..W..",
            ".....KMSSMK..W..",
            "......KMMK...W..",
            ".KKK.KMMMMK..W..",
            "KRRRKMMMMMMKGGG.",
            "KRGRKMMMMMMKSB..",
            "KRRRKMMRRMMK.B..",
            ".KRK.KMMMMK.....",
            "..K..KBBBBK.....",
            ".....KMKKMK.....",
            ".....KMK.KMK....",
            "....KKK..KKK....",
            "................"
        ]
    },
    mago: {
        paleta: { P: "#6a3d9a", Q: "#9b6fd1" },
        pixels: [
            "......KK........",
            ".....KPPK....C..",
            ".....KPQPK..CYC.",
            "....KPPPPPK..C..",
            "...KKGGGGGKK.B..",
            ".....KSKSK...B..",
            ".....KWWWK...B..",
            "....KPWWWPK..B..",
            "...KPPPWPPPKSB..",
            "...KSPPPPPPK.B..",
            "....KPPGPPK..B..",
            "....KPQPPPK..B..",
            "...KPPPQPPPK.B..",
            "...KPPPPPQPK.B..",
            "....KKK.KKK..B..",
            "................"
        ]
    },
    arqueiro: {
        paleta: { L: "#3f7a3a", l: "#79b86a" },
        pixels: [
            "................",
            "......KKKK...B..",
            ".....KLLLLK..WB.",
            "....KLLlLLLK.W.B",
            "....KLSSSSLK.W.B",
            "....KLSKSKLK.W.B",
            ".....KSSSSK..W.B",
            ".....KLLLLK.SW.B",
            "....KLLBLLLK.W.B",
            "....SLlLLlLS.W.B",
            "....KLLLLLLK.W.B",
            ".....KBBBBK..W.B",
            ".....KLKKLK..WB.",
            ".....KLK.KLK.B..",
            "....KKK..KKK....",
            "................"
        ]
    },
    paladino: {
        paleta: {},
        pixels: [
            "................",
            ".....KGGGGK.....",
            ".....KWWWWK.KKK.",
            ".....KWKKWK.KMK.",
            ".....KWSSWK.KMK.",
            "......KWWK...B..",
            ".KKKKKKWWWK..B..",
            "KWWGWWKWWWWK.B..",
            "KWGGGWKWWWWKSB..",
            "KWWGWWKGGGGK.B..",
            "KWWGWWKWWWWK.B..",
            ".KWWWK.KBBK.....",
            "..KKK.KWKKWK....",
            ".....KWK..KWK...",
            "....KKK....KKK..",
            "................"
        ]
    },
    cronomante: {
        paleta: { N: "#2f4a7a", n: "#4f74b0" },
        pixels: [
            "................",
            "......KKKK......",
            ".....KNNNNK.....",
            "....KNNnNNNK.KK.",
            "....KNSSSSNKKYYK",
            "....KNSCSCNKKYKK",
            ".....KSSSSK.KYYK",
            "....KNNGNNNK.KK.",
            "...KNNNGNNNNKS..",
            "...KSNNGNNnNK...",
            "....KNNGNNNK....",
            "....KNnNNNNK....",
            "...KNNNNNnNNK...",
            "...KNGNGNGNNK...",
            "....KKKKKKKK....",
            "................"
        ]
    },
    necromante: {
        paleta: { D: "#2a2f2a", d: "#3d473d", E: "#7dffb0" },
        pixels: [
            "............KKK.",
            "......KKKK.KWWWK",
            ".....KDDDDKKWKWK",
            "....KDDdDDDKKWK.",
            "....KDKKKKDK.B..",
            "....KDKEKEDK.B..",
            ".....KKKKKK..B..",
            "....KDDDDDDK.B..",
            "...KDDDEDDDDSB..",
            "...KSDDdDDDDKB..",
            "....KDDEDDDK.B..",
            "....KDDdDDDK.B..",
            "...KDDDDDDdDKB..",
            "...KDdDDDDDDKB..",
            "....KKKKKKKK.B..",
            "................"
        ]
    }
};

export function criarSprite(classe: ClasseId | null): SVGSVGElement {
    let svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("shape-rendering", "crispEdges");
    svg.setAttribute("class", "sprite");
    svg.setAttribute("aria-hidden", "true");
    if (classe == null) {
        return svg;
    }
    let sprite = SPRITES[classe];
    for (let y = 0; y < sprite.pixels.length; y++) {
        let linha = sprite.pixels[y];
        let x = 0;
        while (x < linha.length) {
            let letra = linha[x];
            let inicio = x;
            while (x < linha.length && linha[x] == letra) {
                x++;
            }
            let cor = sprite.paleta[letra] || CORES[letra];
            if (letra == "." || cor == undefined) {
                continue;
            }
            let pixel = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            pixel.setAttribute("x", String(inicio));
            pixel.setAttribute("y", String(y));
            pixel.setAttribute("width", String(x - inicio));
            pixel.setAttribute("height", "1");
            pixel.setAttribute("fill", cor);
            svg.append(pixel);
        }
    }
    return svg;
}
