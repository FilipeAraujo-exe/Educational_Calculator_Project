/**
 * Tira o texto de uma foto, de um PDF ou de um arquivo de texto.
 *
 * - Fotos: leitura de texto (OCR) com a biblioteca gratuita Tesseract.js.
 * - PDF: usa o texto do próprio PDF; se for um PDF escaneado, lê a imagem da página.
 * - .txt: lê o texto direto.
 *
 * As bibliotecas são baixadas da internet só na primeira vez que forem usadas,
 * então a página principal continua leve e funcionando sem internet.
 */
class LeitorDeArquivo {
    // Versões fixas: uma versão nova da biblioteca só entra no site depois de testada aqui.
    static TESSERACT = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    static PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
    static PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';

    /** Impressão digital de cada arquivo (SRI): se o CDN entregar outro conteúdo, o navegador recusa. */
    static INTEGRIDADE = {
        [LeitorDeArquivo.TESSERACT]: 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F',
        [LeitorDeArquivo.PDFJS]: 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e',
    };

    /** Linhas lidas com confiança abaixo disso costumam ser sujeira do papel. */
    static CONFIANCA_MINIMA = 50;

    /** Até quantas páginas de um PDF ler. */
    static PAGINAS_PDF = 3;

    static scriptsCarregados = new Map();

    /**
     * @param aoProgredir função (texto, porcentagem) chamada durante a leitura.
     */
    constructor(aoProgredir = () => {}) {
        this.aoProgredir = aoProgredir;
    }

    /** Decide como ler pelo tipo do arquivo e devolve o texto encontrado. */
    async ler(arquivo) {
        const nome = (arquivo.name || '').toLowerCase();
        if (arquivo.type === 'application/pdf' || nome.endsWith('.pdf')) {
            return this.lerPdf(arquivo);
        }
        if (arquivo.type.startsWith('text/') || nome.endsWith('.txt')) {
            this.aoProgredir('Lendo o arquivo de texto…', 100);
            return arquivo.text();
        }
        if (arquivo.type.startsWith('image/')) {
            return this.lerImagem(await LeitorDeArquivo.abrirImagem(arquivo));
        }
        throw new ErroEntrada('Esse tipo de arquivo não é aceito. Use uma foto (JPG, PNG), um PDF ou um arquivo .txt.');
    }

    /* ---------- Foto ---------- */

