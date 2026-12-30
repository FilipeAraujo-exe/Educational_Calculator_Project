/**
 * Química orgânica: funções oxigenadas e nitrogenadas com dois grupos (éter, éster, amina, amida)
 * e os aromáticos mais cobrados. Nome oficial, nome usual, fórmula e massa molar.
 */
class FuncoesOrganicas extends Conteudo {
    static RADICAL = ['met', 'et', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];

    static AROMATICOS = {
        benzeno: ['benzeno', 'C6H6', 'hidrocarboneto aromático', 'anel de 6 carbonos com 3 duplas alternadas (ressonância)'],
        tolueno: ['metilbenzeno (tolueno)', 'C7H8', 'hidrocarboneto aromático', 'benzeno com um −CH₃'],
        'o-xileno': ['1,2-dimetilbenzeno (o-xileno, orto)', 'C8H10', 'hidrocarboneto aromático', 'dois −CH₃ vizinhos (orto = 1,2)'],
        'm-xileno': ['1,3-dimetilbenzeno (m-xileno, meta)', 'C8H10', 'hidrocarboneto aromático', 'meta = posições 1,3'],
        'p-xileno': ['1,4-dimetilbenzeno (p-xileno, para)', 'C8H10', 'hidrocarboneto aromático', 'para = posições 1,4 (opostas)'],
        naftaleno: ['naftaleno (naftalina)', 'C10H8', 'hidrocarboneto aromático', 'dois anéis benzênicos unidos'],
        fenol: ['fenol (hidroxibenzeno)', 'C6H6O', 'fenol', '−OH ligado direto no anel; é levemente ácido'],
        cresol: ['2-metilfenol (o-cresol)', 'C7H8O', 'fenol', '−OH e −CH₃ vizinhos no anel'],
        'acido-benzoico': ['ácido benzoico', 'C7H6O2', 'ácido carboxílico', '−COOH ligado ao anel; conservante (E210)'],
        anilina: ['fenilamina (anilina)', 'C6H7N', 'amina', '−NH₂ ligado ao anel; base de corantes'],
        benzaldeido: ['benzaldeído', 'C7H6O', 'aldeído', '−CHO ligado ao anel; cheiro de amêndoa'],
        clorobenzeno: ['clorobenzeno', 'C6H5Cl', 'haleto orgânico', '−Cl ligado ao anel'],
        nitrobenzeno: ['nitrobenzeno', 'C6H5NO2', 'nitrocomposto', '−NO₂ ligado ao anel'],
    };

    constructor() {
        super({
            id: 'funcoes-organicas',
            area: 'quimica',
            nivel: 3,
            nome: 'Funções orgânicas: éter, éster, amina, amida e aromáticos',
            descricao: 'Nome oficial e usual, fórmula estrutural, fórmula molecular e massa molar de éteres, ésteres (com a reação de esterificação), aminas primárias, secundárias e terciárias, amidas e compostos aromáticos.',
            dica: 'Informe quantos carbonos tem cada grupo. No éster, o 1º grupo é o do ácido (conta o C do C=O) e o 2º é o do álcool. Na amina, use 0 para o grupo que não existir.',
            campos: [
                Campo.selecao('funcao', 'Função', [
                    ['eter', 'éter (R−O−R′)'],
                    ['ester', 'éster (R−COO−R′)'],
                    ['amina', 'amina (R−NH₂, R−NH−R′, …)'],
                    ['amida', 'amida (R−CONH₂)'],
                    ['aromatico', 'aromático (anel benzênico)'],
                ], 'ester'),
                Campo.numero('n1', 'Carbonos do 1º grupo', '2', { positivo: true }),
                Campo.numero('n2', 'Carbonos do 2º grupo', '2'),
                Campo.numero('n3', 'Carbonos do 3º grupo (0 = nenhum)', '0'),
                Campo.selecao('arom', 'Composto aromático', Object.entries(FuncoesOrganicas.AROMATICOS).map(([id, [nome]]) => [id, nome]), 'tolueno'),
            ],
        });
    }

    rotulos(valores) {
        const fn = valores.funcao;
        const rotulo1 = { eter: 'Carbonos do 1º grupo', ester: 'Carbonos do lado do ácido (com o C=O)', amina: 'Carbonos do 1º grupo', amida: 'Número de carbonos' }[fn] || null;
        return {
            funcao: 'Função',
            n1: rotulo1,
            n2: fn === 'eter' ? 'Carbonos do 2º grupo' : fn === 'ester' ? 'Carbonos do lado do álcool' : fn === 'amina' ? 'Carbonos do 2º grupo (0 = nenhum)' : null,
            n3: fn === 'amina' ? 'Carbonos do 3º grupo (0 = nenhum)' : null,
            arom: fn === 'aromatico' ? 'Composto aromático' : null,
        };
    }

