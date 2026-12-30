/**
 * Aba "Funções" da calculadora de gráficos: a lista de linhas (uma função,
 * equação, inequação ou ponto por linha), os controles deslizantes das letras
 * (a, b, k...), o teclado de símbolos e os exemplos.
 *
 * Cada linha ganha uma cor; o quadradinho colorido esconde ou mostra a linha.
 * Embaixo de cada linha aparecem os pontos importantes (zeros, vértice...).
 */
class AbaFuncoes {
    static CORES = ['#0A9E6E', '#1E6FD9', '#E07B00', '#C2185B', '#6A3FB5', '#00838F', '#7A5C2E', '#000000'];

    static EXEMPLOS = [
        { nome: 'Reta', texto: 'y = 2x + 1' },
        { nome: 'Parábola', texto: 'y = x² − 4x + 3' },
        { nome: 'Parábola com controles', texto: 'y = a·x² + b·x + c' },
        { nome: 'Exponencial', texto: 'y = 2^x' },
        { nome: 'Logaritmo', texto: 'y = log_2(x)' },
        { nome: 'Seno', texto: 'y = sen(x)' },
        { nome: 'Modular', texto: 'y = |x − 2|' },
        { nome: 'Por partes', texto: 'y = x + 2 se x < 0; x² se x ≥ 0' },
        { nome: 'Circunferência', texto: 'x² + y² = 25' },
        { nome: 'Inequação', texto: 'y > 2x − 1' },
        { nome: 'Reta vertical', texto: 'x = 3' },
        { nome: 'Pontos', texto: 'A(1; 2) B(4; 6)' },
        { nome: 'Polígono', texto: 'polígono (0; 0) (4; 0) (4; 3)' },
        { nome: 'Movimento (s × t)', texto: 's = 5 + 2t' },
    ];

    static TECLAS = [
        ['x', 'x'], ['y', 'y'], ['²', '²'], ['^', '^'], ['√', '√('], ['π', 'π'],
        ['(', '('], [')', ')'], ['|x|', '|'], ['sen', 'sen('], ['cos', 'cos('], ['tg', 'tg('],
        ['log', 'log('], ['ln', 'ln('], ['<', '<'], ['>', '>'], ['≤', '≤'], ['≥', '≥'], [';', '; '],
    ];

    constructor(raiz, armazenamento) {
        this.raiz = raiz;
        this.armazenamento = armazenamento;
        this.linhas = [];
        this.controles = {};   // a: { valor, min, max }
        this.ultimoCampo = null;
        this.animando = null;

        this.lista = raiz.querySelector('#lista-funcoes');
        this.areaControles = raiz.querySelector('#controles');
        this.plano = new PlanoCartesiano(raiz.querySelector('#plano'));
        const calcular = this.plano.calcularNotaveis.bind(this.plano);
        this.plano.calcularNotaveis = () => {
            calcular();
            this.escreverInformacoes();
        };
    }

    iniciar() {
        const salvo = this.armazenamento.ler();
        this.controles = salvo.controles || {};
        const textos = Array.isArray(salvo.linhas) && salvo.linhas.length ? salvo.linhas : [{ texto: '' }];
        for (const linha of textos) this.adicionarLinha(linha.texto, linha.visivel !== false, false);

        this.raiz.querySelector('#adicionar-linha').addEventListener('click', () => {
            this.adicionarLinha('', true, true);
        });
        this.montarExemplos();
        this.montarTeclado();
        this.montarExportar();
        this.raiz.querySelector('#limpar-tudo').addEventListener('click', () => this.limparTudo());
        this.atualizar();
    }

    /* ---------- Linhas ---------- */

    proximaCor() {
        const usadas = this.linhas.map((linha) => linha.cor);
        return AbaFuncoes.CORES.find((cor) => !usadas.includes(cor)) || AbaFuncoes.CORES[this.linhas.length % AbaFuncoes.CORES.length];
    }

