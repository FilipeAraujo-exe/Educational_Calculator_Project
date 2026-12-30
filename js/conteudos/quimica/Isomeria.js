/**
 * Química orgânica: isomeria plana a partir da fórmula molecular.
 * Lista isômeros de alcanos (todos, de C₄ a C₈), hidrocarbonetos insaturados, álcoois e éteres,
 * aldeídos e cetonas, ácidos e ésteres, e diz o tipo de isomeria (função, posição, cadeia, metameria)
 * e onde há isomeria geométrica (cis-trans).
 */
class Isomeria extends Conteudo {
    constructor() {
        super({
            id: 'isomeria',
            area: 'quimica',
            nivel: 3,
            nome: 'Isomeria (isômeros de uma fórmula molecular)',
            descricao: 'Lista os isômeros de uma fórmula molecular com nome oficial e função, e classifica a isomeria: de função, de posição, de cadeia, metameria e geométrica (cis-trans).',
            dica: 'Use fórmulas com C, H e O, como C4H10 (alcanos), C4H8 (alcenos e ciclanos), C3H8O (álcoois e éteres), C4H8O (aldeídos e cetonas) ou C3H6O2 (ácidos e ésteres).',
            campos: [Campo.texto('formula', 'Fórmula molecular', 'C4H10O')],
        });
    }

    formulas() {
        return [
            'Isômeros: mesma fórmula molecular, estruturas diferentes',
            'De função: funções diferentes (álcool × éter; aldeído × cetona; ácido × éster)',
            'De posição: mesma função e cadeia, grupo ou insaturação em outro carbono',
            'De cadeia: cadeias diferentes (normal × ramificada; aberta × fechada)',
            'Metameria (compensação): o heteroátomo muda de posição (éteres, ésteres)',
            'Geométrica (cis-trans): dupla com dois grupos diferentes em cada carbono dela',
        ];
    }

    nomeDe(conteudo, valores) {
        try {
            const r = conteudo.calcular(valores);
            return r.resposta.match(/<mark>(.*?)<\/mark>/)[1];
        } catch (erro) {
            if (erro instanceof ErroEntrada) return null;
            throw erro;
        }
    }

    organica(funcao, n, pos = 1, ramos = '', pos2 = 3) {
        this.org = this.org || new Organica();
        return this.nomeDe(this.org, { funcao, n: String(n), pos: String(pos), pos2: String(pos2), ramos });
    }

    /** Todos os alcanos CₙH₂ₙ₊₂ (isômeros de cadeia), sem repetir estrutura. */
    alcanos(n) {
        const estruturas = new Map();
        for (let m = n; m >= 3; m--) {
            const resto = n - m;
            const particoes = [];
            const gerar = (falta, max, atual) => {
                if (!falta) return particoes.push([...atual]);
                for (let k = Math.min(max, falta, 4); k >= 1; k--) gerar(falta - k, k, [...atual, k]);
            };
            gerar(resto, 4, []);
            for (const partes of particoes) {
                const posicoes = [];
                const escolher = (i, inicio, atual) => {
                    if (i === partes.length) return posicoes.push([...atual]);
                    for (let p = (i > 0 && partes[i] === partes[i - 1] ? inicio : 2); p <= m - 1; p++) escolher(i + 1, p, [...atual, p]);
                };
                if (!partes.length) posicoes.push([]);
                else escolher(0, 2, []);
                for (const pos of posicoes) {
                    // Monta a árvore de carbonos.
                    const viz = Array.from({ length: m }, (_, i) => [i - 1, i + 1].filter((j) => j >= 0 && j < m));
                    let ok = true;
                    partes.forEach((k, idx) => {
                        let anterior = pos[idx] - 1;
                        for (let c = 0; c < k; c++) {
                            const novo = viz.length;
                            viz.push([anterior]);
                            viz[anterior].push(novo);
                            anterior = novo;
                        }
                    });
                    if (viz.some((v) => v.length > 4)) ok = false;
                    if (!ok || Isomeria.diametro(viz) !== m) continue;
                    const chave = Isomeria.canonica(viz);
                    const ramos = partes.map((k, i) => `${pos[i]}-${['', 'metil', 'etil', 'propil', 'butil'][k]}`).join('; ');
                    const nome = this.organica('alcano', m, 1, ramos);
                    if (!nome) continue;
                    const atual = estruturas.get(chave);
                    const numeros = (t) => (t.match(/\d+/g) || []).map(Number);
                    const melhor = !atual || partes.length > atual.n || (partes.length === atual.n && Organica.menor(numeros(nome), numeros(atual.nome)) < 0);
                    if (melhor) estruturas.set(chave, { nome, n: partes.length, normal: !partes.length });
                }
            }
        }
        return [...estruturas.values()];
    }