    formulas(valores) {
        return {
            eter: ['Éter: R−O−R′', 'Oficial: (menor grupo)óxi + (maior grupo)ano. Ex.: metoxietano', 'Usual: éter + radicais + ílico. Ex.: éter dietílico'],
            ester: ['Éster: R−COO−R′', 'Nome: (ácido sem “ácido” e trocando ico por ato) de (radical)ila. Ex.: etanoato de etila', 'Esterificação: ácido + álcool ⇌ éster + água'],
            amina: ['Amina primária: R−NH₂; secundária: R−NH−R′; terciária: R−N(R′)−R″', 'Usual: radicais em ordem alfabética + amina. Ex.: etilmetilamina'],
            amida: ['Amida: R−CONH₂', 'Nome: hidrocarboneto trocando o por amida. Ex.: etanamida'],
            aromatico: ['Aromático: tem anel benzênico (C₆H₆)', 'Posições: orto (1,2), meta (1,3), para (1,4)'],
        }[valores.funcao] || [];
    }

    static esquerda(k) {
        return ['CH₃', ...Array(k - 1).fill('CH₂')].join('–');
    }

    static direita(k) {
        return [...Array(k - 1).fill('CH₂'), 'CH₃'].join('–');
    }

    static carbonos(valor, rotulo, minimo) {
        const n = Leitor.inteiro(valor, rotulo);
        if (n < minimo || n > 10) throw new ErroEntrada(`${rotulo}: use de ${minimo} a 10.`);
        return n;
    }