    adicionarLinha(texto = '', visivel = true, focar = true) {
        const linha = { texto, visivel, cor: this.proximaCor(), item: null, erro: '' };
        const elemento = document.createElement('div');
        elemento.className = 'linha-funcao';
        elemento.style.setProperty('--cor', linha.cor);
        elemento.innerHTML = `
            <button type="button" class="linha-cor" aria-pressed="${visivel}" title="Mostrar ou esconder esta linha" aria-label="Mostrar ou esconder esta linha"></button>
            <input class="linha-texto" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false"
                placeholder="Ex.: y = 2x + 1" aria-label="Função, equação ou ponto">
            <button type="button" class="linha-apagar" title="Apagar esta linha" aria-label="Apagar esta linha">✕</button>
            <p class="linha-info" aria-live="polite"></p>`;
        linha.elemento = elemento;
        linha.campo = elemento.querySelector('.linha-texto');
        linha.info = elemento.querySelector('.linha-info');
        linha.campo.value = texto;

        linha.campo.addEventListener('input', () => {
            linha.texto = linha.campo.value;
            this.atualizar();
        });
        linha.campo.addEventListener('focus', () => {
            this.ultimoCampo = linha.campo;
        });
        linha.campo.addEventListener('keydown', (evento) => {
            // Enter cria uma linha nova embaixo, como num caderno.
            if (evento.key === 'Enter') {
                evento.preventDefault();
                const indice = this.linhas.indexOf(linha);
                if (indice === this.linhas.length - 1) this.adicionarLinha('', true, true);
                else this.linhas[indice + 1].campo.focus();
            }
        });
        elemento.querySelector('.linha-cor').addEventListener('click', (evento) => {
            linha.visivel = !linha.visivel;
            evento.currentTarget.setAttribute('aria-pressed', String(linha.visivel));
            this.atualizar();
        });
        elemento.querySelector('.linha-apagar').addEventListener('click', () => this.apagarLinha(linha));

        this.linhas.push(linha);
        this.lista.append(elemento);
        if (focar) linha.campo.focus();
        return linha;
    }

    apagarLinha(linha) {
        if (this.linhas.length === 1) {
            linha.campo.value = '';
            linha.texto = '';
        } else {
            this.linhas.splice(this.linhas.indexOf(linha), 1);
            linha.elemento.remove();
        }
        this.atualizar();
    }

    limparTudo() {
        for (const linha of this.linhas.slice(1)) linha.elemento.remove();
        this.linhas = this.linhas.slice(0, 1);
        this.linhas[0].campo.value = '';
        this.linhas[0].texto = '';
        this.linhas[0].visivel = true;
        this.linhas[0].elemento.querySelector('.linha-cor').setAttribute('aria-pressed', 'true');
        this.controles = {};
        this.pararAnimacao();
        this.plano.voltarAoInicio();
        this.atualizar();
        this.linhas[0].campo.focus();
    }

    /* ---------- Interpretar e desenhar ---------- */

    atualizar() {
        const fixos = {};
        for (const linha of this.linhas) {
            linha.item = null;
            linha.erro = '';
            try {
                linha.item = InterpretadorDeLinha.interpretar(linha.texto);
            } catch (erro) {
                linha.erro = erro instanceof ErroEntrada ? erro.message : 'Não consegui entender esta linha.';
            }
            if (linha.item && linha.item.tipo === 'parametro') fixos[linha.item.nome] = linha.item.valor;
        }

        // Letras sem valor viram controles deslizantes.
        const letras = new Set();
        for (const linha of this.linhas) {
            if (linha.item) for (const letra of linha.item.parametros) if (!(letra in fixos)) letras.add(letra);
        }
        this.montarControles([...letras].sort());

        const valores = { ...fixos };
        for (const letra of letras) valores[letra] = this.controles[letra].valor;

        const itens = this.linhas
            .map((linha, indice) => linha.item && linha.item.tipo !== 'parametro'
                ? { ...linha.item, cor: linha.cor, visivel: linha.visivel, indice }
                : null)
            .filter(Boolean);
        this.plano.mostrar(itens, valores);
        this.escreverInformacoes();
        this.salvar();
    }

    /** Texto embaixo de cada linha: erro, ou o que o gráfico mostra (zeros, vértice...). */
    escreverInformacoes() {
        const nomes = this.plano.nomesDosEixos();
        this.linhas.forEach((linha, indice) => {
            linha.info.classList.toggle('erro', Boolean(linha.erro));
            if (linha.erro) {
                linha.info.textContent = linha.erro;
                return;
            }
            const item = linha.item;
            if (!item) {
                linha.info.textContent = '';
                return;
            }
            linha.info.innerHTML = this.descrever(item, indice, nomes);
        });
    }

