/**
 * Aba "Dados" da calculadora de gráficos: o aluno digita (ou cola da planilha)
 * uma tabela e escolhe o gráfico: colunas, barras, linhas, setores (pizza),
 * histograma ou dispersão. Embaixo aparecem as medidas: total, média, mediana,
 * moda, maior, menor e amplitude (e a reta de tendência na dispersão).
 */
class AbaDados {
    static TIPOS = {
        colunas: { nome: 'Colunas', colunas: ['Categoria', 'Valor'] },
        barras: { nome: 'Barras', colunas: ['Categoria', 'Valor'] },
        linhas: { nome: 'Linhas', colunas: ['Categoria', 'Valor'] },
        setores: { nome: 'Setores (pizza)', colunas: ['Categoria', 'Valor'] },
        histograma: { nome: 'Histograma', colunas: null },
        dispersao: { nome: 'Dispersão', colunas: ['x', 'y'] },
    };

    static LINHAS_INICIAIS = 4;

    constructor(raiz, armazenamento) {
        this.raiz = raiz;
        this.armazenamento = armazenamento;
        this.tipo = 'colunas';
        this.tabela = raiz.querySelector('#tabela-dados tbody');
        this.cabecalho = raiz.querySelector('#tabela-dados thead');
        this.saida = raiz.querySelector('#grafico-dados');
        this.medidas = raiz.querySelector('#medidas-dados');
        this.aviso = raiz.querySelector('#aviso-dados');
        this.titulo = raiz.querySelector('#titulo-dados');
        this.listaHistograma = raiz.querySelector('#valores-histograma');
        this.larguraClasse = raiz.querySelector('#largura-classe');
    }

    iniciar() {
        const salvo = this.armazenamento.ler();
        if (salvo.tipo in AbaDados.TIPOS) this.tipo = salvo.tipo;
        this.titulo.value = salvo.titulo || '';
        this.listaHistograma.value = salvo.histograma || '';
        this.larguraClasse.value = salvo.largura || '';
        this.linhasSalvas = salvo.linhas || {};

        const tipos = this.raiz.querySelector('#tipos-dados');
        tipos.innerHTML = Object.entries(AbaDados.TIPOS)
            .map(([id, tipo]) => `<button type="button" data-tipo="${id}" aria-pressed="false">${tipo.nome}</button>`)
            .join('');
        tipos.addEventListener('click', (evento) => {
            const botao = evento.target.closest('[data-tipo]');
            if (!botao) return;
            this.guardarLinhas();
            this.tipo = botao.dataset.tipo;
            this.montar();
        });

        this.raiz.querySelector('#adicionar-dado').addEventListener('click', () => {
            this.adicionarLinha(['', '']).querySelector('input').focus();
        });
        this.raiz.querySelector('#limpar-dados').addEventListener('click', () => {
            this.linhasSalvas[this.chaveDasLinhas()] = [];
            this.listaHistograma.value = '';
            this.larguraClasse.value = '';
            this.titulo.value = '';
            this.montar();
        });
        this.tabela.addEventListener('input', () => this.desenhar());
        this.tabela.addEventListener('paste', (evento) => this.colar(evento));
        this.tabela.addEventListener('click', (evento) => {
            const botao = evento.target.closest('.apagar-dado');
            if (!botao) return;
            botao.closest('tr').remove();
            if (!this.tabela.rows.length) this.adicionarLinha(['', '']);
            this.desenhar();
        });
        this.montarExportar();
        // Redesenha quando a tela muda de largura (girar o celular, abrir a aba).
        // Redesenha no próximo quadro (e não dentro do aviso de tamanho) quando a largura do quadro muda.
        new ResizeObserver(() => requestAnimationFrame(() => {
            const caixa = this.saida.clientWidth - 32;
            if (caixa > 0 && GraficoDeDados.larguraPara(caixa) !== this.larguraDesenhada) this.desenhar();
        })).observe(this.saida);
        for (const campo of [this.titulo, this.listaHistograma, this.larguraClasse]) {
            campo.addEventListener('input', () => this.desenhar());
        }
        this.montar();
    }

    /** Dispersão guarda pares (x; y); os outros tipos guardam categorias. */
    chaveDasLinhas() {
        return this.tipo === 'dispersao' ? 'pares' : 'categorias';
    }

