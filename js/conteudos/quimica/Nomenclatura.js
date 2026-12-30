/**
 * Química: nomenclatura e classificação de compostos inorgânicos (ácidos, bases, sais e óxidos).
 */
class Nomenclatura extends Conteudo {
    constructor() {
        super({
            id: 'nomenclatura',
            area: 'quimica',
            nivel: 1,
            nome: 'Nomenclatura inorgânica (ácidos, bases, sais e óxidos)',
            descricao: 'Dá o nome e a função de uma substância inorgânica pela fórmula: ácidos (hidrácidos e oxiácidos, com a força), bases, sais (inclusive hidratados e com hidrogênio) e óxidos (com o caráter ácido, básico, neutro ou anfótero).',
            dica: 'Exemplos: H2SO4, HCl, Ca(OH)2, NH4OH, Al2(SO4)3, NaHCO3, CuSO4·5H2O, FeCl3, CO2, Fe2O3, N2O5, Na2O2.',
            campos: [Campo.texto('formula', 'Fórmula', 'Al2(SO4)3', { largo: true })],
        });
    }

    formulas() {
        return [
            'Hidrácido (sem O): ácido …ídrico. Oxiácido: …ato → ácido …ico; …ito → ácido …oso',
            'Base: hidróxido de + cátion (com o Nox em romano se o metal tiver mais de um)',
            'Sal: nome do ânion + de + nome do cátion',
            'Óxido de metal: óxido de + metal; de ametal: prefixos (mono, di, tri…) + óxido de + prefixo + elemento',
        ];
    }

    static ESPECIAIS = { H2O: 'água (óxido de hidrogênio)', NH3: 'amônia', H2O2: 'peróxido de hidrogênio (água oxigenada)', CH4: 'metano (composto orgânico)', O3: 'ozônio (substância simples)' };