    descrever(item, indice, nomes) {
        const P = AnaliseDeFuncao;
        const env = this.plano.ambiente(0);
        const n = P.numero;
        if (item.tipo === 'parametro') return `Valor fixo: ${item.nome} = ${n(item.valor)}`;
        if (item.tipo === 'pontos') {
            return item.lista.map((p) => `${p.nome || 'Ponto'} ${P.ponto(p.x(env), p.y(env))}`).join(' · ');
        }
        if (item.tipo === 'poligono') {
            const v = item.lista.map((p) => ({ x: p.x(env), y: p.y(env) }));
            let area = 0;
            let perimetro = 0;
            v.forEach((a, i) => {
                const b = v[(i + 1) % v.length];
                area += a.x * b.y - b.x * a.y;
                perimetro += Math.hypot(b.x - a.x, b.y - a.y);
            });
            return `Polígono de ${v.length} lados · Área = ${n(Math.abs(area) / 2)} · Perímetro = ${n(perimetro)}`;
        }
        if (item.tipo === 'vertical') return `Reta vertical em x = ${n(item.valor(env))}`;
        const borda = (estrita) => (estrita ? 'linha tracejada: a borda não entra' : 'linha cheia: a borda entra');
        if (item.tipo === 'regiao') {
            const lado = item.sinal.startsWith('>') ? 'acima' : 'abaixo';
            return `Região pintada: ${lado} da curva (${borda(item.estrita)})`;
        }
        if (item.tipo === 'regiaoVertical') {
            const lado = item.sinal.startsWith('<') ? 'à esquerda' : 'à direita';
            return `Região pintada: ${lado} de x = ${n(item.valor(env))} (${borda(item.estrita)})`;
        }
        if (item.tipo === 'regiaoImplicita') return `Região pintada onde a inequação é verdadeira (${borda(item.estrita)})`;
        if (item.tipo === 'implicita') return 'Curva com todos os pontos (x; y) que deixam a equação verdadeira';

        // Função: pontos importantes que estão na tela.
        const meus = this.plano.notaveis.filter((p) => p.indice === indice);
        const partes = [];
        const zeros = meus.filter((p) => p.rotulo === 'zero');
        if (zeros.length) {
            partes.push(`${zeros.length === 1 ? 'Zero' : 'Zeros'}: ${zeros.map((p) => `${nomes.x} = ${n(p.x)}`).join('; ')}`);
        }
        const corte = meus.find((p) => p.rotulo.startsWith('corta'));
        if (corte) partes.push(`Corta o eixo ${nomes.y} em ${P.ponto(corte.x, corte.y)}`);
        else if (zeros.some((p) => Math.abs(p.x) < 1e-9)) partes.push(`Passa pela origem (0; 0)`);
        for (const tipo of ['máximo', 'mínimo']) {
            const lista = meus.filter((p) => p.rotulo === tipo);
            if (lista.length) {
                const nome = tipo === 'máximo' ? (lista.length > 1 ? 'Máximos' : 'Máximo') : (lista.length > 1 ? 'Mínimos' : 'Mínimo');
                partes.push(`${nome}: ${lista.slice(0, 4).map((p) => P.ponto(p.x, p.y)).join('; ')}${lista.length > 4 ? '…' : ''}`);
            }
        }
        const cruzamentos = this.plano.notaveis.filter((p) => p.rotulo === 'cruzamento' && p.pares && p.pares.includes(indice));
        if (cruzamentos.length) partes.push(`Cruza outra curva em ${cruzamentos.slice(0, 4).map((p) => P.ponto(p.x, p.y)).join('; ')}`);
        if (!partes.length) return 'Toque na curva para ver as coordenadas.';
        return partes.join(' · ');
    }

    /* ---------- Controles deslizantes ---------- */