    calcular(valores) {
        const fn = valores.funcao;
        const R = FuncoesOrganicas.RADICAL;
        const resultado = new Resultado();
        let nome;
        let usual = '';
        let estrutura;
        let molecular;

        if (fn === 'aromatico') {
            const [n, formula, funcao, nota] = FuncoesOrganicas.AROMATICOS[valores.arom] || FuncoesOrganicas.AROMATICOS.benzeno;
            const M = FormulaQuimica.massaMolar(FormulaQuimica.contar(formula));
            resultado
                .passo(`Função: ${funcao}`)
                .passo(`Estrutura: ${nota}`)
                .passo(`Fórmula molecular: ${FormulaQuimica.html(formula)}; massa molar = ${Formatador.numero(M)} g/mol`);
            return resultado.definirResposta(`<mark>${n}</mark> &nbsp; ${FormulaQuimica.html(formula)}`);
        }

        if (fn === 'eter') {
            const a = FuncoesOrganicas.carbonos(valores.n1, 'Carbonos do 1º grupo', 1);
            const b = FuncoesOrganicas.carbonos(valores.n2, 'Carbonos do 2º grupo', 1);
            const [menor, maior] = [Math.min(a, b), Math.max(a, b)];
            nome = `${R[menor - 1]}${menor > 4 ? 'il' : ''}oxi${R[maior - 1]}ano`;
            usual = a === b ? `éter di${R[a - 1]}ílico` : `éter ${R[maior - 1]}ílico e ${R[menor - 1]}ílico`;
            estrutura = `${FuncoesOrganicas.esquerda(a)}–O–${FuncoesOrganicas.direita(b)}`;
            molecular = `C${a + b}H${2 * (a + b) + 2}O`;
            resultado.passo(`Grupo menor (${menor} C) vira “${R[menor - 1]}óxi”; o maior (${maior} C) é a cadeia principal “${R[maior - 1]}ano”`);
            resultado.passo(`Éteres são isômeros de função dos álcoois com o mesmo número de carbonos (C${a + b}H${2 * (a + b) + 2}O)`, null);
        } else if (fn === 'ester') {
            const a = FuncoesOrganicas.carbonos(valores.n1, 'Carbonos do lado do ácido', 1);
            const b = FuncoesOrganicas.carbonos(valores.n2, 'Carbonos do lado do álcool', 1);
            nome = `${R[a - 1]}anoato de ${R[b - 1]}ila`;
            estrutura = `${a === 1 ? 'H' : `${FuncoesOrganicas.esquerda(a - 1)}–`}COO–${FuncoesOrganicas.direita(b)}`;
            molecular = `C${a + b}H${2 * (a + b)}O2`;
            const acido = a === 1 ? 'HCOOH' : `${FuncoesOrganicas.esquerda(a - 1)}–COOH`;
            resultado
                .passo(`Vem do ácido ${R[a - 1]}anoico + ${R[b - 1]}anol`)
                .passo(`Esterificação: ${acido} + ${b === 1 ? 'CH₃OH' : `${FuncoesOrganicas.esquerda(b)}OH`.replace(/CH₂OH$/, 'CH₂OH')} ⇌ ${estrutura} + H₂O`)
                .passo('Ésteres dão o cheiro de frutas (ex.: etanoato de pentila = banana); são isômeros dos ácidos carboxílicos.', null);
        } else if (fn === 'amina') {
            const grupos = [valores.n1, valores.n2, valores.n3].map((v, i) => (Leitor.vazio(v) ? 0 : FuncoesOrganicas.carbonos(v, `Carbonos do ${i + 1}º grupo`, 0))).filter((k) => k > 0);
            if (!grupos.length) throw new ErroEntrada('A amina precisa de pelo menos um grupo com carbono.');
            grupos.sort((x, y) => y - x);
            const classe = ['', 'primária', 'secundária', 'terciária'][grupos.length];
            const contagem = new Map();
            grupos.forEach((k) => contagem.set(R[k - 1], (contagem.get(R[k - 1]) || 0) + 1));
            usual = `${[...contagem.keys()].sort().map((r) => `${['', '', 'di', 'tri'][contagem.get(r)]}${r}il`).join('')}amina`;
            const [principal, ...outros] = grupos;
            const subst = new Map();
            outros.forEach((k) => subst.set(R[k - 1], (subst.get(R[k - 1]) || 0) + 1));
            const prefixoN = [...subst.keys()].sort().map((r) => `${subst.get(r) === 2 ? 'N,N-di' : 'N-'}${r}il`).join('-');
            nome = `${prefixoN}${R[principal - 1]}an${principal > 2 ? '-1-' : ''}amina`;
            const total = grupos.reduce((x, y) => x + y, 0);
            molecular = `C${total}H${2 * total + 3}N`;
            const hN = 3 - grupos.length;
            estrutura = grupos.length === 1 ? `${FuncoesOrganicas.esquerda(principal)}–NH₂`
                : grupos.length === 2 ? `${FuncoesOrganicas.esquerda(grupos[0])}–NH–${FuncoesOrganicas.direita(grupos[1])}`
                    : `${FuncoesOrganicas.esquerda(grupos[0])}–N(${FuncoesOrganicas.direita(grupos[2]).replace(/–/g, '')})–${FuncoesOrganicas.direita(grupos[1])}`;
            resultado
                .passo(`${grupos.length} carbono${grupos.length > 1 ? 's' : ''} ligado${grupos.length > 1 ? 's' : ''} ao N (${hN} H no nitrogênio) → amina ${classe}`)
                .passo('Aminas são bases orgânicas (o N tem par de elétrons livre); as de cadeia curta cheiram a peixe.', null);
        } else {
            const n = FuncoesOrganicas.carbonos(valores.n1, 'Número de carbonos', 1);
            nome = `${R[n - 1]}anamida`;
            estrutura = n === 1 ? 'HCONH₂' : `${FuncoesOrganicas.esquerda(n - 1)}–CONH₂`;
            molecular = `C${n}H${2 * n + 1}NO`;
            resultado.passo(`${n} carbono${n > 1 ? 's' : ''}, contando o do C=O → “${R[n - 1]}ano” trocando o final por “amida”`);
            if (n === 1) resultado.passo('A ureia, CO(NH₂)₂, é uma diamida.', null);
        }

        if (fn === 'eter' || fn === 'ester' || (fn === 'amina' && /–NH–|–N\(/.test(estrutura))) {
            resultado.passo(`Cadeia heterogênea: o ${fn === 'amina' ? 'N' : 'O'} fica entre dois carbonos (heteroátomo)`);
        } else resultado.passo('Cadeia homogênea: o grupo funcional fica na ponta, não entre carbonos');
        molecular = molecular.replace(/C1H/, 'CH');
        const M = FormulaQuimica.massaMolar(FormulaQuimica.contar(molecular));
        resultado
            .passo(`Estrutura condensada: ${estrutura}`)
            .passo(`Fórmula molecular: ${FormulaQuimica.html(molecular)}; massa molar = ${Formatador.numero(M)} g/mol`);
        if (usual) resultado.passo(`Nome usual: ${usual}`);
        return resultado.definirResposta(`<mark>${nome}</mark> &nbsp; ${FormulaQuimica.html(molecular)}`);
    }
}