    static PREFIXOS = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];

    static NEUTROS = new Set(['CO', 'NO', 'N2O']);

    static ANFOTEROS = new Set(['Al', 'Zn', 'Pb', 'Sn', 'Be', 'Cr', 'Ga', 'As', 'Sb']);

    static on(texto) {
        return String(texto).replace(/\s+/g, '').replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)));
    }

    static ion(formula, carga) {
        const n = Math.abs(carga);
        return `${FormulaQuimica.html(formula)}<sup>${n > 1 ? n : ''}${carga > 0 ? '+' : '−'}</sup>`;
    }

    calcular(valores) {
        let formula = Nomenclatura.on(valores.formula);
        if (!formula) throw new ErroEntrada('Digite uma fórmula, por exemplo: H2SO4');
        const resultado = new Resultado();
        if (Nomenclatura.ESPECIAIS[formula]) return resultado.definirResposta(`<mark>${Nomenclatura.ESPECIAIS[formula]}</mark>`);

        // Sal hidratado: CuSO4·5H2O
        let hidrato = '';
        const agua = formula.match(/^(.+)[·.*•](\d*)H2O$/);
        if (agua) {
            const n = Number(agua[2] || 1);
            formula = agua[1];
            hidrato = ` ${Nomenclatura.PREFIXOS[n] || n}-hidratado`;
            resultado.passo(`·${n}H₂O: sal hidratado, com ${n} água${n > 1 ? 's' : ''} de cristalização por fórmula`);
        }

        const oxido = Nomenclatura.oxido(formula, resultado);
        if (oxido) return resultado.definirResposta(oxido);

        const partes = Ions.separar(formula);
        if (!partes) throw new ErroEntrada('Não reconheci essa substância. Use ácidos, bases, sais e óxidos comuns (ex.: H2SO4, NaOH, KNO3, CO2).');
        const { cation, nc, anion, na } = partes;
        const [nomeAnion, cargaAnion, nomeAcido] = Ions.ANIONS[anion];
        const cargaCation = (-cargaAnion * na) / nc;
        if (!Number.isInteger(cargaCation)) throw new ErroEntrada('As cargas não fecham com esses índices. Confira a fórmula.');
        if (cation !== 'NH4' && cation !== 'H') TabelaPeriodica.buscar(cation);
        resultado.passo(`Íons: ${Nomenclatura.ion(cation, cargaCation)} e ${Nomenclatura.ion(anion, cargaAnion)} (${nomeAnion}); ${nc} · (+${cargaCation}) + ${na} · (${cargaAnion}) = 0 ✓`);

        if (cation === 'H' && anion !== 'OH') {
            const oxi = FormulaQuimica.contar(anion).has('O');
            const contagem = FormulaQuimica.contar(formula);
            let forca;
            if (!oxi) forca = ['Cl', 'Br', 'I'].includes(anion) ? 'forte' : anion === 'F' ? 'moderado' : 'fraco';
            else {
                const d = (contagem.get('O') || 0) - nc;
                forca = anion === 'CO3' ? 'fraco (exceção: H₂CO₃ se decompõe)' : d >= 2 ? 'forte' : d === 1 ? 'moderado' : 'fraco';
                resultado.passo(`Força pelo nº de O − nº de H = ${contagem.get('O')} − ${nc} = ${d} (≥ 2 forte; 1 moderado; 0 fraco)`);
            }
            resultado
                .passo(`Função: ácido (${oxi ? 'oxiácido' : 'hidrácido'}), ${['', 'mono', 'di', 'tri', 'tetra'][nc] || ''}ácido: ${nc} H⁺ ionizável${nc > 1 ? 'is' : ''}; ${forca}`)
                .passo(`Ionização: ${FormulaQuimica.html(formula)} → ${nc > 1 ? nc : ''}H⁺ + ${Nomenclatura.ion(anion, cargaAnion)}`);
            if (!nomeAcido) throw new ErroEntrada('Não conheço esse ácido.');
            return resultado.definirResposta(`<mark>${nomeAcido}</mark> &nbsp; (ácido ${forca.split(' ')[0]})`);
        }

        const nomeCation = Ions.nomeCation(cation, cargaCation);
        if (anion === 'OH') {
            const forte = Ions.baseForte(cation);
            resultado
                .passo(`Função: base (hidróxido), ${['', 'mono', 'di', 'tri', 'tetra'][na]}base: ${na} OH⁻; ${forte ? 'forte (grupos 1 e 2, menos Be e Mg)' : 'fraca'}`)
                .passo(`Dissociação: ${FormulaQuimica.html(formula)} → ${Nomenclatura.ion(cation, cargaCation)} + ${na > 1 ? na : ''}OH⁻`);
            if (Ions.VARIOS_NOX.has(cation)) resultado.passo(`Nome antigo: hidróxido ${Nomenclatura.antigo(cation, cargaCation)}`, null);
            return resultado.definirResposta(`<mark>hidróxido de ${nomeCation}</mark> &nbsp; (base ${forte ? 'forte' : 'fraca'})`);
        }

        let tipoSal = 'sal normal (neutro)';
        if (/^H/.test(anion)) tipoSal = 'hidrogenossal (sal ácido)';
        resultado
            .passo(`Função: sal — ${tipoSal}; vem do ${nomeAcido || 'ácido'} com o hidróxido de ${nomeCation}`)
            .passo(`Regra: nome do ânion + “de” + nome do cátion`);
        if (Ions.VARIOS_NOX.has(cation)) resultado.passo(`Nome antigo: ${nomeAnion} ${Nomenclatura.antigo(cation, cargaCation)}`, null);
        return resultado.definirResposta(`<mark>${nomeAnion} de ${nomeCation}${hidrato}</mark>`);
    }

    /** Sufixo -oso (menor Nox) / -ico (maior Nox) dos metais mais cobrados. */
    static antigo(simbolo, carga) {
        const raiz = { Fe: ['ferroso', 'férrico', 2], Cu: ['cuproso', 'cúprico', 1], Pb: ['plumboso', 'plúmbico', 2], Sn: ['estanoso', 'estânico', 2], Au: ['auroso', 'áurico', 1], Hg: ['mercuroso', 'mercúrico', 1], Co: ['cobaltoso', 'cobáltico', 2], Ni: ['niqueloso', 'niquélico', 2] }[simbolo];
        if (!raiz) return `de ${TabelaPeriodica.buscar(simbolo).nome.toLowerCase()}`;
        return carga === raiz[2] ? raiz[0] : raiz[1];
    }

    static oxido(formula, resultado) {
        const achado = formula.match(/^([A-Z][a-z]?)(\d*)O(\d*)$/);
        if (!achado || achado[1] === 'O') return null;
        const [, simbolo, a, b] = achado;
        const nE = Number(a || 1);
        const nO = Number(b || 1);
        const el = TabelaPeriodica.buscar(simbolo);
        const nome = el.nome.toLowerCase();
        const metal = el.metal;
        let nox = (2 * nO) / nE;

        // Peróxidos: metais dos grupos 1 e 2 (e H) com Nox impossível pelo O²⁻
        const fixo = el.grupo === 1 ? 1 : el.grupo === 2 ? 2 : null;
        if (fixo && metal && nox === 2 * fixo) {
            resultado
                .passo(`O ${simbolo} tem Nox fixo +${fixo}; com O = −2 daria +${nox}, impossível → o oxigênio vale −1: é peróxido (O₂²⁻)`)
                .passo('Peróxidos reagem com água formando base e água oxigenada.', null);
            return `<mark>peróxido de ${nome}</mark>`;
        }
        if (!Number.isInteger(nox)) resultado.passo(`Nox médio do ${simbolo} = ${Formatador.numero(nox)} (óxido misto ou duplo)`);
        else resultado.passo(`Nox do ${simbolo}: ${nE} · x + ${nO} · (−2) = 0 → x = +${nox}`);

        let carater;
        if (Nomenclatura.NEUTROS.has(formula)) carater = 'neutro (não reage com água, ácido nem base)';
        else if (metal && Nomenclatura.ANFOTEROS.has(simbolo) && nox <= 4) carater = 'anfótero (reage com ácido e com base)';
        else if (metal && nox <= 3) carater = `básico (com água forma base: hidróxido de ${nome})`;
        else carater = 'ácido (anidrido: com água forma ácido)';
        resultado.passo(`Caráter: óxido ${carater}`);

        if (metal) {
            if (!Number.isInteger(nox)) return `<mark>óxido misto de ${nome}</mark>${simbolo === 'Fe' ? ' (FeO · Fe₂O₃, magnetita)' : ''}`;
            const romano = Ions.VARIOS_NOX.has(simbolo) ? ` (${Ions.ROMANOS[nox]})` : '';
            if (romano) resultado.passo(`Nome antigo: óxido ${Nomenclatura.antigo(simbolo, nox)}`, null);
            return `<mark>óxido de ${nome}${romano}</mark>`;
        }
        const pre = Nomenclatura.PREFIXOS;
        const prefO = pre[nO] || `${nO}-`;
        const nomeO = `${/[ao]$/.test(prefO) ? prefO.slice(0, -1) : prefO}óxido`;
        const nomeEl = nE > 1 ? `${pre[nE]}${nome}` : nome;
        resultado.passo('Óxido de ametal (molecular): prefixos dizem quantos átomos de cada (mono, di, tri, tetra, penta…)', null);
        return `<mark>${nomeO} de ${nomeEl}</mark>`;
    }
}