    montarControles(letras) {
        for (const letra of letras) {
            if (!this.controles[letra]) this.controles[letra] = { valor: 1, min: -10, max: 10 };
        }
        const chave = letras.join(',');
        if (chave === this.chaveControles) {
            this.areaControles.hidden = !letras.length;
            return;
        }
        this.chaveControles = chave;
        this.pararAnimacao();
        this.areaControles.hidden = !letras.length;
        this.areaControles.innerHTML = letras.length
            ? '<p class="controles-titulo">Controles: arraste para ver o gráfico mudar</p>'
            : '';
        for (const letra of letras) {
            const controle = this.controles[letra];
            const caixa = document.createElement('div');
            caixa.className = 'controle';
            caixa.innerHTML = `
                <label class="controle-nome" for="controle-${letra}"><em>${letra}</em> = <output>${AnaliseDeFuncao.numero(controle.valor)}</output></label>
                <button type="button" class="controle-animar" aria-pressed="false" title="Animar ${letra}" aria-label="Animar ${letra}">▶</button>
                <input class="controle-minimo" type="number" step="any" value="${controle.min}" aria-label="Menor valor de ${letra}">
                <input id="controle-${letra}" class="controle-barra" type="range" min="${controle.min}" max="${controle.max}" step="any" value="${controle.valor}">
                <input class="controle-maximo" type="number" step="any" value="${controle.max}" aria-label="Maior valor de ${letra}">`;
            const barra = caixa.querySelector('.controle-barra');
            const saida = caixa.querySelector('output');
            const aplicar = (valor) => {
                // De −10 a 10 anda de 0,1 em 0,1; num intervalo menor, anda mais fino.
                const passo = 10 ** Math.floor(Math.log10(controle.max - controle.min)) / 100;
                controle.valor = Math.round(valor / passo) * passo;
                barra.value = controle.valor;
                saida.textContent = AnaliseDeFuncao.numero(controle.valor);
                this.redesenharComControles();
            };
            controle.aplicar = aplicar;
            barra.addEventListener('input', () => aplicar(Number(barra.value)));
            const limites = () => {
                const min = Number(caixa.querySelector('.controle-minimo').value);
                const max = Number(caixa.querySelector('.controle-maximo').value);
                if (!isFinite(min) || !isFinite(max) || min >= max) return;
                controle.min = min;
                controle.max = max;
                barra.min = min;
                barra.max = max;
                aplicar(Math.min(max, Math.max(min, controle.valor)));
            };
            caixa.querySelector('.controle-minimo').addEventListener('change', limites);
            caixa.querySelector('.controle-maximo').addEventListener('change', limites);
            caixa.querySelector('.controle-animar').addEventListener('click', (evento) => this.animar(letra, evento.currentTarget));
            this.areaControles.append(caixa);
        }
    }

    redesenharComControles() {
        const valores = { ...this.plano.parametros };
        for (const [letra, controle] of Object.entries(this.controles)) if (letra in valores) valores[letra] = controle.valor;
        this.plano.parametros = valores;
        this.plano.marcado = null;
        this.plano.pedirDesenho(true);
        this.escreverInformacoes();
        this.salvar();
    }

    /** ▶ faz a letra ir e voltar entre o menor e o maior valor. */
    animar(letra, botao) {
        const mesma = this.animando && this.animando.letra === letra;
        this.pararAnimacao();
        if (mesma) return;
        const controle = this.controles[letra];
        botao.setAttribute('aria-pressed', 'true');
        botao.textContent = '❚❚';
        let sentido = 1;
        let antes = performance.now();
        const passo = (agora) => {
            const tempo = (agora - antes) / 1000;
            antes = agora;
            // Vai de uma ponta à outra em 4 segundos.
            let valor = controle.valor + sentido * tempo * (controle.max - controle.min) / 4;
            if (valor >= controle.max) {
                valor = controle.max;
                sentido = -1;
            } else if (valor <= controle.min) {
                valor = controle.min;
                sentido = 1;
            }
            controle.aplicar(valor);
            this.animando.quadro = requestAnimationFrame(passo);
        };
        this.animando = { letra, botao, quadro: requestAnimationFrame(passo) };
    }

    pararAnimacao() {
        if (!this.animando) return;
        cancelAnimationFrame(this.animando.quadro);
        this.animando.botao.setAttribute('aria-pressed', 'false');
        this.animando.botao.textContent = '▶';
        this.animando = null;
    }

    /* ---------- Exemplos e teclado ---------- */

    montarExemplos() {
        const area = this.raiz.querySelector('#exemplos-funcoes');
        area.innerHTML = AbaFuncoes.EXEMPLOS
            .map((exemplo, i) => `<button type="button" data-exemplo="${i}" title="${Formatador.escapar(exemplo.texto)}">${Formatador.escapar(exemplo.nome)}</button>`)
            .join('');
        area.addEventListener('click', (evento) => {
            const botao = evento.target.closest('[data-exemplo]');
            if (!botao) return;
            const exemplo = AbaFuncoes.EXEMPLOS[Number(botao.dataset.exemplo)];
            const vazia = this.linhas.find((linha) => !linha.texto.trim());
            const linha = vazia || this.adicionarLinha('', true, false);
            linha.campo.value = exemplo.texto;
            linha.texto = exemplo.texto;
            this.atualizar();
            linha.campo.focus();
        });
    }