    /**
     * Lê o texto de uma foto como um scanner:
     * 1. Acha onde está a tinta. Se for uma conta numa linha só, recorta só ela.
     * 2. Lê essa linha em três tamanhos de letra, em preto e branco e em tons de cinza
     *    (o leitor erra bem mais com letra muito grande ou muito pequena).
     * 3. Cada leitura é um voto; fica com a leitura mais repetida e de maior pontuação
     *    (a que vira uma conta que o site resolve e que o leitor leu com mais confiança).
     * Para assim que três leituras concordam, para não demorar no celular.
     * 4. Numa conta de uma linha, confere caractere por caractere (LeitorDeCaracteres).
     *    O resultado fica em this.ultimaTranscricao, para mostrar e corrigir na tela.
     * Questão de 2 a 8 linhas (enunciado): cada linha é recortada e lida sozinha, com votos,
     * e as linhas são juntadas. Ler o bloco inteiro de uma vez perde e embaralha linhas.
     * @param imagem canvas ou imagem com a foto (ou só o recorte da conta).
     */
    async lerImagem(imagem) {
        this.aoProgredir('Preparando a leitura (na primeira vez, baixa alguns megabytes)…', 0);
        const leitor = await LeitorDeArquivo.leitorPronto((p) =>
            this.aoProgredir('Preparando a leitura (na primeira vez, baixa alguns megabytes)…', p)
        );

        // Modos do leitor: página inteira, uma linha só, e uma linha só aceitando caracteres de conta.
        const AUTO = { tessedit_pageseg_mode: '3', tessedit_char_whitelist: '' };
        const LINHA = { tessedit_pageseg_mode: '7', tessedit_char_whitelist: '' };
        const CONTA = { tessedit_pageseg_mode: '7', tessedit_char_whitelist: LeitorDeArquivo.CARACTERES_DE_CONTA };
        const tinta = LeitorDeArquivo.areaDaTinta(imagem);
        let tentativas;
        let linha = null;
        this.ultimaTranscricao = null;
        const faixas = tinta ? tinta.linhas : [];
        if (faixas.length >= 2 && faixas.length <= LeitorDeArquivo.LINHAS_POR_FAIXA) {
            return this.lerLinhaPorLinha(leitor, imagem, faixas, { AUTO, LINHA });
        }
        if (tinta && faixas.length <= 1 && tinta.w / tinta.h >= 2.2) {
            // Uma linha só: a conta, recortada e em tamanhos de letra que o leitor lê bem.
            linha = LeitorDeArquivo.recortarArea(imagem, tinta);
            const em = (altura, pretoEBranco) => () => LeitorDeArquivo.prepararCanvas(linha, pretoEBranco, altura);
            tentativas = [
                [em(50, true), LINHA],
                [em(80, false), LINHA],
                [em(120, true), LINHA],
                [em(50, false), LINHA],
                [em(80, true), LINHA],
                [em(120, false), LINHA],
                [em(80, true), CONTA],
            ];
        } else {
            tentativas = [
                [() => LeitorDeArquivo.prepararCanvas(imagem), AUTO],
                [() => LeitorDeArquivo.prepararCanvas(imagem, false), AUTO],
            ];
        }

        const vencedor = await this.votar(leitor, tentativas, { CONTA, AUTO }, 0, 95);

        // Conta numa linha só (sem palavras): confere caractere por caractere.
        if (linha && typeof LeitorDeCaracteres !== 'undefined' && !(vencedor && LeitorDeArquivo.temPalavras(vencedor.texto))) {
            this.aoProgredir('Conferindo cada caractere…', 95);
            const leitura = LeitorDeCaracteres.ler(linha);
            if (LeitorDeCaracteres.combinar(leitura.caracteres, vencedor ? vencedor.texto : '')) {
                this.ultimaTranscricao = leitura;
                return LeitorDeCaracteres.texto(leitura.caracteres);
            }
        }
        return vencedor ? vencedor.texto : '';
    }

    /** Até quantas linhas a questão é lida linha por linha (mais que isso é uma página). */
    static LINHAS_POR_FAIXA = 8;

    /** Lê cada linha do enunciado sozinha e junta as linhas na ordem. */
    async lerLinhaPorLinha(leitor, imagem, faixas, { AUTO, LINHA }) {
        const textos = [];
        const passo = 95 / faixas.length;
        for (let i = 0; i < faixas.length; i++) {
            const recorte = LeitorDeArquivo.recortarArea(imagem, faixas[i]);
            const em = (altura, pretoEBranco) => () => LeitorDeArquivo.prepararCanvas(recorte, pretoEBranco, altura);
            const tentativas = [
                [em(50, true), LINHA],
                [em(80, false), LINHA],
                [em(80, true), LINHA],
            ];
            const vencedor = await this.votar(leitor, tentativas, { AUTO }, i * passo, (i + 1) * passo, 2);
            if (vencedor && vencedor.texto.trim()) textos.push(vencedor.texto.trim());
        }
        return textos.join('\n');
    }

