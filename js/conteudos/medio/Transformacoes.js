/**
 * Transformações isométricas no plano cartesiano: translação, reflexão e rotação.
 * Mostra as coordenadas da figura nova e o desenho das duas figuras.
 */
class Transformacoes extends Conteudo {
    /** Cada transformação: nome, regra escrita e a conta (x, y) → (x', y'). */
    static TIPOS = {
        translacao: {
            nome: 'Translação',
            regra: (v) => `(x, y) → (x + ${Transformacoes.n(v.a)}, y + ${Transformacoes.n(v.b)})`,
            aplicar: (x, y, v) => [x + v.a, y + v.b],
            explicacao: 'Translação: a figura desliza, sem girar nem virar, na direção do vetor.',
        },
        'reflexao-x': {
            nome: 'Reflexão no eixo x',
            regra: () => '(x, y) → (x, −y)',
            aplicar: (x, y) => [x, -y],
            explicacao: 'Reflexão no eixo x: o eixo x funciona como um espelho; o x fica igual e o y troca de sinal.',
        },
        'reflexao-y': {
            nome: 'Reflexão no eixo y',
            regra: () => '(x, y) → (−x, y)',
            aplicar: (x, y) => [-x, y],
            explicacao: 'Reflexão no eixo y: o eixo y funciona como um espelho; o y fica igual e o x troca de sinal.',
        },
        'reflexao-origem': {
            nome: 'Reflexão na origem (simetria central)',
            regra: () => '(x, y) → (−x, −y)',
            aplicar: (x, y) => [-x, -y],
            explicacao: 'Reflexão na origem: os dois sinais trocam. É o mesmo que girar 180° em torno da origem.',
        },
        'reflexao-bissetriz': {
            nome: 'Reflexão na reta y = x',
            regra: () => '(x, y) → (y, x)',
            aplicar: (x, y) => [y, x],
            explicacao: 'Reflexão na reta y = x (bissetriz dos quadrantes ímpares): o x e o y trocam de lugar.',
        },
        'rotacao-90': {
            nome: 'Rotação de 90° (sentido anti-horário)',
            regra: () => '(x, y) → (−y, x)',
            aplicar: (x, y) => [-y, x],
            explicacao: 'Rotação de 90° anti-horária em torno da origem: troca x e y de lugar e o novo x muda de sinal.',
        },
        'rotacao-180': {
            nome: 'Rotação de 180°',
            regra: () => '(x, y) → (−x, −y)',
            aplicar: (x, y) => [-x, -y],
            explicacao: 'Rotação de 180° em torno da origem: os dois sinais trocam (meia volta).',
        },
        'rotacao-270': {
            nome: 'Rotação de 90° (sentido horário) = 270° anti-horário',
            regra: () => '(x, y) → (y, −x)',
            aplicar: (x, y) => [y, -x],
            explicacao: 'Rotação de 90° horária em torno da origem: troca x e y de lugar e o novo y muda de sinal.',
        },
        homotetia: {
            nome: 'Homotetia (ampliação ou redução, razão k)',
            regra: (v) => `(x, y) → (${Transformacoes.n(v.k)} · x, ${Transformacoes.n(v.k)} · y)`,
            aplicar: (x, y, v) => [v.k * x, v.k * y],
            explicacao: 'Homotetia de centro na origem: cada ponto é multiplicado por k. A figura muda de tamanho, mas mantém a forma (fica semelhante). NÃO é isometria.',
        },
    };

    constructor() {
        super({
            id: 'transformacoes',
            nivel: 3,
            nome: 'Transformações isométricas',
            descricao: 'Translação, reflexão, rotação e homotetia (ampliação e redução) de figuras no plano cartesiano, com o desenho.',
            campos: [
                Campo.texto('pontos', 'Vértices da figura (ex.: A(1, 1) B(4, 1) C(1, 3))', 'A(1, 1) B(4, 1) C(1, 3)', { largo: true }),
                Campo.selecao('tipo', 'Transformação', Object.entries(Transformacoes.TIPOS).map(([id, t]) => [id, t.nome]), 'translacao'),
                Campo.numero('a', 'Vetor: quanto anda no x (a)', '3'),
                Campo.numero('b', 'Vetor: quanto anda no y (b)', '-2'),
                Campo.numero('k', 'Razão k (2 = dobra, 1/2 = metade, negativo = inverte)', '2'),
            ],
            dica: 'Rotações e reflexões são em torno da origem (0, 0). Para números com vírgula, separe x e y com ponto e vírgula: A(1,5; 2).',
        });
    }

