import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import Placa from "./Placa.jsx";

const mola = { type: "spring", stiffness: 300, damping: 34 };

function lerFoco(focos) {
  const pedido = new URLSearchParams(location.search).get("foco");
  return pedido in focos ? pedido : "tudo";
}

// Escolhe e ordena o conteúdo conforme o foco.
function montar(dados, foco) {
  const doFoco = (e) => (e.foco === foco ? 0 : 1);
  return {
    experiencias: [...dados.experiencias].sort((a, b) => doFoco(a) - doFoco(b)),
    projetos: foco === "ensino" ? [] : dados.projetos,
    competencias: dados.competencias.filter((c) => foco === "tudo" || c.focos.includes(foco)),
    certificados: dados.certificados,
  };
}

function Secao({ titulo, children }) {
  return (
    <motion.section layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={mola}>
      <h2>{titulo}</h2>
      {children}
    </motion.section>
  );
}

function Lista({ itens, chave, className = "", desenhar }) {
  return (
    <div className={`itens ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        {itens.map((item) => (
          <motion.article key={item[chave]} layout="position" initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={mola}>
            {desenhar(item)}
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  );
}

// Trilha que acende na lateral conforme a pessoa rola a página.
function TrilhaDeLeitura({ alvo }) {
  const { scrollYProgress } = useScroll({ target: alvo, offset: ["start center", "end end"] });
  const progresso = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  return <div className="lateral" aria-hidden="true"><motion.i style={{ scaleY: progresso }} /></div>;
}

export default function App({ dados, base }) {
  const [foco, setFoco] = useState(() => lerFoco(dados.focos));
  const [tag, setTag] = useState(null);
  const conteudo = useRef(null);

  useEffect(() => {
    const voltar = () => { setFoco(lerFoco(dados.focos)); setTag(null); };
    addEventListener("popstate", voltar);
    return () => removeEventListener("popstate", voltar);
  }, [dados]);
  useEffect(() => { document.title = `${dados.nome} | ${dados.focos[foco].titulo}`; }, [dados, foco]);

  function mudarFoco(novo) {
    if (novo === foco) return;
    history.pushState(null, "", novo === "tudo" ? location.pathname : `?foco=${novo}`);
    setFoco(novo);
    setTag(null);
  }

  const d = useMemo(() => montar(dados, foco), [dados, foco]);
  const contar = (t) => [...d.experiencias, ...d.projetos, ...d.certificados].filter((i) => i.tags.includes(t)).length;
  const filtrar = (itens) => (tag ? itens.filter((i) => i.tags.includes(tag)) : itens);

  const experiencias = filtrar(d.experiencias);
  const projetos = filtrar(d.projetos);
  const certificados = filtrar(d.certificados);

  const blocoExperiencia = experiencias.length > 0 && (
    <Secao key="experiencia" titulo="Experiência">
      <Lista itens={experiencias} chave="cargo" desenhar={(e) => (
        <div className="exp">
          <div className="quando"><strong>{e.duracao}</strong><span>{e.periodo}</span></div>
          <div>
            <h3>{e.cargo}</h3>
            <p className="onde">{e.empresa}, {e.local}</p>
            {e.atividades.length > 0 && <ul>{e.atividades.map((a) => <li key={a}>{a}</li>)}</ul>}
          </div>
        </div>
      )} />
    </Secao>
  );
  const blocoProjetos = projetos.length > 0 && (
    <Secao key="projetos" titulo="Projetos">
      <Lista itens={projetos} chave="nome" className="projetos" desenhar={(p) => (
        <>
          <h3><a href={p.url}>{p.nome}</a></h3>
          <p>{p.descricao}</p>
          <p className="onde">{p.tipo} em {p.tags.join(", ")}</p>
        </>
      )} />
    </Secao>
  );

  return (
    <>
      <a className="pular" href="#conteudo">Ir para o currículo</a>
      <Placa dados={dados} base={base} foco={foco} mudarFoco={mudarFoco} contar={contar} tag={tag} setTag={setTag} />

      <main id="conteudo" ref={conteudo}>
        <TrilhaDeLeitura alvo={conteudo} />
        <AnimatePresence mode="popLayout" initial={false}>
          {foco === "programacao" ? [blocoProjetos, blocoExperiencia] : [blocoExperiencia, blocoProjetos]}
          {!tag && (
            <Secao key="competencias" titulo="Competências">
              <dl className="itens competencias">
                {d.competencias.map((c) => <div key={c.grupo}><dt>{c.grupo}</dt><dd>{c.itens.join(", ")}</dd></div>)}
              </dl>
            </Secao>
          )}
          {!tag && (
            <Secao key="formacao" titulo="Formação">
              <div className="itens">
                {dados.formacao.map((f) => <article key={f.curso}><h3>{f.curso}</h3><p className="onde">{f.instituicao}, {f.periodo}</p></article>)}
              </div>
            </Secao>
          )}
          {certificados.length > 0 && (
            <Secao key="certificados" titulo="Certificados">
              <Lista itens={certificados} chave="nome" className="certificados" desenhar={(c) => (
                <><h3>{c.nome}</h3><p className="onde">{c.instituicao}, {c.data}</p></>
              )} />
            </Secao>
          )}
        </AnimatePresence>
      </main>

      <footer>
        <div className="rodape-dentro">
          <p>{dados.cidade}</p>
          <p><a href={`tel:+${dados.whatsapp}`}>{dados.telefone}</a></p>
          <p><a href={`mailto:${dados.email}`}>{dados.email}</a></p>
          <p className="links">{dados.links.map((l) => <a key={l.nome} href={l.url}>{l.nome}</a>)}</p>
        </div>
      </footer>
    </>
  );
}