    /**
     * Lê a imagem de vários jeitos (tentativas) e fica com a leitura de mais votos e pontos.
     * @param acordo quantas leituras iguais bastam para parar antes.
     */
    async votar(leitor, tentativas, { CONTA = null, AUTO }, de, ate, acordo = 3) {
        // Cada leitura vira um "voto". Leituras iguais (depois de arrumadas) somam votos.
        const votos = new Map();
        // Cada voto a mais vale 20 pontos: uma leitura que se repete é mais confiável.
        const nota = (voto) => voto.pontos + 20 * (voto.vezes - 1);
        const melhorVoto = () => [...votos.values()].sort((a, b) => nota(b) - nota(a))[0] || null;
        for (let k = 0; k < tentativas.length; k++) {
            const [figura, modo] = tentativas[k];
            const atual = melhorVoto();
            // Questão com palavras ("raiz quadrada de 144"): não usa o modo só-conta, que apagaria as palavras.
            if (modo === CONTA && atual && LeitorDeArquivo.temPalavras(atual.texto)) continue;

            this.aoProgredir('Lendo cada caractere da imagem…', Math.round(de + (k / tentativas.length) * (ate - de)));
            await leitor.setParameters(modo);
            const { data } = await leitor.recognize(figura());
            const leitura = LeitorDeArquivo.linhasConfiaveis(data);
            if (!leitura.texto.trim()) continue;
            leitura.pontos = LeitorDeArquivo.pontuar(leitura);

            const chave = LeitorDeArquivo.chaveDaLeitura(leitura.texto);
            const voto = votos.get(chave);
            if (voto) {
                voto.vezes++;
                if (leitura.pontos > voto.pontos) Object.assign(voto, leitura);
            } else {
                votos.set(chave, { ...leitura, vezes: 1 });
            }
            // Várias leituras chegaram no mesmo texto: pode parar.
            const lider = melhorVoto();
            if (lider.vezes >= acordo && lider.pontos >= 100) break;
        }
        await leitor.setParameters(AUTO);
        this.ultimasLeituras = [...votos.values()]; // para conferir as leituras candidatas
        return melhorVoto();
    }

    /** Forma "arrumada" da leitura, para comparar leituras: sem espaços, x minúsculo. */
    static chaveDaLeitura(texto) {
        const limpo = typeof InterpretadorQuestao !== 'undefined' ? InterpretadorQuestao.limpar(texto) : texto;
        return limpo.replace(/\s+/g, '').toLowerCase();
    }

    /** Caracteres que aparecem em contas (para o modo "só conta" do leitor). */
    static CARACTERES_DE_CONTA = '0123456789xX+-=()[]{}/:.,*%^ ';

    /** O texto tem palavras de verdade (3 letras ou mais), além do x das contas? */
    static temPalavras(texto) {
        return /[A-Za-zÀ-ÿ]{3,}/.test(texto);
    }