    static diametro(viz) {
        const longe = (inicio) => {
            const dist = Array(viz.length).fill(-1);
            dist[inicio] = 0;
            const fila = [inicio];
            while (fila.length) {
                const v = fila.shift();
                for (const w of viz[v]) if (dist[w] < 0) { dist[w] = dist[v] + 1; fila.push(w); }
            }
            const max = Math.max(...dist);
            return [dist.indexOf(max), max];
        };
        const [a] = longe(0);
        return longe(a)[1] + 1;
    }

    /** Forma canônica de uma árvore (para saber se duas estruturas são a mesma). */
    static canonica(viz) {
        let folhas = viz.map((v, i) => i).filter((i) => viz[i].length <= 1);
        const grau = viz.map((v) => v.length);
        let restantes = viz.length;
        const removido = Array(viz.length).fill(false);
        while (restantes > 2) {
            const novas = [];
            for (const f of folhas) {
                removido[f] = true;
                restantes--;
                for (const w of viz[f]) if (!removido[w] && --grau[w] === 1) novas.push(w);
            }
            folhas = novas;
        }
        const centros = viz.map((v, i) => i).filter((i) => !removido[i]);
        const codigo = (v, pai) => `(${viz[v].filter((w) => w !== pai).map((w) => codigo(w, v)).sort().join('')})`;
        return centros.map((c) => codigo(c, -1)).sort()[0];
    }

