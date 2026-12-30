/**
 * Química: geometria molecular pela teoria da repulsão dos pares de elétrons (VSEPR),
 * polaridade, hibridização e força intermolecular.
 */
class Geometria extends Conteudo {
    constructor() {
        super({
            id: 'geometria',
            area: 'quimica',
            nivel: 1,
            nome: 'Geometria molecular e polaridade',
            descricao: 'Geometria de moléculas e íons com um átomo central (CO2, H2O, NH3, CH4, BF3, SO2, PCl5, SF6, NH4+), ângulo, hibridização, se a molécula é polar e qual a força intermolecular.',
            dica: 'Escreva a fórmula; o átomo central é o que aparece uma vez só (e não é H). Para íons, informe a carga (ex.: NH4 com carga 1+, CO3 com 2-).',
            campos: [
                Campo.texto('formula', 'Fórmula', 'NH3'),
                Campo.texto('carga', 'Carga (0 se for molécula)', '0'),
            ],
        });
    }

    formulas() {
        return [
            'Pares livres no átomo central: E = (elétrons de valência do central − carga − Σ elétrons que cada ligante precisa) ÷ 2',
            'Cada ligante precisa de 8 − (seus elétrons de valência); o H precisa de 1',
            'Nuvens = ligantes + pares livres → 2 linear, 3 trigonal, 4 tetraédrica, 5 bipirâmide, 6 octaédrica',
        ];
    }

    static FORMAS = {
        '1,0': ['linear', '180°'],
        '2,0': ['linear', '180°'],
        '3,0': ['trigonal plana', '120°'],
        '2,1': ['angular', '≅ 117°'],
        '4,0': ['tetraédrica', '109,5°'],
        '3,1': ['piramidal (pirâmide trigonal)', '≅ 107°'],
        '2,2': ['angular', '≅ 104,5°'],
        '5,0': ['bipirâmide trigonal', '90° e 120°'],
        '4,1': ['gangorra', 'menores que 90° e 120°'],
        '3,2': ['forma de T', '≅ 90°'],
        '2,3': ['linear', '180°'],
        '6,0': ['octaédrica', '90°'],
        '5,1': ['pirâmide de base quadrada', '≅ 90°'],
        '4,2': ['quadrado planar', '90°'],
    };

    static HIBRIDIZACAO = { 2: 'sp', 3: 'sp²', 4: 'sp³', 5: 'sp³d', 6: 'sp³d²' };

    static valencia(simbolo) {
        const { grupo } = TabelaPeriodica.buscar(simbolo);
        if (simbolo === 'He') return 2;
        if (grupo <= 2) return grupo;
        if (grupo >= 13) return grupo - 10;
        throw new ErroEntrada(`O ${simbolo} é metal de transição: a regra do octeto não serve para ele.`);
    }