    /**
     * Pontuação de uma leitura: a confiança do leitor (0 a 100), mais 50 se o site
     * entende a conta, mais 10 se os parênteses fecham, menos 15 por símbolo estranho.
     */
    static pontuar({ texto, confianca }) {
        if (!texto.trim()) return 0;
        let pontos = confianca;
        if (typeof InterpretadorQuestao !== 'undefined' && InterpretadorQuestao.interpretar(texto)) pontos += 50;
        const abre = (texto.match(/[([{]/g) || []).length;
        const fecha = (texto.match(/[)\]}]/g) || []).length;
        if (abre === fecha) pontos += 10;
        // Leitura que achou mais números e x ganha um pouco (a que "perdeu" o 5 fica atrás).
        pontos += 2 * (texto.match(/[\dxX]/g) || []).length;
        pontos -= 15 * (texto.match(/[|"'`´~_À-ÖØ-öø-ÿ]/g) || []).length;
        return pontos;
    }

    /** O leitor (Tesseract) é criado uma vez só e reaproveitado nas próximas fotos. */
    static leitorPronto(aoProgredir) {
        if (!LeitorDeArquivo.leitor) {
            LeitorDeArquivo.leitor = (async () => {
                await LeitorDeArquivo.carregarScript(LeitorDeArquivo.TESSERACT);
                return Tesseract.createWorker('por+eng', 1, {
                    logger: (evento) => {
                        if (/loading|initializ/.test(evento.status)) aoProgredir(Math.round((evento.progress || 0) * 100));
                    },
                });
            })();
            // Se falhar (sem internet), tenta de novo na próxima foto.
            LeitorDeArquivo.leitor.catch(() => (LeitorDeArquivo.leitor = null));
        }
        return LeitorDeArquivo.leitor;
    }

    /**
     * Fica só com as linhas que o leitor leu com confiança (marcas do papel,
     * sombras e riscos viram "texto" sem sentido e com confiança baixa).
     * Se nenhuma passar, fica com a melhor linha.
     */
    static linhasConfiaveis(dados) {
        const linhas = (dados.lines || [])
            .map((linha) => ({ texto: linha.text.trim(), confianca: linha.confidence }))
            .filter((linha) => linha.texto);
        if (!linhas.length) return { texto: (dados.text || '').trim(), confianca: dados.confidence || 0 };
        const boas = linhas.filter((linha) => linha.confianca >= LeitorDeArquivo.CONFIANCA_MINIMA);
        const escolhidas = boas.length ? boas : [linhas.reduce((a, b) => (b.confianca > a.confianca ? b : a))];
        return {
            texto: escolhidas.map((linha) => linha.texto).join('\n'),
            confianca: escolhidas.reduce((soma, linha) => soma + linha.confianca, 0) / escolhidas.length,
        };
    }

    /**
     * Abre a foto já na posição certa (o celular guarda fotos "deitadas" com
     * uma marca de rotação) e prepara para a leitura.
     */
    /** Abre a foto na posição certa e devolve um canvas com ela (para o recorte). */
    static async abrirImagem(arquivo) {
        let imagem;
        try {
            imagem = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
        } catch {
            imagem = await LeitorDeArquivo.abrirComoImg(arquivo); // navegadores sem createImageBitmap
        }
        const canvas = document.createElement('canvas');
        canvas.width = imagem.width || imagem.naturalWidth;
        canvas.height = imagem.height || imagem.naturalHeight;
        canvas.getContext('2d').drawImage(imagem, 0, 0);
        return canvas;
    }

    static abrirComoImg(arquivo) {
        return new Promise((resolver, rejeitar) => {
            const url = URL.createObjectURL(arquivo);
            const img = new Image();
            img.onload = () => {
                URL.revokeObjectURL(url);
                resolver(img);
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                rejeitar(new ErroEntrada('Não consegui abrir essa imagem. Tire a foto em JPG ou PNG e tente de novo.'));
            };
            img.src = url;
        });
    }

    /**
     * Prepara a foto para a leitura (também usada para a foto da câmera ao vivo):
     * 1. Ajusta o tamanho para uns 1600 pontos: foto gigante fica lenta, e foto pequena
     *    ou borrada (recorte de uma linha) é ampliada até 4 vezes, o que ajuda muito o leitor.
     * 2. Passa para tons de cinza e suaviza os pontinhos de ruído da câmera.
     * 3. Deixa só preto e branco comparando cada ponto com a vizinhança. Assim sombra,
     *    papel amarelado e luz desigual somem, e sobra só a tinta.
     * @param pretoEBranco false: para no passo 2 (só tons de cinza, sem suavizar).
     * @param alturaDesejada altura final em pontos (para uma linha de conta), no lugar do passo 1.
     */
    static prepararCanvas(imagem, pretoEBranco = true, alturaDesejada = null) {
        const largura0 = imagem.width || imagem.naturalWidth;
        const altura0 = imagem.height || imagem.naturalHeight;
        const maior = Math.max(largura0, altura0);
        const escala = alturaDesejada ? alturaDesejada / altura0 : Math.min(4, 1600 / maior);
        const w = Math.round(largura0 * escala);
        const h = Math.round(altura0 * escala);

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const contexto = canvas.getContext('2d', { willReadFrequently: true });
        contexto.imageSmoothingQuality = 'high';
        contexto.drawImage(imagem, 0, 0, w, h);

        const dados = contexto.getImageData(0, 0, w, h);
        const cinza = LeitorDeArquivo.tonsDeCinza(dados.data, w * h);
        if (pretoEBranco) {
            LeitorDeArquivo.pretoEBranco(LeitorDeArquivo.suavizar(cinza, w, h), w, h, dados.data);
        } else {
            for (let i = 0; i < w * h; i++) dados.data[4 * i] = dados.data[4 * i + 1] = dados.data[4 * i + 2] = cinza[i];
        }
        contexto.putImageData(dados, 0, 0);
        return LeitorDeArquivo.comMargem(canvas, pretoEBranco ? 255 : LeitorDeArquivo.corDaBorda(cinza, w, h));
    }

    /**
     * Retângulo onde há tinta na foto (sem as sobras de papel em volta), em pontos
     * da imagem original, ou null se a foto parece vazia.
     */
    static areaDaTinta(imagem) {
        const largura0 = imagem.width || imagem.naturalWidth;
        const altura0 = imagem.height || imagem.naturalHeight;
        const escala = Math.min(1, 800 / Math.max(largura0, altura0));
        const w = Math.max(1, Math.round(largura0 * escala));
        const h = Math.max(1, Math.round(altura0 * escala));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const contexto = canvas.getContext('2d', { willReadFrequently: true });
        contexto.drawImage(imagem, 0, 0, w, h);
        const dados = contexto.getImageData(0, 0, w, h);
        const cinza = LeitorDeArquivo.suavizar(LeitorDeArquivo.tonsDeCinza(dados.data, w * h), w, h);
        LeitorDeArquivo.pretoEBranco(cinza, w, h, dados.data);
        const tinta = (x, y) => dados.data[4 * (y * w + x)] === 0;

        // Separa a tinta em blocos de colunas (letras, palavras, manchas).
        const contaColuna = new Array(w).fill(0);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tinta(x, y)) contaColuna[x]++;
        const vao = Math.max(4, Math.round(w * 0.02));
        let blocos = [];
        for (let x = 0; x < w; x++) {
            if (contaColuna[x] < 1) continue;
            const ultimo = blocos[blocos.length - 1];
            if (ultimo && x - ultimo.fim <= vao) ultimo.fim = x;
            else blocos.push({ inicio: x, fim: x });
        }
        // Altura e quantidade de tinta de cada bloco.
        for (const b of blocos) {
            b.topo = h;
            b.baixo = -1;
            b.tinta = 0;
            for (let y = 0; y < h; y++) {
                for (let x = b.inicio; x <= b.fim; x++) {
                    if (!tinta(x, y)) continue;
                    b.tinta++;
                    if (y < b.topo) b.topo = y;
                    if (y > b.baixo) b.baixo = y;
                }
            }
            b.altura = b.baixo - b.topo + 1;
        }
        blocos = blocos.filter((b) => b.tinta >= 6); // pontinhos de ruído
        if (!blocos.length) return null;

        // Bloco bem mais alto que as letras (dedo, sombra, borda da folha) fica de fora.
        if (blocos.length > 2) {
            const alturas = blocos.map((b) => b.altura).sort((a, b) => a - b);
            const tipica = alturas[Math.floor(alturas.length / 2)];
            const encosta = (b) => b.inicio <= 1 || b.fim >= w - 2 || b.topo <= 1 || b.baixo >= h - 2;
            const bons = blocos.filter((b) => b.altura <= tipica * 1.8 && !(encosta(b) && b.altura > tipica * 1.3));
            if (bons.length) blocos = bons;
        }

        const topo = Math.min(...blocos.map((b) => b.topo));
        const baixo = Math.max(...blocos.map((b) => b.baixo));
        const alto = baixo - topo + 1;
        const colunas = [blocos[0].inicio, blocos[blocos.length - 1].fim];

        const folga = alto * 0.15;
        const x0 = Math.max(0, colunas[0] - folga);
        const x1 = Math.min(w, colunas[1] + 1 + folga);
        const y0 = Math.max(0, topo - folga);
        const y1 = Math.min(h, baixo + 1 + folga);
        const linhas = LeitorDeArquivo.faixasDeTexto(tinta, colunas[0], colunas[1], topo, baixo)
            .map(({ topo: t, baixo: b }) => {
                const margem = (b - t + 1) * 0.3;
                const ya = Math.max(0, t - margem);
                const yb = Math.min(h, b + 1 + margem);
                return { x: x0 / escala, y: ya / escala, w: (x1 - x0) / escala, h: (yb - ya) / escala };
            });
        return { x: x0 / escala, y: y0 / escala, w: (x1 - x0) / escala, h: (y1 - y0) / escala, linhas };
    }

    /**
     * Separa a área de tinta em linhas de texto: faixas de linhas da imagem com tinta,
     * separadas por faixas vazias. Faixa muito baixa (acento, expoente, risco) se junta
     * à linha mais próxima.
     */
    static faixasDeTexto(tinta, xa, xb, topo, baixo) {
        const faixas = [];
        for (let y = topo; y <= baixo; y++) {
            let pontos = 0;
            for (let x = xa; x <= xb; x++) if (tinta(x, y)) pontos++;
            const ultima = faixas[faixas.length - 1];
            if (pontos < 1) continue;
            if (ultima && y - ultima.baixo <= 1) ultima.baixo = y;
            else faixas.push({ topo: y, baixo: y });
        }
        if (faixas.length < 2) return faixas;
        const alturas = faixas.map((f) => f.baixo - f.topo + 1).sort((a, b) => a - b);
        const tipica = alturas[Math.floor(alturas.length / 2)];
        const juntas = [];
        for (const faixa of faixas) {
            const anterior = juntas[juntas.length - 1];
            const baixa = faixa.baixo - faixa.topo + 1 < tipica * 0.45;
            const anteriorBaixa = anterior && anterior.baixo - anterior.topo + 1 < tipica * 0.45;
            if (anterior && (baixa || anteriorBaixa)) anterior.baixo = faixa.baixo;
            else juntas.push({ ...faixa });
        }
        return juntas;
    }

    /** Canvas só com um pedaço da imagem. */
    static recortarArea(imagem, { x, y, w, h }) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(w));
        canvas.height = Math.max(1, Math.round(h));
        canvas.getContext('2d').drawImage(imagem, x, y, w, h, 0, 0, canvas.width, canvas.height);
        return canvas;
    }

