/**
 * Leitura caractere por caractere de uma conta numa linha só.
 *
 * 1. Separa a linha em caracteres: cada mancha de tinta é um pedaço; pedaços um
 *    em cima do outro ("=", "÷", ":") viram um caractere só.
 * 2. "Desenha" cada símbolo de conta em várias fontes e compara cada caractere
 *    da foto com esses desenhos (forma, tamanho e altura na linha).
 * 3. Devolve, para cada caractere, onde ele está na imagem e as opções mais
 *    parecidas, da mais provável para a menos provável.
 *
 * Funciona bem com conta impressa; letra à mão varia muito e acerta menos.
 */
class LeitorDeCaracteres {
    /** Símbolos que a comparação conhece. */
    static SIMBOLOS = '0123456789x+-=()[]/÷:.,%';

    /** Fontes usadas nos desenhos (se o aparelho não tiver uma, usa a parecida). */
    static FONTES = [
        'Arial', '"Times New Roman"', '"Comic Sans MS"', '"Courier New"', 'Verdana', 'Georgia',
        'sans-serif', 'serif', 'monospace', 'bold sans-serif', 'bold serif',
    ];

    /** Tamanho da grade usada para comparar formas. */
    static LADO = 20;

    /** Altura (em pontos) em que a linha é analisada. */
    static ALTURA = 90;

    /**
     * Lê a linha.
     * @param linha canvas com só a linha da conta.
     * @returns {{ figura, caracteres: Array<{caixa, opcoes, expoente, espacoAntes}> }}
     */
    static ler(linha) {
        const figura = LeitorDeArquivo.prepararCanvas(linha, true, LeitorDeCaracteres.ALTURA);
        const w = figura.width;
        const h = figura.height;
        const pixels = figura.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
        const tinta = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) tinta[i] = pixels[4 * i] < 128 ? 1 : 0;

        const glifos = LeitorDeCaracteres.separar(tinta, w, h);
        const linhaBase = LeitorDeCaracteres.medidasDaLinha(glifos);
        const modelos = LeitorDeCaracteres.modelos();