    /** Número com sinal para a regra: 3 → "3", −2 → "(−2)". */
    static n(valor) {
        return Formatador.parenteses(valor);
    }

    rotulos(valores) {
        const translacao = valores.tipo === 'translacao';
        return {
            a: translacao ? 'Vetor: quanto anda no x (a)' : null,
            b: translacao ? 'Vetor: quanto anda no y (b)' : null,
            k: valores.tipo === 'homotetia' ? 'Razão k (2 = dobra, 1/2 = metade, negativo = inverte)' : null,
        };
    }

    /** Lê "A(1, 1) B(4, 1)" ou "(1;1) (4;1)". Sem letras, usa A, B, C... */
    static lerPontos(texto) {
        const achados = [...String(texto || '').matchAll(/([A-Za-z]?)\s*\(([^()]*)\)/g)];
        if (!achados.length) {
            throw new ErroEntrada('Escreva os vértices entre parênteses, por exemplo: A(1, 1) B(4, 1) C(1, 3).');
        }
        return achados.map((achado, i) => {
            const nome = (achado[1] || String.fromCharCode(65 + i)).toUpperCase();
            const dentro = achado[2].trim();
            const partes = dentro.includes(';') ? dentro.split(';') : dentro.split(/,\s*|\s+/);
            if (partes.length !== 2) {
                throw new ErroEntrada(`O ponto ${nome}(${dentro}) precisa de duas coordenadas: x e y.`);
            }
            return { nome, x: Leitor.numero(partes[0], `x de ${nome}`), y: Leitor.numero(partes[1], `y de ${nome}`) };
        });
    }

    /** Ponto escrito: A(1, −2). */
    static escrever(nome, x, y) {
        return `${nome}(${Formatador.numero(x)}, ${Formatador.numero(y)})`;
    }

    calcular(valores) {
        const f = Formatador.numero;
        const tipo = Transformacoes.TIPOS[valores.tipo] || Transformacoes.TIPOS.translacao;
        const pontos = Transformacoes.lerPontos(valores.pontos);
        const homotetia = valores.tipo === 'homotetia';
        const vetor = valores.tipo === 'translacao'
            ? { a: Leitor.numero(valores.a, 'Vetor (a)'), b: Leitor.numero(valores.b, 'Vetor (b)') }
            : homotetia ? { k: Leitor.numero(valores.k, 'Razão k') } : {};
        if (homotetia && vetor.k === 0) throw new ErroEntrada('Com k = 0 todos os pontos vão para a origem: use k diferente de zero.');

        const zerar = (v) => (Math.abs(v) < 1e-12 ? 0 : v);
        const imagens = pontos.map((p) => {
            const [x, y] = tipo.aplicar(p.x, p.y, vetor).map(zerar);
            return { nome: p.nome + '′', x, y };
        });

        const resultado = new Resultado();
        resultado.passo(tipo.explicacao);
        if (valores.tipo === 'translacao') resultado.passo(`Vetor da translação: v = (${f(vetor.a)}, ${f(vetor.b)}).`);
        resultado.passo(`Regra: <b>${tipo.regra(vetor)}</b>`);

        pontos.forEach((p, i) => {
            const q = imagens[i];
            const conta = valores.tipo === 'translacao'
                ? ` = (${f(p.x)} + ${Transformacoes.n(vetor.a)}, ${f(p.y)} + ${Transformacoes.n(vetor.b)})`
                : homotetia ? ` = (${Transformacoes.n(vetor.k)} · ${Transformacoes.n(p.x)}, ${Transformacoes.n(vetor.k)} · ${Transformacoes.n(p.y)})` : '';
            resultado.passo(`${Transformacoes.escrever(p.nome, p.x, p.y)} → ${q.nome}${conta} = <b>(${f(q.x)}, ${f(q.y)})</b>`);
        });

        if (homotetia) {
            Transformacoes.semelhanca(pontos, imagens, vetor.k, resultado);
        } else if (pontos.length >= 2) {
            // Isometria: as medidas não mudam (confere com o primeiro lado)
            const [p, q] = pontos;
            const [p2, q2] = imagens;
            const lado = Math.hypot(q.x - p.x, q.y - p.y);
            const lado2 = Math.hypot(q2.x - p2.x, q2.y - p2.y);
            resultado.passo(
                `Confira que é isometria (as distâncias não mudam): ${p.nome}${q.nome} = √((${f(q.x)} − ${Transformacoes.n(p.x)})² + (${f(q.y)} − ${Transformacoes.n(p.y)})²) ${Formatador.igualOuAprox(lado)} ` +
                `e ${p2.nome}${q2.nome} ${Formatador.igualOuAprox(lado2)} ✓`
            );
        }
        if (pontos.length >= 3 && !homotetia) {
            const reflexao = valores.tipo.startsWith('reflexao') && valores.tipo !== 'reflexao-origem';
            resultado.passo(reflexao
                ? 'A figura nova é congruente à original, mas fica espelhada (a ordem dos vértices inverte o sentido).'
                : 'A figura nova é congruente à original: mesmos lados, mesmos ângulos e mesma área.');
        }

        resultado.passo('No gráfico: a figura original tem contorno contínuo e a figura nova (com ′) tem contorno tracejado.', null);

        const resposta = imagens.map((q) => Transformacoes.escrever(q.nome, q.x, q.y)).join(' &nbsp; ');
        return resultado
            .definirResposta(`<mark>${resposta}</mark>`)
            .comGrafico(Transformacoes.grafico(pontos, imagens));
    }