    /**
     * Põe uma margem da cor do papel em volta. O leitor costuma pular o caractere
     * que encosta na beirada (o "5" de "5(x + 3)" quando o recorte fica justo).
     */
    static comMargem(canvas, tom) {
        const m = Math.round(Math.max(24, Math.min(canvas.width, canvas.height) * 0.25));
        const novo = document.createElement('canvas');
        novo.width = canvas.width + 2 * m;
        novo.height = canvas.height + 2 * m;
        const contexto = novo.getContext('2d');
        contexto.fillStyle = `rgb(${tom}, ${tom}, ${tom})`;
        contexto.fillRect(0, 0, novo.width, novo.height);
        contexto.drawImage(canvas, m, m);
        return novo;
    }

    /** Tom mais comum na beirada da foto (o papel), para a margem não virar uma faixa. */
    static corDaBorda(cinza, w, h) {
        const contagem = new Array(256).fill(0);
        const somar = (i) => contagem[Math.min(255, Math.max(0, Math.round(cinza[i])))]++;
        for (let x = 0; x < w; x++) {
            somar(x);
            somar((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
            somar(y * w);
            somar(y * w + w - 1);
        }
        return contagem.indexOf(Math.max(...contagem));
    }

    static tonsDeCinza(pixels, total) {
        const cinza = new Float32Array(total);
        for (let i = 0; i < total; i++) {
            cinza[i] = 0.299 * pixels[4 * i] + 0.587 * pixels[4 * i + 1] + 0.114 * pixels[4 * i + 2];
        }
        return cinza;
    }

    /** Média de cada ponto com os 8 vizinhos: tira o chuvisco da câmera. */
    static suavizar(cinza, w, h) {
        const saida = new Float32Array(w * h);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                let soma = 0;
                let quantos = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    const yy = y + dy;
                    if (yy < 0 || yy >= h) continue;
                    for (let dx = -1; dx <= 1; dx++) {
                        const xx = x + dx;
                        if (xx < 0 || xx >= w) continue;
                        soma += cinza[yy * w + xx];
                        quantos++;
                    }
                }
                saida[y * w + x] = soma / quantos;
            }
        }
        return saida;
    }

    /**
     * Limiar adaptativo (método de Bradley): um ponto vira tinta (preto) quando é
     * bem mais escuro que a média da vizinhança. Usa uma tabela de somas
     * acumuladas para calcular cada média de uma vez só.
     */
    static pretoEBranco(cinza, w, h, pixels) {
        const larguraTabela = w + 1;
        const soma = new Float64Array(larguraTabela * (h + 1));
        for (let y = 1; y <= h; y++) {
            let linha = 0;
            for (let x = 1; x <= w; x++) {
                linha += cinza[(y - 1) * w + x - 1];
                soma[y * larguraTabela + x] = soma[(y - 1) * larguraTabela + x] + linha;
            }
        }

        const raio = Math.max(8, Math.round(Math.max(w, h) / 16));
        const folga = 0.15; // 15% mais escuro que a vizinhança
        for (let y = 0; y < h; y++) {
            const y1 = Math.max(0, y - raio);
            const y2 = Math.min(h - 1, y + raio);
            for (let x = 0; x < w; x++) {
                const x1 = Math.max(0, x - raio);
                const x2 = Math.min(w - 1, x + raio);
                const area = (x2 - x1 + 1) * (y2 - y1 + 1);
                const total =
                    soma[(y2 + 1) * larguraTabela + x2 + 1] - soma[y1 * larguraTabela + x2 + 1] -
                    soma[(y2 + 1) * larguraTabela + x1] + soma[y1 * larguraTabela + x1];
                const valor = cinza[y * w + x] * area <= total * (1 - folga) ? 0 : 255;
                const j = 4 * (y * w + x);
                pixels[j] = pixels[j + 1] = pixels[j + 2] = valor;
                pixels[j + 3] = 255;
            }
        }
    }

    /* ---------- PDF ---------- */

    async lerPdf(arquivo) {
        this.aoProgredir('Abrindo o PDF…', 0);
        await LeitorDeArquivo.carregarScript(LeitorDeArquivo.PDFJS);
        pdfjsLib.GlobalWorkerOptions.workerSrc = LeitorDeArquivo.PDFJS_WORKER;

        const pdf = await pdfjsLib.getDocument({ data: await arquivo.arrayBuffer() }).promise;
        const total = Math.min(pdf.numPages, LeitorDeArquivo.PAGINAS_PDF);
        const textos = [];

        for (let numero = 1; numero <= total; numero++) {
            const pagina = await pdf.getPage(numero);
            this.aoProgredir(`Lendo a página ${numero} de ${total}…`, Math.round(((numero - 1) / total) * 100));

            // PDF digitado: o texto já está dentro do arquivo.
            const conteudo = await pagina.getTextContent();
            const texto = LeitorDeArquivo.juntarLinhas(conteudo.items);
            if (texto.replace(/\s/g, '').length > 10) {
                textos.push(texto);
                continue;
            }

            // PDF escaneado: desenha a página e lê como foto.
            const visao = pagina.getViewport({ scale: 2 });
            const canvas = document.createElement('canvas');
            canvas.width = visao.width;
            canvas.height = visao.height;
            await pagina.render({ canvasContext: canvas.getContext('2d'), viewport: visao }).promise;
            textos.push(await this.lerImagem(canvas));
        }
        return textos.join('\n');
    }

    /** Junta os pedaços de texto do PDF, quebrando a linha quando a altura muda. */
    static juntarLinhas(itens) {
        let texto = '';
        let alturaAnterior = null;
        for (const item of itens) {
            const altura = Math.round(item.transform[5]);
            if (alturaAnterior !== null && Math.abs(altura - alturaAnterior) > 4) texto += '\n';
            texto += item.str + (item.hasEOL ? '\n' : '');
            alturaAnterior = altura;
        }
        return texto;
    }

    /* ---------- Bibliotecas ---------- */

    /** Carrega um script da internet uma única vez. */
    static carregarScript(url) {
        if (!LeitorDeArquivo.scriptsCarregados.has(url)) {
            const promessa = new Promise((resolver, rejeitar) => {
                const script = document.createElement('script');
                script.src = url;
                if (LeitorDeArquivo.INTEGRIDADE[url]) {
                    script.integrity = LeitorDeArquivo.INTEGRIDADE[url];
                    script.crossOrigin = 'anonymous';
                }
                script.onload = resolver;
                script.onerror = () => {
                    LeitorDeArquivo.scriptsCarregados.delete(url);
                    rejeitar(new ErroEntrada('Não foi possível baixar o leitor. Confira a conexão com a internet e tente de novo.'));
                };
                document.head.appendChild(script);
            });
            LeitorDeArquivo.scriptsCarregados.set(url, promessa);
        }
        return LeitorDeArquivo.scriptsCarregados.get(url);
    }
}
