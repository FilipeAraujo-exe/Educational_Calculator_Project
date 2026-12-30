/**
 * Química orgânica: nome oficial (IUPAC), fórmula molecular, fórmula estrutural condensada e massa molar
 * de hidrocarbonetos, álcoois, aldeídos, cetonas e ácidos carboxílicos, com ramificações (metil, etil…)
 * e halogênios (cloro, bromo…), que formam os haletos orgânicos.
 */
class Organica extends Conteudo {
    static PREFIXOS = ['met', 'et', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];

    /** Ramificações: carbonos (alquila) ou símbolo (halogênio). */
    static RAMOS = { metil: 1, etil: 2, propil: 3, butil: 4, fluoro: 'F', cloro: 'Cl', bromo: 'Br', iodo: 'I' };

    static ALQUILA = { 1: 'CH₃', 2: 'CH₂CH₃', 3: 'CH₂CH₂CH₃', 4: '(CH₂)₃CH₃' };

    static MULTIPLICADORES = ['', '', 'di', 'tri', 'tetra'];

    /** "2-metil; 2,3-dicloro" → [{ pos: 2, nome: 'metil' }, { pos: 2, nome: 'cloro' }, { pos: 3, nome: 'cloro' }] */
    static lerRamos(texto) {
        const lista = [];
        for (const parte of String(texto || '').toLowerCase().replace(/\s+/g, '').split(/[;\n]+/).filter(Boolean)) {
            const achado = parte.match(/^(\d+(?:,\d+)*)-?(di|tri|tetra)?(metil|etil|propil|butil|fluoro|flúor|fluor|cloro|bromo|iodo)$/);
            if (!achado) throw new ErroEntrada(`Não entendi a ramificação “${parte}”. Escreva como 2-metil; 3-etil; 2,3-dicloro.`);
            const posicoes = achado[1].split(',').map(Number);
            const mult = Organica.MULTIPLICADORES.indexOf(achado[2] || '');
            if (achado[2] && mult !== posicoes.length) throw new ErroEntrada(`Em “${parte}”, o ${achado[2]} pede ${mult} posições.`);
            if (!achado[2] && posicoes.length > 1) throw new ErroEntrada(`Em “${parte}”, use di, tri ou tetra para mais de uma posição (ex.: 2,3-dimetil).`);
            const nome = achado[3].startsWith('fl') ? 'fluoro' : achado[3];
            posicoes.forEach((pos) => lista.push({ pos, nome }));
        }
        return lista;
    }

    /** "2,3-dimetil" etc. em ordem alfabética, juntos por hífen. */
    static nomeRamos(ramos, semLocante) {
        const grupos = new Map();
        for (const { pos, nome } of ramos) grupos.set(nome, [...(grupos.get(nome) || []), pos]);
        return [...grupos.keys()].sort().map((nome) => {
            const pos = grupos.get(nome).sort((a, b) => a - b);
            return `${semLocante ? '' : `${pos.join(',')}-`}${Organica.MULTIPLICADORES[pos.length]}${nome}`;
        }).join('-');
    }

    static menor(a, b) {
        for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
        return 0;
    }

    static FUNCOES = {
        alcano: { nome: 'alcano (só ligações simples)', geral: 'CₙH₂ₙ₊₂' },
        alceno: { nome: 'alceno (uma dupla)', geral: 'CₙH₂ₙ' },
        alcino: { nome: 'alcino (uma tripla)', geral: 'CₙH₂ₙ₋₂' },
        alcadieno: { nome: 'alcadieno (duas duplas)', geral: 'CₙH₂ₙ₋₂' },
        ciclano: { nome: 'ciclano (cadeia fechada)', geral: 'CₙH₂ₙ' },
        alcool: { nome: 'álcool (−OH)', geral: 'CₙH₂ₙ₊₁OH' },
        aldeido: { nome: 'aldeído (−CHO)', geral: 'CₙH₂ₙO' },
        cetona: { nome: 'cetona (C=O no meio)', geral: 'CₙH₂ₙO' },
        acido: { nome: 'ácido carboxílico (−COOH)', geral: 'CₙH₂ₙO₂' },
    };