    calcular(valores) {
        const f = Formatador.numero;
        const carga = Elemento.lerCarga(valores.carga);
        const contagem = FormulaQuimica.contar(valores.formula);
        const resultado = new Resultado();
        const simbolos = [...contagem.keys()];
        const en = (s) => TabelaPeriodica.buscar(s).eletronegatividade ?? 0;

        // Diatômica
        const total = [...contagem.values()].reduce((a, b) => a + b, 0);
        if (total === 2) {
            const [a, b] = simbolos.length === 1 ? [simbolos[0], simbolos[0]] : simbolos;
            const dif = Math.abs(en(a) - en(b));
            const polar = dif > 0;
            resultado
                .passo('Molécula com 2 átomos: sempre linear')
                .passo(`Diferença de eletronegatividade: |${f(en(a))} − ${f(en(b))}| = ${f(dif)} → ${polar ? 'polar' : 'apolar'}`);
            const forca = Geometria.forca(polar, a === 'H' && ['F', 'O', 'N'].includes(b)) || Geometria.forca(polar, b === 'H' && ['F', 'O', 'N'].includes(a));
            resultado.passo(`Força intermolecular: ${forca}`);
            return resultado.definirResposta(`<mark>linear</mark> &nbsp; <mark>${polar ? 'polar' : 'apolar'}</mark>`);
        }

        const candidatos = simbolos.filter((s) => contagem.get(s) === 1 && s !== 'H');
        if (!candidatos.length) throw new ErroEntrada('Não achei um átomo central (um elemento que aparece só uma vez). Use moléculas como CO2, H2O, NH3, CH4, SO3.');
        const central = candidatos.sort((a, b) => en(a) - en(b))[0];
        const ligantes = [];
        for (const [s, n] of contagem) if (s !== central || n > 1) for (let i = 0; i < (s === central ? n - 1 : n); i++) ligantes.push(s);
        const n = ligantes.length;

        const vc = Geometria.valencia(central);
        const precisa = ligantes.map((s) => (s === 'H' ? 1 : 8 - Geometria.valencia(s)));
        const sobra = vc - carga - precisa.reduce((a, b) => a + b, 0);
        resultado
            .passo(`Átomo central: ${central} (${vc} elétrons de valência); ligantes: ${ligantes.join(', ')}`)
            .passo(`Elétrons que os ligantes usam: ${precisa.join(' + ')} = ${precisa.reduce((a, b) => a + b, 0)}${carga ? `; carga ${carga > 0 ? '+' : ''}${carga} ${carga > 0 ? 'tira' : 'dá'} ${Math.abs(carga)} elétron${Math.abs(carga) > 1 ? 's' : ''}` : ''}`);
        if (sobra < 0) throw new ErroEntrada('A conta deu elétrons negativos no átomo central: confira a fórmula e a carga.');
        let E = sobra / 2;
        if (!Number.isInteger(E)) {
            resultado.passo(`Sobra ${sobra} elétron (número ímpar): é um radical; o elétron isolado conta como uma nuvem.`);
            E = Math.ceil(E);
        } else resultado.passo(`Pares livres no ${central}: (${vc}${carga ? ` − (${carga})` : ''} − ${precisa.reduce((a, b) => a + b, 0)}) ÷ 2 = ${E}`);

        const nuvens = n + E;
        const forma = Geometria.FORMAS[`${n},${E}`];
        if (!forma) throw new ErroEntrada(`${n} ligantes e ${E} pares livres: fora dos casos do ensino médio.`);
        resultado.passo(`Nuvens eletrônicas: ${n} ligações + ${E} pares livres = ${nuvens} → hibridização ${Geometria.HIBRIDIZACAO[nuvens] || '?'}; ângulo ${forma[1]}`);

        const iguais = new Set(ligantes).size === 1;
        const simetrica = E === 0 || (n === 2 && E === 3) || (n === 4 && E === 2);
        const polar = !(iguais && simetrica);
        resultado.passo(polar
            ? `Polar: ${!iguais ? 'ligantes diferentes' : 'os pares livres deixam a molécula assimétrica'}, os vetores dipolo não se anulam`
            : 'Apolar: ligantes iguais em arranjo simétrico, os vetores dipolo se anulam');
        if (carga) resultado.passo('É um íon: a polaridade de íons não se classifica como a de moléculas.', null);
        else {
            const ponte = ligantes.includes('H') && ['F', 'O', 'N'].includes(central);
            resultado.passo(`Força intermolecular: ${Geometria.forca(polar, ponte)}`);
        }
        return resultado.definirResposta(`<mark>${forma[0]}</mark> &nbsp; ${forma[1]} &nbsp; ${carga ? '' : `<mark>${polar ? 'polar' : 'apolar'}</mark>`}`);
    }

    static forca(polar, ponte) {
        if (ponte) return 'ligação de hidrogênio (H ligado a F, O ou N), a mais forte';
        return polar ? 'dipolo-dipolo (dipolo permanente)' : 'dipolo induzido (forças de London), a mais fraca';
    }
}