    guardarLinhas() {
        if (this.tipo === 'histograma') return;
        this.linhasSalvas[this.chaveDasLinhas()] = this.lerLinhas();
    }

    montar() {
        for (const botao of this.raiz.querySelectorAll('[data-tipo]')) {
            botao.setAttribute('aria-pressed', String(botao.dataset.tipo === this.tipo));
        }
        const tipo = AbaDados.TIPOS[this.tipo];
        const histograma = this.tipo === 'histograma';
        this.raiz.querySelector('#entrada-tabela').hidden = histograma;
        this.raiz.querySelector('#entrada-histograma').hidden = !histograma;
        if (!histograma) {
            this.cabecalho.innerHTML = `<tr><th scope="col">${tipo.colunas[0]}</th><th scope="col">${tipo.colunas[1]}</th><th><span class="sr-only">Apagar</span></th></tr>`;
            this.tabela.innerHTML = '';
            const linhas = this.linhasSalvas[this.chaveDasLinhas()] || [];
            for (const linha of linhas) this.adicionarLinha(linha);
            while (this.tabela.rows.length < AbaDados.LINHAS_INICIAIS) this.adicionarLinha(['', '']);
        }
        this.desenhar();
    }

    adicionarLinha([a, b]) {
        const tipo = AbaDados.TIPOS[this.tipo];
        const linha = document.createElement('tr');
        const numerico = this.tipo === 'dispersao';
        linha.innerHTML = `
            <td><input type="text" ${numerico ? 'inputmode="decimal"' : ''} aria-label="${tipo.colunas[0]}"></td>
            <td><input type="text" inputmode="decimal" aria-label="${tipo.colunas[1]}"></td>
            <td><button type="button" class="apagar-dado" aria-label="Apagar linha" title="Apagar linha">✕</button></td>`;
        const [campoA, campoB] = linha.querySelectorAll('input');
        campoA.value = a;
        campoB.value = b;
        this.tabela.append(linha);
        return linha;
    }

    lerLinhas() {
        return [...this.tabela.rows].map((linha) => [...linha.querySelectorAll('input')].map((campo) => campo.value));
    }

    /** Colar da planilha (Excel, Google Planilhas): cada linha vira uma linha da tabela. */
    colar(evento) {
        const texto = (evento.clipboardData || window.clipboardData).getData('text');
        if (!/[\t\n]/.test(texto.trim())) return;
        evento.preventDefault();
        const linhas = texto.trim().split(/\r?\n/).map((linha) => linha.split(/\t|;(?=\s*[-\d])/).map((c) => c.trim()));
        const atual = evento.target.closest('tr');
        // Começa na linha onde o aluno colou, por cima das linhas vazias.
        let alvo = atual;
        for (const [a = '', b = ''] of linhas) {
            if (!alvo) alvo = this.adicionarLinha(['', '']);
            const [campoA, campoB] = alvo.querySelectorAll('input');
            campoA.value = a;
            campoB.value = b;
            alvo = alvo.nextElementSibling;
        }
        this.desenhar();
    }

    static numero(texto) {
        const limpo = Leitor.normalizar(String(texto).replace('%', ''));
        if (limpo === '') return null;
        const valor = Number(limpo);
        return isFinite(valor) ? valor : NaN;
    }

    /* ---------- Desenhar ---------- */

    desenhar() {
        // O desenho acompanha a largura do quadro (no celular fica mais estreito, com letras legíveis).
        const caixa = this.saida.clientWidth - 32;
        this.larguraDesenhada = GraficoDeDados.ajustarLargura(caixa > 0 ? caixa : 600);
        this.aviso.hidden = true;
        this.saida.innerHTML = '';
        this.medidas.innerHTML = '';
        try {
            if (this.tipo === 'histograma') this.desenharHistograma();
            else if (this.tipo === 'dispersao') this.desenharDispersao();
            else this.desenharCategorias();
        } catch (erro) {
            if (!(erro instanceof ErroEntrada)) throw erro;
            this.aviso.textContent = erro.message;
            this.aviso.hidden = false;
        }
        this.salvar();
    }

    comTitulo(svg) {
        const titulo = this.titulo.value.trim();
        return (titulo ? `<p class="titulo-grafico">${Formatador.escapar(titulo)}</p>` : '') + svg;
    }