    constructor() {
        super({
            id: 'organica',
            area: 'quimica',
            nivel: 3,
            nome: 'Química orgânica: nomes e fórmulas',
            descricao: 'Nome oficial (IUPAC), fórmula molecular, fórmula estrutural condensada e massa molar de hidrocarbonetos, álcoois, aldeídos, cetonas e ácidos carboxílicos, com ramificações (metil, etil, propil) e haletos orgânicos (cloro, bromo, iodo, flúor).',
            dica: 'Escolha a função e o número de carbonos da cadeia principal (1 a 10). A posição é o carbono da dupla, da tripla, do −OH ou do C=O. Ramificações: 2-metil; 3-etil; 2,3-dicloro (deixe vazio se a cadeia for normal).',
            campos: [
                Campo.selecao('funcao', 'Função orgânica', Object.entries(Organica.FUNCOES).map(([id, { nome }]) => [id, nome]), 'alceno'),
                Campo.numero('n', 'Número de carbonos', '4', { positivo: true }),
                Campo.numero('pos', 'Posição (dupla, tripla, OH ou C=O)', '2', { positivo: true }),
                Campo.numero('pos2', 'Posição da segunda dupla', '3', { positivo: true }),
                Campo.texto('ramos', 'Ramificações e halogênios (opcional)', '', { largo: true }),
            ],
        });
    }

    rotulos(valores) {
        const fn = valores.funcao;
        return {
            funcao: 'Função orgânica',
            n: 'Número de carbonos',
            pos: ['alceno', 'alcino', 'alcadieno', 'alcool', 'cetona'].includes(fn) ? 'Posição (dupla, tripla, OH ou C=O)' : null,
            pos2: fn === 'alcadieno' ? 'Posição da segunda dupla' : null,
            ramos: 'Ramificações e halogênios (opcional)',
        };
    }

    formulas(valores) {
        const fn = Organica.FUNCOES[valores.funcao] || Organica.FUNCOES.alcano;
        return [`Fórmula geral do ${fn.nome.split(' (')[0]}: ${fn.geral}`, 'Nome = prefixo (nº de C) + infixo (ligação) + sufixo (função)', 'Prefixos: met (1), et (2), prop (3), but (4), pent (5), hex (6), hept (7), oct (8), non (9), dec (10)', 'Infixos: an (simples), en (dupla), in (tripla), dien (duas duplas)', 'Sufixos: o (hidrocarboneto), ol (álcool), al (aldeído), ona (cetona), oico (ácido)', 'Numeração: menor número para o grupo funcional ou a insaturação; depois, para as ramificações', 'Ramificações em ordem alfabética: bromo, cloro, etil, fluoro, iodo, metil, propil'];
    }

