import { Link } from "react-router-dom";
import './css/perfilPrestador.css'
import './css/botao.css'
import './css/cursos.css'

const categorias = [
  {
    titulo: "Libras",
    cursos: [
      { nome: "Introdução à Libras", plataforma: "Escola Virtual (gov.br)", link: "https://www.escolavirtual.gov.br/curso/11" },
      { nome: "Introdução à Libras", plataforma: "Educa", link: "https://www.cursosonlineeduca.com.br/cursos-mostra.php?id_curso=86" },
    ],
  },
  {
    titulo: "Cuidado de idosos",
    cursos: [
      { nome: "Cuidador de idosos", plataforma: "Educa", link: "https://www.cursosonlineeduca.com.br/cursos-mostra.php?id_curso=146" },
      { nome: "Cuidador de idosos", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/profissionalizantes/cuidador-de-idosos/gratis" },
      { nome: "Cuidador de idoso acamado", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/profissionalizantes/cuidador-de-idoso-acamado/gratis" },
      { nome: "Cuidador de idoso com Alzheimer", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/educacao/cuidador-de-idoso-com-alzheimer/gratis" },
      { nome: "Atenção ao idoso com demência", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/educacao/atencao-ao-idoso-com-demencia/gratis" },
    ],
  },
  {
    titulo: "Cuidado infantil",
    cursos: [
      { nome: "Cuidador infantil", plataforma: "Educa", link: "https://www.cursosonlineeduca.com.br/cursos-mostra.php?id_curso=559" },
      { nome: "Cuidador infantil e babá", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/servico-social/cuidador-infantil-e-baba/gratis" },
    ],
  },
  {
    titulo: "Deficiência e necessidades especiais",
    cursos: [
      { nome: "Cuidar de pessoas com necessidades especiais", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/enfermagem/cuidador-de-pessoas-com-deficiencia-e-necessidades-especiais/gratis" },
      { nome: "Cuidador de pessoas com deficiência e necessidades especiais", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/profissionalizantes/cuidador-de-pessoas-com-deficiencia-e-necessidades-especiais/gratis" },
      { nome: "Assistência à pessoa com deficiência", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/saude-publica/assistencia-a-pessoa-com-deficiencia/gratis" },
      { nome: "Autismo e diretrizes para o cuidado", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/servico-social/autismo-e-diretrizes-para-o-cuidado/gratis" },
      { nome: "Cuidador de criança autista", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/servico-social/cuidador-de-crianca-autista/gratis" },
      { nome: "Cuidador de criança com síndrome de Down", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/servico-social/cuidador-de-crianca-com-sindrome-de-down/gratis" },
    ],
  },
  {
    titulo: "Saúde e acompanhamento",
    cursos: [
      { nome: "Acompanhante hospitalar e cuidador", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/educacao/acompanhante-hospitalar-e-cuidador/gratis" },
      { nome: "Acompanhante terapêutico", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/servico-social/acompanhante-terapeutico/gratis" },
      { nome: "Atendimento domiciliar dos agentes de saúde", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/servico-social/atendimento-domiciliar-dos-agentes-de-saude/gratis" },
      { nome: "Feridas e curativos", plataforma: "Elevo", link: "https://elevocursos.com.br/cursos/de/saude-e-medicina/feridas-e-curativos/gratis" },
    ],
  },
];

function Cursos() {
  return (
    <>
      <div className="botoes">
        <Link to="/feedContratante">
          <div className="botao"><img src="src/assets/feedFoto.png" alt="Img da Feed" />Feed</div>
        </Link>

        <Link to="/perfilContratante">
          <div className="botao"><img src="src/assets/chatFoto.png" alt="Img do Chat" />Chat</div>
        </Link>

        <Link to="/perfilContratante">
          <div className="botao botaoSel"><img src="src/assets/perfilFoto.png" alt="Img do Perfil" />Perfil</div>
        </Link>
      </div>

      <main className="cursos-conteudo">
        <h1 className="cursos-titulo">Cursos gratuitos</h1>
        <p className="cursos-subtitulo">
          Capacitações online para quem cuida. Os links abrem em outra aba.
        </p>

        {categorias.map((cat) => (
          <section className="cursos-categoria" key={cat.titulo}>
            <h2>{cat.titulo}</h2>

            <div className="cursos-grade">
              {cat.cursos.map((c) => (
                <a
                  className="curso-card"
                  key={c.link}
                  href={c.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="curso-plataforma">{c.plataforma}</span>
                  <span className="curso-nome">{c.nome}</span>
                  <span className="curso-acessar">Acessar curso →</span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}

export default Cursos