    calcular(valores) {
        const contagem = FormulaQuimica.contar(valores.formula);
        if ([...contagem.keys()].some((e) => !['C', 'H', 'O'].includes(e))) throw new ErroEntrada('Use só C, H e O (ex.: C4H10O).');
        const n = contagem.get('C') || 0;
        const h = contagem.get('H') || 0;
        const o = contagem.get('O') || 0;
        if (n < 1 || n > 8) throw new ErroEntrada('Use de 1 a 8 carbonos.');
        const lista = [];
        const add = (funcao, nome, grupo) => { if (nome && !lista.some((x) => x.nome === nome)) lista.push({ funcao, nome, grupo }); };
        const ramificados = (funcao, ini, fim, extra = {}) => {
            for (let p = ini; p <= fim; p++) add(funcao, this.organica(extra.fn || funcao, n - 1, extra.pos ?? 1, `${p}-metil`), 'ramificada');
        };
        const tipos = new Set();
        const geometricos = [];
        let familia;

        if (o === 0 && h === 2 * n + 2) {
            familia = 'alcano';
            if (n < 4) add('alcano', this.organica('alcano', n), 'normal');
            else for (const x of this.alcanos(n)) add('alcano', x.nome, x.normal ? 'normal' : 'ramificada');
            if (lista.length > 1) tipos.add('de cadeia (cadeia normal × ramificada)');
        } else if (o === 0 && h === 2 * n) {
            familia = 'alceno ou ciclano';
            if (n < 2) throw new ErroEntrada('Não existe hidrocarboneto CH₂ estável.');
            for (let p = 1; p <= Math.floor(n / 2); p++) {
                add('alceno', this.organica('alceno', n, p), 'normal');
                if (p >= 2) geometricos.push(this.organica('alceno', n, p));
            }
            if (n >= 4) for (let p = 1; p <= n - 2; p++) for (let q = 1; q <= n - 1; q++) add('alceno', this.organica('alceno', n - 1, p, `${q}-metil`), 'ramificada');
            if (n >= 3) add('ciclano', this.organica('ciclano', n), 'fechada');
            if (n >= 4) add('ciclano', this.organica('ciclano', n - 1, 1, '1-metil'), 'fechada');
            if (lista.filter((x) => x.funcao === 'alceno' && x.grupo === 'normal').length > 1) tipos.add('de posição (a dupla muda de carbono)');
            if (lista.some((x) => x.grupo !== 'normal')) tipos.add('de cadeia (normal × ramificada; aberta × fechada)');
        } else if (o === 0 && h === 2 * n - 2) {
            familia = 'alcino ou alcadieno';
            if (n < 2) throw new ErroEntrada('Fórmula impossível.');
            for (let p = 1; p <= Math.floor(n / 2); p++) add('alcino', this.organica('alcino', n, p), 'normal');
            for (let a = 1; a <= n - 2; a++) for (let b = a + 1; b <= n - 1; b++) add('alcadieno', this.organica('alcadieno', n, a, '', b), 'normal');
            tipos.add('de função (alcino × alcadieno)');
            if (lista.filter((x) => x.funcao === 'alcino').length > 1) tipos.add('de posição (a tripla ou as duplas mudam de carbono)');
        } else if (o === 1 && h === 2 * n + 2) {
            familia = 'álcool ou éter';
            for (let p = 1; p <= Math.ceil(n / 2); p++) add('álcool', this.organica('alcool', n, p), 'normal');
            if (n >= 4) for (let q = 2; q <= Math.ceil((n - 1) / 2); q++) for (let p = 1; p <= n - 1; p++) add('álcool', this.organica('alcool', n - 1, p, `${q}-metil`), 'ramificada');
            this.fun = this.fun || new FuncoesOrganicas();
            for (let a = 1; a <= Math.floor(n / 2); a++) add('éter', this.nomeDe(this.fun, { funcao: 'eter', n1: String(a), n2: String(n - a), n3: '0', arom: 'benzeno' }), 'éter');
            if (lista.some((x) => x.funcao === 'éter')) tipos.add('de função (álcool × éter)');
            if (lista.filter((x) => x.funcao === 'álcool' && x.grupo === 'normal').length > 1) tipos.add('de posição (o −OH muda de carbono)');
            if (lista.some((x) => x.grupo === 'ramificada')) tipos.add('de cadeia (normal × ramificada)');
            if (lista.filter((x) => x.funcao === 'éter').length > 1) tipos.add('metameria ou compensação (o O muda de lugar entre os carbonos dos éteres)');
        } else if (o === 1 && h === 2 * n) {
            familia = 'aldeído ou cetona';
            add('aldeído', this.organica('aldeido', n), 'normal');
            if (n >= 4) ramificados('aldeído', 2, n - 2, { fn: 'aldeido' });
            for (let p = 2; p <= Math.ceil(n / 2); p++) if (p < n) add('cetona', this.organica('cetona', n, p), 'normal');
            if (n >= 5) for (let p = 2; p <= n - 2; p++) for (let q = 2; q <= n - 2; q++) add('cetona', this.organica('cetona', n - 1, p, `${q}-metil`), 'ramificada');
            if (lista.some((x) => x.funcao === 'cetona')) tipos.add('de função (aldeído × cetona)');
            if (lista.filter((x) => x.funcao === 'cetona' && x.grupo === 'normal').length > 1) tipos.add('de posição (o C=O muda de carbono)');
            if (lista.some((x) => x.grupo === 'ramificada')) tipos.add('de cadeia (normal × ramificada)');
        } else if (o === 2 && h === 2 * n) {
            familia = 'ácido carboxílico ou éster';
            add('ácido carboxílico', this.organica('acido', n), 'normal');
            if (n >= 4) ramificados('ácido carboxílico', 2, n - 2, { fn: 'acido' });
            this.fun = this.fun || new FuncoesOrganicas();
            for (let a = 1; a <= n - 1; a++) add('éster', this.nomeDe(this.fun, { funcao: 'ester', n1: String(a), n2: String(n - a), n3: '0', arom: 'benzeno' }), 'éster');
            if (lista.some((x) => x.funcao === 'éster')) tipos.add('de função (ácido carboxílico × éster)');
            if (lista.filter((x) => x.funcao === 'éster').length > 1) tipos.add('metameria ou compensação (entre os ésteres)');
            if (lista.some((x) => x.grupo === 'ramificada')) tipos.add('de cadeia (normal × ramificada)');
        } else {
            throw new ErroEntrada('Fórmula fora dos casos desta calculadora. Use CₙH₂ₙ₊₂, CₙH₂ₙ, CₙH₂ₙ₋₂, CₙH₂ₙ₊₂O, CₙH₂ₙO ou CₙH₂ₙO₂.');
        }

        const linhas = lista.map((x) => `<span>${x.nome} (${x.funcao}${x.grupo === 'ramificada' ? ', cadeia ramificada' : x.grupo === 'fechada' ? ', cadeia fechada' : ''})</span>`);
        const resultado = new Resultado()
            .passo(`${FormulaQuimica.html(valores.formula)}: fórmula geral de ${familia}`)
            .passo(`Isômeros encontrados (${lista.length}):<div class="tabela">${linhas.join('')}</div>`);
        if (tipos.size) resultado.passo(`Tipos de isomeria plana: ${[...tipos].join('; ')}`);
        const cis = geometricos.filter(Boolean);
        if (cis.length) resultado.passo(`Isomeria geométrica (cis-trans): ${cis.join(', ')} ${cis.length > 1 ? 'têm' : 'tem'} as formas cis e trans`);
        if (familia === 'alcano') resultado.passo('Para os alcanos, a lista está completa (todos os isômeros de cadeia).', null);
        else resultado.passo('A lista traz as cadeias normais e as com uma ramificação metil; com mais carbonos existem outros isômeros ramificados. Isomeria óptica (carbono quiral) não entra aqui.', null);
        return resultado.definirResposta(`<mark>${lista.length}</mark> isômero${lista.length > 1 ? 's' : ''}: ${lista.slice(0, 6).map((x) => x.nome).join(', ')}${lista.length > 6 ? ', …' : ''}`);
    }
}