    calcular(valores) {
        const fn = valores.funcao;
        const n = Leitor.inteiro(valores.n, 'Número de carbonos');
        if (n < 1 || n > 10) throw new ErroEntrada('Use de 1 a 10 carbonos.');
        const minimo = { alceno: 2, alcino: 2, alcadieno: 3, ciclano: 3, cetona: 3 }[fn] || 1;
        if (n < minimo) throw new ErroEntrada(`Essa função precisa de pelo menos ${minimo} carbonos.`);
        const precisaPos = ['alceno', 'alcino', 'alcadieno', 'alcool', 'cetona'].includes(fn);
        let pos = precisaPos ? Leitor.inteiro(valores.pos, 'Posição') : 1;
        let pos2 = fn === 'alcadieno' ? Leitor.inteiro(valores.pos2, 'Posição da segunda dupla') : null;

        const anel = fn === 'ciclano';
        const ramos = Organica.lerRamos(valores.ramos);
        for (const ramo of ramos) {
            if (ramo.pos < 1 || ramo.pos > n) throw new ErroEntrada(`A ramificação ${ramo.nome} precisa ficar entre os carbonos 1 e ${n}.`);
        }
        const maxLig = n - 1;
        const conferir = (p, ultimo) => {
            if (p < 1 || p > ultimo) throw new ErroEntrada(`A posição precisa ficar entre 1 e ${ultimo}.`);
        };
        let principal = [];
        let inverso = [];
        if (fn === 'alceno' || fn === 'alcino') {
            conferir(pos, maxLig);
            [principal, inverso] = [[pos], [n - pos]];
        } else if (fn === 'alcadieno') {
            conferir(pos, maxLig);
            conferir(pos2, maxLig);
            if (pos === pos2) throw new ErroEntrada('As duas duplas precisam estar em posições diferentes.');
            [principal, inverso] = [[pos, pos2].sort((a, b) => a - b), [n - pos, n - pos2].sort((a, b) => a - b)];
        } else if (fn === 'alcool') {
            conferir(pos, n);
            [principal, inverso] = [[pos], [n + 1 - pos]];
        } else if (fn === 'cetona') {
            if (pos <= 1 || pos >= n) throw new ErroEntrada(`Na cetona, o C=O fica num carbono do meio: posição de 2 a ${n - 1}.`);
            [principal, inverso] = [[pos], [n + 1 - pos]];
        }

        // Numeração: menor para o grupo principal; empate → menor para as ramificações; empate → ordem alfabética.
        let mapa = (p) => p;
        if (anel && ramos.length) {
            let melhor = null;
            for (let inicio = 0; inicio < n; inicio++) {
                for (const sentido of [1, -1]) {
                    const m = (p) => ((((p - 1 - inicio) * sentido) % n) + n) % n + 1;
                    const chave = [ramos.map((r) => m(r.pos)).sort((a, b) => a - b), [...ramos].sort((a, b) => (a.nome < b.nome ? -1 : 1)).map((r) => m(r.pos))];
                    if (!melhor || Organica.menor(chave[0], melhor[0][0]) < 0 || (Organica.menor(chave[0], melhor[0][0]) === 0 && Organica.menor(chave[1], melhor[0][1]) < 0)) melhor = [chave, m];
                }
            }
            mapa = melhor[1];
        } else if (!anel && fn !== 'aldeido' && fn !== 'acido') {
            const alfabetica = [...ramos].sort((a, b) => (a.nome < b.nome ? -1 : 1));
            const criterios = [
                [principal, inverso],
                [ramos.map((r) => r.pos).sort((a, b) => a - b), ramos.map((r) => n + 1 - r.pos).sort((a, b) => a - b)],
                [alfabetica.map((r) => r.pos), alfabetica.map((r) => n + 1 - r.pos)],
            ];
            for (const [a, b] of criterios) {
                const c = Organica.menor(a, b);
                if (c > 0) {
                    mapa = (p) => n + 1 - p;
                    break;
                }
                if (c < 0) break;
            }
        }
        const inverteu = mapa(1) !== 1 && !anel;
        ramos.forEach((r) => { r.pos = mapa(r.pos); });
        if (inverteu) {
            if (fn === 'alceno' || fn === 'alcino') pos = n - pos;
            else if (fn === 'alcadieno') [pos, pos2] = inverso;
            else pos = n + 1 - pos;
        } else if (fn === 'alcadieno') [pos, pos2] = principal;

        // Ligações entre o carbono i e o i+1 (índice i − 1), e grupos em cada carbono.
        const ligacoes = Array(Math.max(n - 1, 0)).fill(1);
        const oxigenio = Array(n).fill('');
        if (fn === 'alceno' || fn === 'alcino') ligacoes[pos - 1] = fn === 'alceno' ? 2 : 3;
        else if (fn === 'alcadieno') {
            ligacoes[pos - 1] = 2;
            ligacoes[pos2 - 1] = 2;
        } else if (fn === 'alcool') oxigenio[pos - 1] = 'OH';
        else if (fn === 'cetona') oxigenio[pos - 1] = 'CO';
        else if (fn === 'aldeido') oxigenio[0] = 'CHO';
        else if (fn === 'acido') oxigenio[0] = 'COOH';

        const noCarbono = Array.from({ length: n }, () => []);
        for (const ramo of ramos) {
            const k = Organica.RAMOS[ramo.nome];
            if (typeof k === 'number' && !anel && Math.min(ramo.pos - 1, n - ramo.pos) < k) {
                throw new ErroEntrada(`Um ${ramo.nome} no carbono ${ramo.pos} deixaria a cadeia principal mais comprida: ela tem que ser a maior sequência de carbonos.`);
            }
            if ((fn === 'aldeido' || fn === 'acido') && ramo.pos === 1) throw new ErroEntrada('O carbono 1 do aldeído ou do ácido não pode ter ramificação.');
            noCarbono[ramo.pos - 1].push(ramo.nome);
        }

        // Hidrogênios de cada carbono.
        const hidrogenios = Array.from({ length: n }, (_, i) => {
            let usadas = (i > 0 ? ligacoes[i - 1] : 0) + (i < n - 1 ? ligacoes[i] : 0);
            if (anel) usadas = 2;
            const extra = { OH: 1, CO: 2, CHO: 2, COOH: 3 }[oxigenio[i]] || 0;
            const h = 4 - usadas - extra - noCarbono[i].length;
            if (h < 0) throw new ErroEntrada('Essa combinação deixaria um carbono com mais de 4 ligações. Mude as posições.');
            return h;
        });

        const prefixo = Organica.PREFIXOS[n - 1];
        const locante = (p) => (n > 3 || (fn === 'alcool' && n === 3) || (ramos.length && fn === 'alcool' && n > 1) ? `-${p}-` : '');
        let nome;
        if (fn === 'alcano') nome = `${prefixo}ano`;
        else if (fn === 'ciclano') nome = `ciclo${prefixo.startsWith('h') ? '-' : ''}${prefixo}ano`;
        else if (fn === 'alceno') nome = n > 3 ? `${prefixo}${locante(pos)}eno` : `${prefixo}eno`;
        else if (fn === 'alcino') nome = n > 3 ? `${prefixo}${locante(pos)}ino` : `${prefixo}ino`;
        else if (fn === 'alcadieno') nome = `${prefixo}a-${pos},${pos2}-dieno`;
        else if (fn === 'alcool') nome = n > 2 || (ramos.length && n > 1) ? `${prefixo}an${locante(pos)}ol` : `${prefixo}anol`;
        else if (fn === 'aldeido') nome = `${prefixo}anal`;
        else if (fn === 'cetona') nome = n > 4 ? `${prefixo}an-${pos}-ona` : `${prefixo}anona`;
        else nome = `ácido ${prefixo}anoico`;
        if (ramos.length) {
            const antes = Organica.nomeRamos(ramos, anel && ramos.length === 1);
            nome = nome.startsWith('ácido ') ? `ácido ${antes}${nome.slice(6)}` : `${antes}${nome}`;
        }

        // Fórmula estrutural condensada.
        const grupo = (i) => {
            const o = oxigenio[i];
            if (o === 'CHO') return n === 1 ? 'HCHO' : 'CHO';
            if (o === 'COOH') return n === 1 ? 'HCOOH' : 'COOH';
            const h = hidrogenios[i];
            const contar = (lista) => lista.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
            const halos = [...contar(noCarbono[i].filter((x) => typeof Organica.RAMOS[x] === 'string'))].map(([x, q]) => `${Organica.RAMOS[x]}${q > 1 ? q : ''}`).join('');
            const alquilas = [...contar(noCarbono[i].filter((x) => typeof Organica.RAMOS[x] === 'number'))].map(([x, q]) => `(${Organica.ALQUILA[Organica.RAMOS[x]]})${q > 1 ? q : ''}`).join('');
            const base = `C${h ? 'H' + (h > 1 ? h : '') : ''}${halos}${alquilas}`;
            if (o === 'CO') return `CO${halos}${alquilas}`;
            if (o !== 'OH') return base;
            return (i === 0 || i === n - 1) && !alquilas ? `${base}OH` : `${base}(OH)`;
        };
        const simbolo = { 1: '–', 2: '=', 3: '≡' };
        let estrutura;
        if (anel) estrutura = ramos.length ? `anel de ${n} carbonos: ${Array.from({ length: n }, (_, i) => grupo(i).replace(/(\d+)/g, (d) => Formatador.subscrito(d))).join('–')} (o último liga no primeiro)` : `(CH₂)${Formatador.subscrito(n)} em anel`;
        else {
            const pedacos = [];
            for (let i = 0; i < n; i++) {
                pedacos.push(grupo(i).replace(/(\d+)/g, (d) => Formatador.subscrito(d)).replace(/₍/g, '('));
                if (i < n - 1) pedacos.push(simbolo[ligacoes[i]]);
            }
            if (fn === 'aldeido' || fn === 'acido' || (fn === 'alcool' && pos === 1 && n > 1)) pedacos.reverse();
            estrutura = pedacos.join('');
        }

        const alquilas = ramos.map((r) => Organica.RAMOS[r.nome]).filter((k) => typeof k === 'number');
        const totalC = n + alquilas.reduce((a, k) => a + k, 0);
        const totalH = hidrogenios.reduce((s, h) => s + h, 0) + ({ alcool: 1, acido: 1 }[fn] || 0) + alquilas.reduce((a, k) => a + 2 * k + 1, 0);
        const totalO = { alcool: 1, aldeido: 1, cetona: 1, acido: 2 }[fn] || 0;
        const halogenios = ['Br', 'Cl', 'F', 'I'].map((x) => [x, ramos.filter((r) => Organica.RAMOS[r.nome] === x).length]).filter(([, q]) => q);
        const indice = (q) => (q > 1 ? q : '');
        const molecular = `C${indice(totalC)}H${indice(totalH)}${halogenios.map(([x, q]) => x + indice(q)).join('')}${totalO ? 'O' + indice(totalO) : ''}`;
        const M = FormulaQuimica.massaMolar(FormulaQuimica.contar(molecular));
        const f = Formatador.numero;
        const resultado = new Resultado()
            .passo(`${n} carbono${n > 1 ? 's' : ''} na cadeia principal → prefixo “${prefixo}”`)
            .passo(`Estrutura (${anel ? 'cadeia fechada' : ramos.length ? 'cadeia ramificada' : 'cadeia normal'}): ${estrutura}`)
            .passo(`Fórmula molecular: ${FormulaQuimica.html(molecular)}; massa molar = ${f(M)} g/mol`);
        // Classificação da cadeia e dos carbonos.
        const alquilasNo = (i) => noCarbono[i].filter((x) => typeof Organica.RAMOS[x] === 'number');
        const vizinhos = [];
        for (let i = 0; i < n; i++) vizinhos.push((anel ? 2 : (i > 0 ? 1 : 0) + (i < n - 1 ? 1 : 0)) + alquilasNo(i).length);
        for (const k of ramos.map((r) => Organica.RAMOS[r.nome]).filter((x) => typeof x === 'number')) {
            vizinhos.push(k > 1 ? 2 : 1);
            for (let j = 0; j < k - 2; j++) vizinhos.push(2);
            if (k > 1) vizinhos.push(1);
        }
        const tipos = ['nulário', 'primário', 'secundário', 'terciário', 'quaternário'];
        const contagemC = tipos.map((_, q) => vizinhos.filter((x) => x === q).length);
        const insaturada = !anel && ligacoes.some((x) => x > 1);
        resultado.passo(`Cadeia: ${anel ? 'fechada (cíclica)' : 'aberta (acíclica)'}, ${ramos.some((r) => typeof Organica.RAMOS[r.nome] === 'number') ? 'ramificada' : 'normal'}, ${insaturada ? 'insaturada (tem ligação dupla ou tripla entre carbonos)' : 'saturada (só ligações simples entre carbonos)'}, homogênea (sem heteroátomo entre carbonos)`);
        resultado.passo(`Carbonos: ${tipos.map((t, q) => (contagemC[q] ? `${contagemC[q]} ${t}${contagemC[q] > 1 ? 's' : ''}` : '')).filter(Boolean).join(', ')} (primário: ligado a 1 carbono; secundário: 2; terciário: 3; quaternário: 4)`);
        if (ramos.length) {
            resultado.passo(`Ramificações: ${Organica.nomeRamos(ramos, anel && ramos.length === 1)} (em ordem alfabética; di, tri e tetra não contam na ordem)`);
            if (halogenios.length) resultado.passo('Com halogênio (F, Cl, Br, I) ligado ao carbono, o composto é um haleto orgânico.', null);
        }
        if (inverteu || (precisaPos && fn !== 'alcadieno' && Leitor.inteiro(valores.pos, 'Posição') !== pos)) {
            resultado.passo('A numeração começa pela ponta que dá o menor número ao grupo principal (depois, às ramificações), por isso as posições podem mudar.', null);
        }
        if (!ramos.length) resultado.passo(`Fórmula geral da função: ${Organica.FUNCOES[fn].geral}`, null);
        return resultado.definirResposta(`<mark>${nome}</mark> &nbsp; ${FormulaQuimica.html(molecular)}`);
    }
}