    categorias() {
        const nomes = [];
        const valores = [];
        this.lerLinhas().forEach(([nome, texto], i) => {
            if (!nome.trim() && !texto.trim()) return;
            const valor = AbaDados.numero(texto);
            if (valor === null || Number.isNaN(valor)) {
                throw new ErroEntrada(`Linha ${i + 1}: o valor precisa ser um número.`);
            }
            nomes.push(Formatador.escapar(nome.trim() || `Item ${i + 1}`));
            valores.push(valor);
        });
        return { nomes, valores };
    }

    desenharCategorias() {
        const { nomes, valores } = this.categorias();
        if (!valores.length) {
            this.saida.innerHTML = '<p class="vazio-dados">Digite as categorias e os valores na tabela (ou cole da planilha) para ver o gráfico.</p>';
            return;
        }
        if (this.tipo === 'setores') {
            if (valores.some((v) => v < 0)) throw new ErroEntrada('O gráfico de setores não aceita valores negativos.');
            if (!valores.some((v) => v > 0)) throw new ErroEntrada('Pelo menos um valor precisa ser maior que zero.');
        }
        const desenhos = {
            colunas: () => GraficoDeDados.colunas(nomes, valores),
            barras: () => GraficoDeDados.barras(nomes, valores),
            linhas: () => GraficoDeDados.linhas(nomes, valores),
            setores: () => GraficoDeDados.setores(nomes, valores),
        };
        this.saida.innerHTML = this.comTitulo(desenhos[this.tipo]());

        const total = valores.reduce((a, b) => a + b, 0);
        const maior = Math.max(...valores);
        const menor = Math.min(...valores);
        const nomesCom = (valor) => nomes.filter((_, i) => valores[i] === valor).join(', ');
        const medidas = [
            ['Total', AbaDados.formatar(total)],
            ['Média', AbaDados.formatar(total / valores.length)],
            ['Mediana', AbaDados.formatar(AbaDados.mediana(valores))],
            ['Maior', `${AbaDados.formatar(maior)} (${nomesCom(maior)})`],
            ['Menor', `${AbaDados.formatar(menor)} (${nomesCom(menor)})`],
            ['Amplitude', AbaDados.formatar(maior - menor)],
        ];
        this.escreverMedidas(medidas);
    }

    /** Números soltos para o histograma: "12 15 18; 20,5" (espaço, ponto e vírgula ou linha). */
    valoresDoHistograma() {
        const pedacos = this.listaHistograma.value.split(/[\s;]+/).filter(Boolean);
        return pedacos.map((pedaco) => {
            const valor = AbaDados.numero(pedaco);
            if (valor === null || Number.isNaN(valor)) throw new ErroEntrada(`"${pedaco}" não é um número.`);
            return valor;
        });
    }

    desenharHistograma() {
        const valores = this.valoresDoHistograma();
        if (valores.length < 2) {
            this.saida.innerHTML = '<p class="vazio-dados">Digite pelo menos dois números (separados por espaço) para montar as classes do histograma.</p>';
            return;
        }
        const menor = Math.min(...valores);
        const maior = Math.max(...valores);
        let largura = AbaDados.numero(this.larguraClasse.value);
        if (largura !== null && !(largura > 0)) throw new ErroEntrada('A largura da classe precisa ser maior que zero.');
        if (largura === null) {
            // Regra de Sturges: k ≈ 1 + 3,3·log n classes, com largura "redonda".
            const classes = Math.max(1, Math.round(1 + 3.3 * Math.log10(valores.length)));
            largura = GraficosEstatisticos.passoDaEscala(((maior - menor) || 1) * 5 / classes);
        }
        const inicio = Math.floor(menor / largura) * largura;
        const limites = [inicio];
        while (limites[limites.length - 1] <= maior) limites.push(Math.round((limites[limites.length - 1] + largura) * 1e9) / 1e9);
        if (limites.length > 41) throw new ErroEntrada('Classes demais: aumente a largura da classe.');
        const frequencias = new Array(limites.length - 1).fill(0);
        for (const valor of valores) {
            const i = Math.min(Math.floor((valor - inicio) / largura + 1e-9), frequencias.length - 1);
            frequencias[i]++;
        }
        this.saida.innerHTML = this.comTitulo(GraficoDeDados.histograma(limites, frequencias));

        const tabela = frequencias
            .map((f, i) => `${AbaDados.formatar(limites[i])} ⊢ ${AbaDados.formatar(limites[i + 1])}: ${f}`)
            .join(' · ');
        this.escreverMedidas([
            ['Quantidade de dados', String(valores.length)],
            ['Largura da classe', AbaDados.formatar(largura)],
            ['Frequência de cada classe', tabela],
            ...AbaDados.medidasDeLista(valores),
        ]);
    }

