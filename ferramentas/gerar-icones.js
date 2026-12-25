/**
 * Gera favicon-48.png e apple-touch-icon.png (180 px) a partir dos mesmos
 * retângulos do favicon.svg, sem programas extras: só o Node.
 * Uso (na pasta do projeto): node ferramentas/gerar-icones.js
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// [x, y, largura, altura, raio, preenchimento, borda, espessura da borda] em unidades de 48.
const FORMAS = [
    [0, 0, 48, 48, 11, '#4DFFBC', null, 0],
    [9.5, 4, 29, 40, 5, '#ffffff', '#000000', 3],
    [14, 9, 20, 9, 2, '#4DFFBC', '#000000', 2],
    [14, 22, 5.5, 5, 1.2, '#D9D9D9', '#000000', 1.4],
    [21.25, 22, 5.5, 5, 1.2, '#D9D9D9', '#000000', 1.4],
    [28.5, 22, 5.5, 5, 1.2, '#898989', '#000000', 1.4],
    [14, 30, 5.5, 5, 1.2, '#D9D9D9', '#000000', 1.4],
    [21.25, 30, 5.5, 5, 1.2, '#D9D9D9', '#000000', 1.4],
    [28.5, 30, 5.5, 5, 1.2, '#FF4D4D', '#000000', 1.4],
];

const cor = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** O ponto (px, py) está dentro do retângulo arredondado? */
function dentro(px, py, x, y, w, h, r) {
    if (px < x || py < y || px > x + w || py > y + h) return false;
    const cx = Math.min(Math.max(px, x + r), x + w - r);
    const cy = Math.min(Math.max(py, y + r), y + h - r);
    return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
}

/** Cor de um ponto: a última forma que o cobre (borda por fora do preenchimento, como no SVG). */
function corNoPonto(px, py) {
    let resultado = null;
    for (const [x, y, w, h, r, fundo, borda, e] of FORMAS) {
        if (borda && dentro(px, py, x - e / 2, y - e / 2, w + e, h + e, r + e / 2)) {
            resultado = dentro(px, py, x + e / 2, y + e / 2, w - e, h - e, Math.max(r - e / 2, 0)) ? fundo : borda;
        } else if (!borda && dentro(px, py, x, y, w, h, r)) {
            resultado = fundo;
        }
    }
    return resultado;
}

function desenhar(tamanho) {
    const amostras = 4; // 4 × 4 pontos por pixel para bordas suaves
    const pixels = Buffer.alloc(tamanho * tamanho * 4);
    for (let j = 0; j < tamanho; j++) {
        for (let i = 0; i < tamanho; i++) {
            let r = 0, g = 0, b = 0, a = 0;
            for (let sj = 0; sj < amostras; sj++) {
                for (let si = 0; si < amostras; si++) {
                    const px = ((i + (si + 0.5) / amostras) / tamanho) * 48;
                    const py = ((j + (sj + 0.5) / amostras) / tamanho) * 48;
                    const c = corNoPonto(px, py);
                    if (!c) continue;
                    const [cr, cg, cb] = cor(c);
                    r += cr; g += cg; b += cb; a += 1;
                }
            }
            const k = (j * tamanho + i) * 4;
            pixels[k] = a ? Math.round(r / a) : 0;
            pixels[k + 1] = a ? Math.round(g / a) : 0;
            pixels[k + 2] = a ? Math.round(b / a) : 0;
            pixels[k + 3] = Math.round((a / amostras ** 2) * 255);
        }
    }
    return png(tamanho, pixels);
}

/** Monta um arquivo PNG (RGBA, 8 bits) a partir dos pixels. */
function png(tamanho, pixels) {
    const tabela = Array.from({ length: 256 }, (_, n) => {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        return c >>> 0;
    });
    const crc = (buf) => {
        let c = 0xffffffff;
        for (const byte of buf) c = tabela[(c ^ byte) & 0xff] ^ (c >>> 8);
        return (c ^ 0xffffffff) >>> 0;
    };
    const bloco = (tipo, dados) => {
        const tamanhoBloco = Buffer.alloc(4);
        tamanhoBloco.writeUInt32BE(dados.length);
        const corpo = Buffer.concat([Buffer.from(tipo), dados]);
        const verificacao = Buffer.alloc(4);
        verificacao.writeUInt32BE(crc(corpo));
        return Buffer.concat([tamanhoBloco, corpo, verificacao]);
    };
    const cabecalho = Buffer.alloc(13);
    cabecalho.writeUInt32BE(tamanho, 0);
    cabecalho.writeUInt32BE(tamanho, 4);
    cabecalho.set([8, 6, 0, 0, 0], 8);
    const linhas = Buffer.alloc(tamanho * (tamanho * 4 + 1));
    for (let j = 0; j < tamanho; j++) {
        pixels.copy(linhas, j * (tamanho * 4 + 1) + 1, j * tamanho * 4, (j + 1) * tamanho * 4);
    }
    return Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        bloco('IHDR', cabecalho),
        bloco('IDAT', zlib.deflateSync(linhas)),
        bloco('IEND', Buffer.alloc(0)),
    ]);
}

const raiz = path.join(__dirname, '..');
fs.writeFileSync(path.join(raiz, 'favicon-48.png'), desenhar(48));
fs.writeFileSync(path.join(raiz, 'apple-touch-icon.png'), desenhar(180));
fs.writeFileSync(path.join(raiz, 'favicon.ico'), ico([16, 32, 48]));
console.log('Ícones gerados: favicon-48.png, apple-touch-icon.png e favicon.ico');

/**
 * favicon.ico com várias medidas (cada uma é um PNG dentro do .ico).
 * Muitos programas e serviços procuram o ícone em /favicon.ico, sem ler o HTML.
 */
function ico(tamanhos) {
    const imagens = tamanhos.map((tamanho) => desenhar(tamanho));
    const cabecalho = Buffer.alloc(6);
    cabecalho.writeUInt16LE(0, 0);
    cabecalho.writeUInt16LE(1, 2); // 1 = ícone
    cabecalho.writeUInt16LE(imagens.length, 4);
    let posicao = 6 + 16 * imagens.length;
    const entradas = imagens.map((imagem, i) => {
        const entrada = Buffer.alloc(16);
        entrada.writeUInt8(tamanhos[i] % 256, 0); // largura (0 = 256)
        entrada.writeUInt8(tamanhos[i] % 256, 1); // altura
        entrada.writeUInt16LE(1, 4); // planos
        entrada.writeUInt16LE(32, 6); // bits por pixel
        entrada.writeUInt32LE(imagem.length, 8);
        entrada.writeUInt32LE(posicao, 12);
        posicao += imagem.length;
        return entrada;
    });
    return Buffer.concat([cabecalho, ...entradas, ...imagens]);
}