        const caracteres = glifos.map((g, i) => {
            const forma = LeitorDeCaracteres.forma(tinta, w, g);
            const medidas = LeitorDeCaracteres.medidas(g, linhaBase);
            const anterior = glifos[i - 1];
            return {
                caixa: { x: g.x0 / w, y: g.y0 / h, w: (g.x1 - g.x0 + 1) / w, h: (g.y1 - g.y0 + 1) / h },
                opcoes: LeitorDeCaracteres.comparar(forma, medidas, modelos),
                // Expoente: menor que um número e bem acima da linha (o 2 de x²).
                expoente: i > 0 && medidas.altura <= 0.75 && g.y1 <= linhaBase.baixo - 0.35 * linhaBase.altura,
                espacoAntes: !!anterior && g.x0 - anterior.x1 > 0.6 * linhaBase.altura,
            };
        });
        return { figura, caracteres };
    }

    /** Texto com a primeira opção de cada caractere (ou a escolhida). */
    static texto(caracteres) {
        let texto = '';
        let dentroDoExpoente = false;
        for (const c of caracteres) {
            const simbolo = c.escolhido ?? c.opcoes[0].c;
            if (!simbolo) continue;
            if (c.espacoAntes) texto += ' ';
            // Só número e x podem ser expoente (um "−" pequeno e alto continua sendo "−").
            const expoente = c.expoente && /[0-9x]/.test(simbolo);
            if (expoente && !dentroDoExpoente) texto += '^';
            dentroDoExpoente = expoente;
            texto += simbolo;
        }
        return texto;
    }

    /**
     * Junta a leitura caractere por caractere com a leitura da linha inteira (Tesseract).
     * Se as duas têm o mesmo número de caracteres, compara um a um: fica com o da linha
     * inteira quando o desenho também acha que ele é bem provável; senão, fica com o desenho.
     * Marca em cada caractere o símbolo escolhido ("escolhido").
     * @returns true se a transcrição por caracteres deve ser usada; false para ficar com a linha inteira.
     */
    static combinar(caracteres, textoDaLinha) {
        if (!caracteres.length) return false;
        const linha = LeitorDeCaracteres.simplificar(textoDaLinha);
        const media = caracteres.reduce((s, c) => s + c.opcoes[0].nota, 0) / caracteres.length;

        if (linha.length === caracteres.length) {
            caracteres.forEach((c, i) => {
                const daLinha = c.opcoes.find((o) => o.c === linha[i]);
                const primeira = c.opcoes[0];
                c.escolhido = daLinha && daLinha.nota >= primeira.nota - 0.12 ? daLinha.c : primeira.c;
            });
            return true;
        }

        // Números diferentes de caracteres: usa os desenhos se estiverem confiantes e a conta fizer sentido.
        caracteres.forEach((c) => (c.escolhido = c.opcoes[0].c));
        const texto = LeitorDeCaracteres.texto(caracteres);
        const entende = (t) => typeof InterpretadorQuestao !== 'undefined' && !!InterpretadorQuestao.interpretar(t);
        if (media >= 0.75 && entende(texto)) return true;
        if (!entende(textoDaLinha) && media >= 0.6) return true;
        return false;
    }

    /** Leitura da linha só com os símbolos que a comparação conhece, sem espaços nem "^". */
    static simplificar(texto) {
        const limpo = typeof InterpretadorQuestao !== 'undefined' ? InterpretadorQuestao.limpar(texto) : texto;
        return [...limpo
            .replace(/[\s^]/g, '')
            .replace(/[X×*]/g, 'x')
            .replace(/[−–—]/g, '-')
            .replace(/\{/g, '(')
            .replace(/\}/g, ')')];
    }

    /* ---------- 1. Separar os caracteres ---------- */

    /** Pedaços de tinta ligados (8 vizinhos), juntados e divididos em caracteres. */
    static separar(tinta, w, h) {
        const rotulo = new Int32Array(w * h).fill(-1);
        const pedacos = [];
        const fila = new Int32Array(w * h);
        for (let inicio = 0; inicio < w * h; inicio++) {
            if (!tinta[inicio] || rotulo[inicio] >= 0) continue;
            const p = { x0: w, y0: h, x1: -1, y1: -1, n: 0, pontos: [] };
            let cabeca = 0;
            let cauda = 0;
            fila[cauda++] = inicio;
            rotulo[inicio] = pedacos.length;
            while (cabeca < cauda) {
                const i = fila[cabeca++];
                const x = i % w;
                const y = (i - x) / w;
                p.n++;
                p.pontos.push(i);
                if (x < p.x0) p.x0 = x;
                if (x > p.x1) p.x1 = x;
                if (y < p.y0) p.y0 = y;
                if (y > p.y1) p.y1 = y;
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const xx = x + dx;
                        const yy = y + dy;
                        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
                        const j = yy * w + xx;
                        if (tinta[j] && rotulo[j] < 0) {
                            rotulo[j] = pedacos.length;
                            fila[cauda++] = j;
                        }
                    }
                }
            }
            pedacos.push(p);
        }

        // Tira pontinhos de ruído (mas não os pontos do "÷" e do ":").
        const maiorAltura = Math.max(1, ...pedacos.map((p) => p.y1 - p.y0 + 1));
        let glifos = pedacos.filter((p) => p.n >= Math.max(6, maiorAltura * maiorAltura * 0.004));
        glifos.sort((a, b) => a.x0 - b.x0);

        // Junta pedaços um em cima do outro: "=", "÷", ":", "%", "i".
        const juntos = [];
        for (const g of glifos) {
            const ultimo = juntos[juntos.length - 1];
            if (ultimo) {
                const sobreposicao = Math.min(ultimo.x1, g.x1) - Math.max(ultimo.x0, g.x0) + 1;
                const menor = Math.min(ultimo.x1 - ultimo.x0, g.x1 - g.x0) + 1;
                if (sobreposicao >= 0.3 * menor) {
                    LeitorDeCaracteres.unir(ultimo, g);
                    continue;
                }
            }
            juntos.push({ ...g, pontos: [...g.pontos] });
        }

        // Divide caracteres grudados ("5(" de uma foto borrada): largos demais para um caractere só.
        const alturaTipica = LeitorDeCaracteres.percentil(juntos.map((g) => g.y1 - g.y0 + 1), 0.7);
        glifos = [];
        for (const g of juntos) glifos.push(...LeitorDeCaracteres.dividir(g, w, alturaTipica, 2));
        return glifos;
    }

    static unir(a, b) {
        a.x0 = Math.min(a.x0, b.x0);
        a.y0 = Math.min(a.y0, b.y0);
        a.x1 = Math.max(a.x1, b.x1);
        a.y1 = Math.max(a.y1, b.y1);
        a.n += b.n;
        for (const i of b.pontos) a.pontos.push(i);
    }

    /** Divide um caractere largo demais no ponto de menos tinta perto do meio. */
    static dividir(g, w, alturaTipica, profundidade) {
        const largura = g.x1 - g.x0 + 1;
        const altura = g.y1 - g.y0 + 1;
        if (profundidade === 0 || largura <= 1.15 * alturaTipica || altura < 0.5 * alturaTipica) return [g];

        const coluna = new Array(largura).fill(0);
        for (const i of g.pontos) coluna[(i % w) - g.x0]++;
        let corte = -1;
        let menor = Infinity;
        for (let x = Math.round(largura * 0.25); x <= Math.round(largura * 0.75); x++) {
            if (coluna[x] < menor) {
                menor = coluna[x];
                corte = x;
            }
        }
        const esquerda = { x0: w, y0: Infinity, x1: -1, y1: -1, n: 0, pontos: [] };
        const direita = { x0: w, y0: Infinity, x1: -1, y1: -1, n: 0, pontos: [] };
        for (const i of g.pontos) {
            const x = i % w;
            const y = (i - x) / w;
            const lado = x - g.x0 < corte ? esquerda : direita;
            lado.n++;
            lado.pontos.push(i);
            if (x < lado.x0) lado.x0 = x;
            if (x > lado.x1) lado.x1 = x;
            if (y < lado.y0) lado.y0 = y;
            if (y > lado.y1) lado.y1 = y;
        }
        if (!esquerda.n || !direita.n) return [g];
        return [
            ...LeitorDeCaracteres.dividir(esquerda, w, alturaTipica, profundidade - 1),
            ...LeitorDeCaracteres.dividir(direita, w, alturaTipica, profundidade - 1),
        ];
    }

    static percentil(valores, p) {
        if (!valores.length) return 1;
        const ordem = [...valores].sort((a, b) => a - b);
        return ordem[Math.min(ordem.length - 1, Math.floor(ordem.length * p))];
    }

    /** Altura de um número e a linha de base (onde os números "pisam"). */
    static medidasDaLinha(glifos) {
        const alturas = glifos.map((g) => g.y1 - g.y0 + 1);
        const altura = LeitorDeCaracteres.percentil(alturas, 0.7);
        const parecidos = glifos.filter((g) => Math.abs(g.y1 - g.y0 + 1 - altura) <= 0.15 * altura);
        const baixo = LeitorDeCaracteres.percentil((parecidos.length ? parecidos : glifos).map((g) => g.y1), 0.5);
        return { altura, baixo };
    }

    /* ---------- 2. Comparar com os desenhos ---------- */

    /** Medidas de um caractere em relação aos números da linha. */
    static medidas(g, linha) {
        const altura = g.y1 - g.y0 + 1;
        const topo = linha.baixo - linha.altura;
        return {
            proporcao: (g.x1 - g.x0 + 1) / altura,
            altura: altura / linha.altura,
            centro: ((g.y0 + g.y1) / 2 - topo) / linha.altura,
        };
    }

    /** Forma do caractere numa grade LADO×LADO, sem distorcer (centralizada), um pouco borrada. */
    static forma(tinta, w, g) {
        const lado = LeitorDeCaracteres.LADO;
        const largura = g.x1 - g.x0 + 1;
        const altura = g.y1 - g.y0 + 1;
        const maior = Math.max(largura, altura);
        const escala = lado / maior;
        const sobraX = (maior - largura) / 2;
        const sobraY = (maior - altura) / 2;
        const grade = new Float32Array(lado * lado);
        const pontos = g.pontos || [];
        if (pontos.length) {
            for (const i of pontos) {
                const x = i % w;
                const y = (i - x) / w;
                const gx = Math.min(lado - 1, Math.floor((x - g.x0 + sobraX) * escala));
                const gy = Math.min(lado - 1, Math.floor((y - g.y0 + sobraY) * escala));
                grade[gy * lado + gx] += 1;
            }
        } else {
            for (let y = g.y0; y <= g.y1; y++) {
                for (let x = g.x0; x <= g.x1; x++) {
                    if (!tinta[y * w + x]) continue;
                    const gx = Math.min(lado - 1, Math.floor((x - g.x0 + sobraX) * escala));
                    const gy = Math.min(lado - 1, Math.floor((y - g.y0 + sobraY) * escala));
                    grade[gy * lado + gx] += 1;
                }
            }
        }
        const cheio = 1 / Math.max(1e-6, (1 / escala) * (1 / escala));
        for (let i = 0; i < grade.length; i++) grade[i] = Math.min(1, grade[i] * cheio);
        return LeitorDeCaracteres.borrar(grade, lado);
    }

    static borrar(grade, lado) {
        const saida = new Float32Array(grade.length);
        for (let y = 0; y < lado; y++) {
            for (let x = 0; x < lado; x++) {
                let soma = 0;
                let peso = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const xx = x + dx;
                        const yy = y + dy;
                        if (xx < 0 || yy < 0 || xx >= lado || yy >= lado) continue;
                        const p = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
                        soma += grade[yy * lado + xx] * p;
                        peso += p;
                    }
                }
                saida[y * lado + x] = soma / peso;
            }
        }
        return saida;
    }

    /** Opções ordenadas pela nota (0 a 1). */
    static comparar(forma, medidas, modelos) {
        const melhor = new Map();
        for (const m of modelos) {
            let diferenca = 0;
            let total = 0;
            for (let i = 0; i < forma.length; i++) {
                const d = forma[i] - m.forma[i];
                diferenca += d * d;
                total += forma[i] * forma[i] + m.forma[i] * m.forma[i];
            }
            const parecido = 1 - diferenca / Math.max(1e-6, total);
            const penalidade =
                0.25 * Math.min(2, Math.abs(Math.log(medidas.proporcao / m.proporcao))) +
                0.35 * Math.min(2, Math.abs(Math.log(medidas.altura / m.altura))) +
                0.5 * Math.min(1, Math.abs(medidas.centro - m.centro));
            const nota = Math.max(0, parecido - penalidade);
            if (!melhor.has(m.c) || nota > melhor.get(m.c)) melhor.set(m.c, nota);
        }
        return [...melhor].map(([c, nota]) => ({ c, nota })).sort((a, b) => b.nota - a.nota);
    }

    /** Desenhos de cada símbolo em cada fonte (feitos uma vez só). */
    static modelos() {
        if (LeitorDeCaracteres.cache) return LeitorDeCaracteres.cache;
        const tamanho = 120;
        const canvas = document.createElement('canvas');
        canvas.width = 240;
        canvas.height = 240;
        const contexto = canvas.getContext('2d', { willReadFrequently: true });

        const desenhar = (texto, fonte) => {
            contexto.clearRect(0, 0, 240, 240);
            contexto.fillStyle = '#000';
            contexto.font = `${fonte.startsWith('bold') ? 'bold ' : ''}${tamanho}px ${fonte.replace('bold ', '')}`;
            contexto.fillText(texto, 50, 170);
            const dados = contexto.getImageData(0, 0, 240, 240).data;
            const tinta = new Uint8Array(240 * 240);
            const g = { x0: 240, y0: 240, x1: -1, y1: -1 };
            for (let i = 0; i < tinta.length; i++) {
                if (dados[4 * i + 3] < 128) continue;
                tinta[i] = 1;
                const x = i % 240;
                const y = (i - x) / 240;
                if (x < g.x0) g.x0 = x;
                if (x > g.x1) g.x1 = x;
                if (y < g.y0) g.y0 = y;
                if (y > g.y1) g.y1 = y;
            }
            return { tinta, g };
        };

        const modelos = [];
        for (const fonte of LeitorDeCaracteres.FONTES) {
            const zero = desenhar('0', fonte).g;
            const linha = { altura: zero.y1 - zero.y0 + 1, baixo: zero.y1 };
            for (const c of LeitorDeCaracteres.SIMBOLOS) {
                const { tinta, g } = desenhar(c, fonte);
                if (g.x1 < 0) continue;
                const medidas = LeitorDeCaracteres.medidas(g, linha);
                modelos.push({ c, fonte, forma: LeitorDeCaracteres.forma(tinta, 240, g), ...medidas });
            }
        }
        LeitorDeCaracteres.cache = modelos;
        return modelos;
    }
}