    montarTeclado() {
        const teclado = this.raiz.querySelector('#teclado-funcoes');
        teclado.innerHTML = AbaFuncoes.TECLAS
            .map(([rotulo, texto]) => `<button type="button" data-texto="${Formatador.escapar(texto)}">${Formatador.escapar(rotulo)}</button>`)
            .join('') + '<button type="button" data-apagar aria-label="Apagar">⌫</button>';
        // Clicar na tecla não tira o cursor da linha.
        teclado.addEventListener('mousedown', (evento) => evento.preventDefault());
        teclado.addEventListener('click', (evento) => {
            const botao = evento.target.closest('button');
            if (!botao) return;
            const campo = this.ultimoCampo || this.linhas[this.linhas.length - 1].campo;
            campo.focus();
            const inicio = campo.selectionStart ?? campo.value.length;
            const fim = campo.selectionEnd ?? campo.value.length;
            if (botao.hasAttribute('data-apagar')) {
                if (inicio === fim && inicio > 0) campo.setRangeText('', inicio - 1, fim, 'end');
                else campo.setRangeText('', inicio, fim, 'end');
            } else {
                const texto = botao.dataset.texto;
                campo.setRangeText(texto, inicio, fim, 'end');
            }
            campo.dispatchEvent(new Event('input'));
        });
    }

    /* ---------- Guardar e baixar ---------- */

    salvar() {
        const controles = {};
        for (const [letra, c] of Object.entries(this.controles)) controles[letra] = { valor: c.valor, min: c.min, max: c.max };
        this.armazenamento.gravar({
            linhas: this.linhas.map((linha) => ({ texto: linha.texto, visivel: linha.visivel })),
            controles,
        });
    }

    /* ---------- Exportar ---------- */

    static OPCOES_EXPORTAR = [
        { id: 'png', nome: 'Imagem PNG', detalhe: 'Para enviar ou colocar no trabalho' },
        { id: 'png-alta', nome: 'PNG em alta resolução', detalhe: 'Para imprimir ou projetar em slides' },
        { id: 'copiar', nome: 'Copiar imagem', detalhe: 'Para colar no Word, Docs ou WhatsApp' },
        { id: 'pdf', nome: 'Imprimir ou salvar em PDF', detalhe: 'Abre a janela de impressão' },
    ];

    /** Legenda da imagem: as linhas visíveis que viraram desenho, com a cor de cada uma. */
    legenda() {
        return this.linhas
            .filter((linha) => linha.item && linha.visivel && linha.item.tipo !== 'parametro')
            .map((linha) => ({ cor: linha.cor, texto: linha.texto.trim() }))
            .concat(Object.entries(this.plano.parametros)
                .filter(([letra]) => this.controles[letra])
                .map(([letra, valor]) => ({ cor: '#898989', texto: `${letra} = ${AnaliseDeFuncao.numero(valor)}` })));
    }

    montarExportar() {
        Exportador.menu(this.raiz.querySelector('#exportar-funcoes'), AbaFuncoes.OPCOES_EXPORTAR, async (opcao) => {
            const legenda = this.legenda();
            if (!legenda.length) throw new ErroEntrada('Escreva pelo menos uma função para exportar o gráfico.');
            const tela = this.plano.exportar(opcao === 'png-alta' ? 4 : 2, legenda);
            if (opcao === 'copiar') {
                return (await Exportador.copiar(tela))
                    ? 'Imagem copiada. Agora é só colar (Ctrl + V).'
                    : 'Este navegador não deixa copiar imagens. Use "Imagem PNG".';
            }
            const endereco = tela.toDataURL('image/png');
            if (opcao === 'pdf') {
                Exportador.imprimir(endereco, 'Gráfico · QuantixLab');
                return 'Na janela de impressão, escolha "Salvar como PDF" para ter o arquivo.';
            }
            Exportador.baixar(endereco, opcao === 'png-alta' ? 'grafico-quantixlab-alta.png' : 'grafico-quantixlab.png');
            return 'Imagem baixada.';
        });
    }
}