    desenharDispersao() {
        const pares = [];
        this.lerLinhas().forEach(([a, b], i) => {
            if (!a.trim() && !b.trim()) return;
            const x = AbaDados.numero(a);
            const y = AbaDados.numero(b);
            if (x === null || y === null || Number.isNaN(x) || Number.isNaN(y)) {
                throw new ErroEntrada(`Linha ${i + 1}: x e y precisam ser números.`);
            }
            pares.push([x, y]);
        });
        if (!pares.length) {
            this.saida.innerHTML = '<p class="vazio-dados">Digite os pares (x; y) na tabela (ou cole da planilha) para ver os pontos.</p>';
            return;
        }
        const reta = pares.length >= 2 ? AbaDados.retaDeTendencia(pares) : null;
        this.saida.innerHTML = this.comTitulo(GraficoDeDados.dispersao(pares, reta));
        const medidas = [['Quantidade de pontos', String(pares.length)]];
        if (reta) {
            const sinal = reta.b < 0 ? '−' : '+';
            medidas.push(['Reta de tendência', `y = ${AbaDados.formatar(reta.a)}x ${sinal} ${AbaDados.formatar(Math.abs(reta.b))}`]);
            if (isFinite(reta.r)) {
                const forca = Math.abs(reta.r) >= 0.7 ? 'forte' : Math.abs(reta.r) >= 0.3 ? 'moderada' : 'fraca';
                const sentido = reta.r > 0 ? 'positiva (quando x cresce, y tende a crescer)' : reta.r < 0 ? 'negativa (quando x cresce, y tende a diminuir)' : '';
                medidas.push(['Correlação (r)', `${AbaDados.formatar(reta.r)}: ${forca}${sentido ? `, ${sentido}` : ''}`]);
            }
        }
        medidas.push(['Média de x', AbaDados.formatar(pares.reduce((s, p) => s + p[0], 0) / pares.length)]);
        medidas.push(['Média de y', AbaDados.formatar(pares.reduce((s, p) => s + p[1], 0) / pares.length)]);
        this.escreverMedidas(medidas);
    }

    /* ---------- Contas ---------- */

    static formatar(n) {
        return AnaliseDeFuncao.numero(n);
    }

    static mediana(valores) {
        const ordem = [...valores].sort((a, b) => a - b);
        const meio = Math.floor(ordem.length / 2);
        return ordem.length % 2 ? ordem[meio] : (ordem[meio - 1] + ordem[meio]) / 2;
    }

    static modas(valores) {
        const contagem = new Map();
        for (const v of valores) contagem.set(v, (contagem.get(v) || 0) + 1);
        const maior = Math.max(...contagem.values());
        if (maior === 1) return 'não tem (nenhum valor se repete)';
        return [...contagem].filter(([, c]) => c === maior).map(([v]) => AbaDados.formatar(v)).join('; ') + ` (aparece ${maior} vezes)`;
    }

    static medidasDeLista(valores) {
        const media = valores.reduce((a, b) => a + b, 0) / valores.length;
        const variancia = valores.reduce((s, v) => s + (v - media) ** 2, 0) / valores.length;
        const menor = Math.min(...valores);
        const maior = Math.max(...valores);
        return [
            ['Média', AbaDados.formatar(media)],
            ['Mediana', AbaDados.formatar(AbaDados.mediana(valores))],
            ['Moda', AbaDados.modas(valores)],
            ['Menor e maior', `${AbaDados.formatar(menor)} e ${AbaDados.formatar(maior)}`],
            ['Amplitude', AbaDados.formatar(maior - menor)],
            ['Desvio padrão', AbaDados.formatar(Math.sqrt(variancia))],
        ];
    }

