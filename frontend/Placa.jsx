import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const mola = { type: "spring", stiffness: 420, damping: 32 };
const FOCOS = ["programacao", "tudo", "ensino"];

// Trilhas da placa: a linha se desenha na abertura e depois um pulso percorre cada uma.
const TRILHAS = [
  "M0 38 H420 L458 76 H760 L800 36 H1400",
  "M0 60 H380 L440 120",
  "M1400 74 H1240 L1200 114",
  "M700 0 V210 L728 238 V420 L690 458 V640",
  "M0 604 H560 L596 568 H980 L1016 604 H1400",
  "M1400 560 H1100 L1072 532",
];

function Trilhas() {
  return (
    <svg className="trilhas" viewBox="0 0 1400 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {TRILHAS.map((d, i) => (
        <g key={d}>
          <motion.path d={d} className="trilha" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: i * 0.1, ease: "easeInOut" }} />
          <path d={d} pathLength="100" className="pulso" style={{ animationDelay: `${1.4 + i * 0.9}s` }} />
        </g>
      ))}
    </svg>
  );
}

// Escreve o título letra por letra quando o foco muda.
function Digitado({ texto }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(texto.length); return; }
    setN(0);
    const id = setInterval(() => setN((v) => {
      if (v >= texto.length) { clearInterval(id); return v; }
      return v + 1;
    }), 22);
    return () => clearInterval(id);
  }, [texto]);
  return (
    <p className="titulo" aria-label={texto}>
      <span aria-hidden="true">{texto.slice(0, n)}<i className="cursor" /><span className="resto">{texto.slice(n)}</span></span>
    </p>
  );
}

function Chave({ focos, foco, mudar }) {
  return (
    <nav className="chave" aria-label="Foco do currículo">
      {FOCOS.map((id) => (
        <a key={id} href={id === "tudo" ? "?" : `?foco=${id}`} aria-current={id === foco ? "page" : undefined}
          onClick={(e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); mudar(id); }}>
          {id === foco && <motion.span layoutId="botao-da-chave" className="deslizante" transition={mola} />}
          <span className="rotulo">{focos[id].rotulo}</span>
        </a>
      ))}
    </nav>
  );
}

function Chip({ pinos, contar, tag, setTag }) {
  return (
    <div className="circuito">
      <div className="chip" role="group" aria-label="Filtrar por tecnologia">
        {pinos.map((nome, i) => {
          const esquerda = i < pinos.length / 2;
          const linha = i % (pinos.length / 2);
          const ativo = tag === nome;
          const espera = 0.35 + linha * 0.09;
          return (
            <button key={nome} type="button" className={`pino ${esquerda ? "" : "direita"}`}
              style={{ gridRow: linha + 1 }} aria-pressed={ativo} disabled={!contar(nome)}
              onClick={() => setTag(ativo ? null : nome)}>
              <motion.span className="nome" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: espera + 0.2 }} whileTap={{ scale: 0.92 }}>{nome}</motion.span>
              <motion.span className="contato" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
                transition={{ ...mola, delay: espera }} style={{ originX: esquerda ? 1 : 0 }}>
                {ativo && <motion.i className="corrente" initial={{ x: esquerda ? "-100%" : "250%" }}
                  animate={{ x: esquerda ? "250%" : "-100%" }} transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }} />}
              </motion.span>
            </button>
          );
        })}
        <motion.div className="corpo" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.4, ease: "easeOut" }}>
          <i className={`led ${tag ? "ligado" : ""}`} />
          <AnimatePresence mode="popLayout" initial={false}>
            {tag && (
              <motion.div key={tag} className="mostrador" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }} transition={mola}>
                <strong>{contar(tag)}</strong>
                <span>{contar(tag) === 1 ? "item" : "itens"}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
      <p className="leitura" aria-live="polite">
        {tag
          ? <><a href="#conteudo">Ver onde usei {tag}</a> ou <button type="button" onClick={() => setTag(null)}>mostrar tudo</button></>
          : "Toque em um pino para ver onde usei a tecnologia."}
      </p>
    </div>
  );
}

export default function Placa({ dados, base, foco, mudarFoco, contar, tag, setTag }) {
  const atual = dados.focos[foco];
  return (
    <header className="placa">
      <Trilhas />
      <div className="placa-dentro">
        <div>
          <h1>{dados.nome}</h1>
          <Digitado texto={atual.titulo} />
          <div className="resumo">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={foco} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}>{atual.resumo}</motion.p>
            </AnimatePresence>
          </div>
          <Chave focos={dados.focos} foco={foco} mudar={mudarFoco} />
          <div className="acoes">
            <motion.a whileHover={{ y: -2 }} whileTap={{ y: 1 }} className="botao" href={`https://wa.me/${dados.whatsapp}`}>Conversar no WhatsApp</motion.a>
            <motion.a whileHover={{ y: -2 }} whileTap={{ y: 1 }} className="botao vazado" href={`${base}curriculo.pdf`} download={`Curriculo - ${dados.nome}.pdf`}>Baixar PDF</motion.a>
          </div>
        </div>
        <Chip pinos={dados.pinos} contar={contar} tag={tag} setTag={setTag} />
      </div>
    </header>
  );
}
