// Identificação de marca (trazida de js/precos.js do projeto).
(() => {
function normalizar(texto = "") {
    return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

const ABREVIACOES = { bco: "Branco", parb: "Parboilizado", parboil: "Parboilizado", int: "Integral", integ: "Integral", desn: "Desnatado", semi: "Semidesnatado" };
const VARIACOES = new Set(["branco", "integral", "parboilizado", "agulhinha", "tipo", "carioca", "preto", "fradinho", "tradicional", "extra",
    "fino", "grosso", "longo", "desnatado", "semidesnatado", "refinado", "cristal", "organico", "fresco", "natural"]);
const RUIDO = new Set(["de", "da", "do", "das", "dos", "e", "em", "com", "para", "pct", "pacote", "pc", "sc", "saco", "fd", "fardo",
    "cx", "caixa", "un", "und", "unid", "kg", "kgs", "g", "gr", "l", "lt", "ml", "emb", "tp"]);
const titulo = t => t.charAt(0).toUpperCase() + t.slice(1);

function formatarTamanho(quantidade, unidade) {
    if (!(quantidade > 0) || (unidade !== "kg" && unidade !== "l")) return "";
    const num = n => String(+n.toFixed(2)).replace(".", ",");
    if (quantidade < 1) return `${Math.round(quantidade * 1000)} ${unidade === "kg" ? "g" : "ml"}`;
    return `${num(quantidade)} ${unidade === "kg" ? "kg" : "L"}`;
}

function tamanhoDoTexto(texto, unidade) {
    const m = String(texto).toLowerCase().match(/(?<![a-z0-9])(\d+(?:[.,]\d+)?)\s*(kg|g|gr|ml|l|lt)(?![a-z])/);
    if (!m) return null;
    const n = Number(m[1].replace(",", "."));
    const fator = { kg: 1, g: .001, gr: .001, ml: .001, l: 1, lt: 1 }[m[2]];
    const ehMassa = ["kg", "g", "gr"].includes(m[2]);
    if ((unidade === "kg") !== ehMassa) return null;
    return n * fator;
}

// Separa a descrição em marca, variação (branco, tipo 1...) e tamanho. Heurística: o que sobra depois de tirar
// o nome do produto, as variações conhecidas, o tamanho e palavras soltas é a marca (siglas de 1-2 letras, cortadas pela nota, são ignoradas).
function analisarDescricao(descricao = "", nomeProduto = "", unidade = "kg", quantidade = null) {
    const tamanhoNum = quantidade > 0 ? quantidade : tamanhoDoTexto(descricao, unidade);
    const doProduto = new Set(normalizar(nomeProduto).split(" ").filter(Boolean));
    const limpo = normalizar(String(descricao)
        .replace(/\d+\s*x\s*\d+(?:[.,]\d+)?\s*(?:kg|g|gr|ml|l|lt)\b/gi, " ")
        .replace(/\d+(?:[.,]\d+)?\s*(?:kg|kgs|g|gr|ml|l|lt)\b/gi, " "));
    const variacao = [], marca = [];
    for (const bruto of limpo.split(" ").filter(Boolean)) {
        const t = ABREVIACOES[bruto] ? normalizar(ABREVIACOES[bruto]) : bruto;
        if (doProduto.has(t) || doProduto.has(bruto) || RUIDO.has(t)) continue;
        const tipo = t.match(/^t(?:p)?(\d)$/);
        if (tipo) { variacao.push(`Tipo ${tipo[1]}`); continue; }
        if (VARIACOES.has(t)) { variacao.push(titulo(t)); continue; }
        if (/\d/.test(t) || t.length <= 2) continue;
        marca.push(titulo(t));
    }
    return {
        marca: marca.slice(0, 3).join(" "),
        variacao: [...new Set(variacao)].join(" "),
        tamanho: formatarTamanho(tamanhoNum, unidade)
    };
}

window.analisarDescricao = analisarDescricao;
})();