    /** Mínimos quadrados: y = a·x + b, e o coeficiente de correlação r. */
    static retaDeTendencia(pares) {
        const n = pares.length;
        const mx = pares.reduce((s, p) => s + p[0], 0) / n;
        const my = pares.reduce((s, p) => s + p[1], 0) / n;
        let sxy = 0;
        let sxx = 0;
        let syy = 0;
        for (const [x, y] of pares) {
            sxy += (x - mx) * (y - my);
            sxx += (x - mx) ** 2;
            syy += (y - my) ** 2;
        }
        if (sxx === 0) return null;
        const a = sxy / sxx;
        return { a, b: my - a * mx, r: syy === 0 ? NaN : sxy / Math.sqrt(sxx * syy) };
    }

    escreverMedidas(medidas) {
        this.medidas.innerHTML = medidas
            .map(([nome, valor]) => `<div><dt>${nome}</dt><dd>${valor}</dd></div>`)
            .join('');
    }

    /* ---------- Exportar ---------- */

    static OPCOES_EXPORTAR = [
        { id: 'png', nome: 'Imagem PNG', detalhe: 'Para enviar ou colocar no trabalho' },
        { id: 'png-alta', nome: 'PNG em alta resolução', detalhe: 'Para imprimir ou projetar em slides' },
        { id: 'svg', nome: 'SVG (vetor)', detalhe: 'Aumenta sem perder qualidade; abre no Word e no PowerPoint' },
        { id: 'copiar', nome: 'Copiar imagem', detalhe: 'Para colar no Word, Docs ou WhatsApp' },
        { id: 'pdf', nome: 'Imprimir ou salvar em PDF', detalhe: 'Abre a janela de impressão' },
        { id: 'csv', nome: 'Tabela (CSV)', detalhe: 'Os dados, para abrir no Excel ou no Planilhas' },
    ];

    /** Linhas da tabela para o CSV (com o cabeçalho), conforme o tipo de gráfico. */
    tabelaParaCsv() {
        if (this.tipo === 'histograma') {
            const valores = this.valoresDoHistograma();
            if (!valores.length) throw new ErroEntrada('Digite os dados antes de exportar a tabela.');
            return [['Dados'], ...valores.map((v) => [AbaDados.formatar(v)])];
        }
        const linhas = this.lerLinhas().filter(([a, b]) => a.trim() || b.trim());
        if (!linhas.length) throw new ErroEntrada('Preencha a tabela antes de exportar.');
        return [AbaDados.TIPOS[this.tipo].colunas, ...linhas];
    }

    montarExportar() {
        Exportador.menu(this.raiz.querySelector('#exportar-dados'), AbaDados.OPCOES_EXPORTAR, async (opcao) => {
            const titulo = this.titulo.value.trim();
            const nome = Exportador.nomeDeArquivo(titulo, `grafico-${this.tipo}`);
            if (opcao === 'csv') {
                Exportador.baixarTexto(Exportador.csv(this.tabelaParaCsv()), `${nome}.csv`, 'text/csv;charset=utf-8');
                return 'Tabela baixada.';
            }
            const svg = this.saida.querySelector('svg');
            if (!svg) throw new ErroEntrada('Preencha a tabela para aparecer o gráfico e depois exporte.');
            const completo = Exportador.svgCompleto(svg, titulo);
            if (opcao === 'svg') {
                Exportador.baixarTexto(completo.texto, `${nome}.svg`, 'image/svg+xml;charset=utf-8');
                return 'Arquivo SVG baixado.';
            }
            const montando = Exportador.svgParaTela(completo, opcao === 'png-alta' ? 4 : 2);
            if (opcao === 'copiar') {
                return (await Exportador.copiar(montando))
                    ? 'Imagem copiada. Agora é só colar (Ctrl + V).'
                    : 'Este navegador não deixa copiar imagens. Use "Imagem PNG".';
            }
            const endereco = (await montando).toDataURL('image/png');
            if (opcao === 'pdf') {
                Exportador.imprimir(endereco, titulo || 'Gráfico · QuantixLab');
                return 'Na janela de impressão, escolha "Salvar como PDF" para ter o arquivo.';
            }
            Exportador.baixar(endereco, `${nome}${opcao === 'png-alta' ? '-alta' : ''}.png`);
            return 'Imagem baixada.';
        });
    }

    salvar() {
        this.guardarLinhas();
        this.armazenamento.gravar({
            tipo: this.tipo,
            titulo: this.titulo.value,
            histograma: this.listaHistograma.value,
            largura: this.larguraClasse.value,
            linhas: this.linhasSalvas,
        });
    }
}
