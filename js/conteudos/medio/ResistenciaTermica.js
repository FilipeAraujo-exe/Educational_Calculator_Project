/**
 * Resistência térmica de uma parede (física térmica):
 *   R = e ÷ λ para cada camada; camadas em série somam: R = R₁ + R₂ + …
 *   Com a área e a diferença de temperatura: Φ = A · ΔT ÷ R.
 */
class ResistenciaTermica extends Conteudo {
    constructor() {
        super({
            id: 'resistencia-termica',
            nivel: 3,
            nome: 'Resistência térmica (R)',
            descricao: 'Resistência térmica R = espessura ÷ condutividade de uma ou mais camadas (parede, isolamento) e o calor que atravessa.',
            campos: [
                Campo.selecao('tipo', 'Parede', [
                    ['camada', 'uma camada só'],
                    ['camadas', 'várias camadas (em série)'],
                ], 'camada'),
                Campo.numero('e', 'Espessura e (cm)', '15', { positivo: true }),
                Campo.numero('lambda', 'Condutividade λ (W/(m·K))', '0,72', { positivo: true }),
                Campo.texto('lista', 'Camadas: espessura (cm) e λ, separadas por ;', '2 1,15; 15 0,72; 2 1,15', { largo: true }),
                Campo.numero('area', 'Área A (m²), opcional', '10', { positivo: true }),
                Campo.numero('dt', 'Diferença de temperatura ΔT (°C), opcional', '20', { positivo: true }),
            ],
        });
    }

    rotulos(valores) {
        const varias = valores.tipo === 'camadas';
        return {
            e: varias ? null : 'Espessura e (cm)',
            lambda: varias ? null : 'Condutividade λ (W/(m·K))',
            lista: varias ? 'Camadas: espessura (cm) e λ, separadas por ;' : null,
        };
    }

    /** Lê "2 1,15; 15 0,72" como [[2, 1.15], [15, 0.72]]. */
    lerCamadas(texto) {
        const camadas = String(texto || '')
            .split(/[;\n]+/)
            .map((parte) => parte.trim())
            .filter(Boolean)
            .map((parte) => {
                const numeros = parte.split(/\s+/);
                if (numeros.length !== 2) {
                    throw new ErroEntrada('Escreva cada camada como “espessura λ”, por exemplo: 15 0,72. Separe as camadas por ponto e vírgula.');
                }
                return numeros.map((n) => Leitor.numero(n, 'Camadas'));
            });
        if (!camadas.length) throw new ErroEntrada('Digite pelo menos uma camada, por exemplo: 15 0,72');
        return camadas;
    }

    calcular(valores) {
        const f = Formatador.numero;
        const camadas = valores.tipo === 'camadas'
            ? this.lerCamadas(valores.lista)
            : [[Leitor.numero(valores.e, 'Espessura'), Leitor.numero(valores.lambda, 'Condutividade')]];
        if (camadas.some(([e, l]) => e <= 0 || l <= 0)) {
            throw new ErroEntrada('A espessura e a condutividade devem ser maiores que zero.');
        }

        const resultado = new Resultado();
        const resistencias = camadas.map(([cm, lambda], i) => {
            const metros = cm / 100;
            const r = metros / lambda;
            const nome = camadas.length > 1 ? `R${Formatador.subscrito(i + 1)}` : 'R';
            resultado.passo(`${nome} = e ÷ λ = ${f(metros)} m ÷ ${f(lambda)} = ${f(r)} m²·K/W`);
            return r;
        });

        const total = resistencias.reduce((a, b) => a + b, 0);
        if (camadas.length > 1) {
            resultado.passo(`R<sub>total</sub> = ${resistencias.map(f).join(' + ')} = <b>${f(total)}</b> m²·K/W`);
        }
        resultado.passo(`U = 1 ÷ R = 1 ÷ ${f(total)} = ${f(1 / total)} W/(m²·K) (transmitância: quanto menor, melhor isola)`);

        let resposta = `R = <mark>${f(total)}</mark> m²·K/W`;
        const temArea = !Leitor.vazio(valores.area);
        const temDt = !Leitor.vazio(valores.dt);
        if (temArea && temDt) {
            const area = Leitor.numero(valores.area, 'Área');
            const dt = Leitor.numero(valores.dt, 'Diferença de temperatura');
            const fluxo = (area * dt) / total;
            resultado.passo(`Φ = A · ΔT ÷ R = ${f(area)} · ${f(dt)} ÷ ${f(total)} = <b>${f(fluxo)}</b> W`);
            resultado.passo(`Isso quer dizer que passam cerca de ${f(fluxo)} joules de calor pela parede a cada segundo.`, null);
            resposta += ` · Φ = <mark>${f(fluxo)}</mark> W`;
        }

        resultado.passo('Quanto maior o R, melhor a parede isola o calor. A espessura entra em metros: 15 cm = 0,15 m.', null);
        return resultado.definirResposta(resposta);
    }
}