    /** Homotetia: lados multiplicados por |k| e área por k². */
    static semelhanca(pontos, imagens, k, resultado) {
        const f = Formatador.numero;
        const modulo = Math.abs(k);
        resultado.passo(modulo > 1 ? `|k| = ${f(modulo)} > 1: ampliação.` : modulo < 1 ? `|k| = ${f(modulo)} < 1: redução.` : '|k| = 1: o tamanho não muda.');
        if (k < 0) resultado.passo('k negativo: a figura nova fica do outro lado da origem (girada 180°).');
        if (pontos.length >= 2) {
            const [p, q] = pontos;
            const [p2, q2] = imagens;
            const lado = Math.hypot(q.x - p.x, q.y - p.y);
            const lado2 = Math.hypot(q2.x - p2.x, q2.y - p2.y);
            resultado.passo(`Os lados ficam multiplicados por |k|: ${p.nome}${q.nome} ${Formatador.igualOuAprox(lado)} e ${p2.nome}${q2.nome} ${Formatador.igualOuAprox(lado2)} = ${f(modulo)} × ${f(lado)} ✓`);
        }
        if (pontos.length >= 3) {
            const area = (lista) => Math.abs(lista.reduce((soma, v, i) => {
                const w = lista[(i + 1) % lista.length];
                return soma + v.x * w.y - w.x * v.y;
            }, 0)) / 2;
            resultado.passo(`A área fica multiplicada por k² = ${f(k * k)}: área original ${Formatador.igualOuAprox(area(pontos))} e área nova ${Formatador.igualOuAprox(area(imagens))}.`);
            resultado.passo('Os ângulos não mudam: as duas figuras são semelhantes.');
        }
    }

    /** Gráfico com as duas figuras na mesma escala nos dois eixos (a figura não fica achatada). */
    static grafico(pontos, imagens) {
        const todos = [...pontos, ...imagens, { x: 0, y: 0 }];
        const xs = todos.map((p) => p.x);
        const ys = todos.map((p) => p.y);
        let [x0, x1, y0, y1] = [Math.min(...xs) - 1, Math.max(...xs) + 1, Math.min(...ys) - 1, Math.max(...ys) + 1];

        // O quadro do gráfico é mais largo que alto (cerca de 1,8 : 1)
        const proporcao = 1.8;
        const largura = Math.max(x1 - x0, (y1 - y0) * proporcao);
        const altura = largura / proporcao;
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        [x0, x1, y0, y1] = [cx - largura / 2, cx + largura / 2, cy - altura / 2, cy + altura / 2];

        const desenho = (lista) => (lista.length >= 2 ? lista : []);
        return {
            intervaloX: [x0, x1],
            intervaloY: [y0, y1],
            poligonos: [
                { vertices: desenho(pontos) },
                { vertices: desenho(imagens) },
            ],
            pontos: [...pontos, ...imagens].map((p) => ({ x: p.x, y: p.y, rotulo: p.nome })),
        };
    }
}
