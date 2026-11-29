import { Link } from "react-router-dom";
import './css/feedPrestador.css'
import { useEffect, useState } from "react";
import api from "../services/api";

const tiposFiltro = {
  "Área de Serviço": ["Cuidador de idosos", "Cuidador infantil", "Cuidador de pessoas com deficiência (PcD)", "Cuidador de pessoas com doenças crônicas", "Cuidador pós-operatório", "Enfermagem", "Psicologia", "Psiquiatria", "Neuropsicologia", "Psicopedagogia", "Fisioterapia", "Acupuntura", "Intérprete de Libras", "Babá"],
  "Local": ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"],
  3: ["3.1", "3.2", "3.3", "3.4", "3.5"],
};

function FeedPrestador() {
  const [vagas, setVagas] = useState([]);
  const [vagaEnviando, setVagaEnviando] = useState(null);
  useEffect(() => {
  const usuarioSalvo = JSON.parse(
    localStorage.getItem("usuario") || "null"
  );

  console.log("ID do usuário:", usuarioSalvo?.id);
  console.log("Tipo do usuário:", usuarioSalvo?.tipo);
}, []);

  // estados do filtro (precisam ficar DENTRO do componente)
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [tipoAberto, setTipoAberto] = useState(null);
  const [filtros, setFiltros] = useState({ 1: null, 2: null, 3: null });

  const selecionados = Object.values(filtros).filter(Boolean);

  function escolherOpcao(tipo, opcao) {
    // clicar de novo na mesma opção desmarca
    setFiltros({ ...filtros, [tipo]: filtros[tipo] === opcao ? null : opcao });
  }

  useEffect(() => {
    carregarVagas()
  }, []);

  function carregarVagas(){
    return api
      .get("/vagas/GetAll")
      .then((response) => setVagas(response.data))
      .catch((err) => console.error("Ops! Ocorreu um erro: " + err))
  }


  async function candidatarSe(idVaga) {
    if (vagaEnviando !== null) return;

    let usuarioSalvo;

    try {
      usuarioSalvo = JSON.parse(
        localStorage.getItem("usuario") || "null"
      );
    } catch {
      alert("Faça login novamente para se candidatar.");
      return;
    }

    if (!usuarioSalvo?.id || usuarioSalvo.tipo !== false) {
      alert("Entre com uma conta de prestador para se candidatar.");
      return;
    }

    setVagaEnviando(idVaga);

    try {
      await api.post(
        `/candidaturas/vaga/${idVaga}/prestador/${usuarioSalvo.id}`
      );

      alert("Candidatura enviada com sucesso!");
    } catch (erro) {
      console.error("Erro ao enviar candidatura:", erro);

      if (erro.response?.status === 409) {
        alert("A candidatura já existe ou não pode ser enviada.");
      } else {
        alert(
          "Não foi possível confirmar a candidatura. Verifique antes de tentar novamente."
        );
      }
    } finally {
      setVagaEnviando(null);
    }
  }



  return (
    <>
      <div className="botoes">
        <Link to="/feedPrestador">
          <div className="botao botaoSel"><img src="src/assets/feedFoto.png" alt="Img da Feed"/>Feed</div>
        </Link>
        <Link to="/chat" state={{ tipoUsuario: "prestador" }}>
        <div className="botao">
          <img src="src/assets/chatFoto.png" alt="Img do Chat"/>
          Chat
        </div>
        </Link>
        <Link to="/perfilPrestador">
          <div className="botao"><img src="src/assets/perfilFoto.png" alt="Img do Perfil"/>Perfil</div>
        </Link>
      </div>

      <main className="conteudoP">
        <input type="search" placeholder="Pesquisar..." aria-label="Pesquisar"/>

        <div className="filtro-boxP">
          <button
            type="button"
            className="filtro-botaoP"
            onClick={() => setFiltroAberto(!filtroAberto)}
            aria-expanded={filtroAberto}
          >
            <span className="icone-filtroP" aria-hidden="true"></span>
            <span>{selecionados.length > 0 ? selecionados.join(", ") : "Todos"}</span>
          </button>

          {filtroAberto && (
            <div className="filtro-painelP">
              {Object.keys(tiposFiltro).map((tipo) => (
                <div key={tipo} className="filtro-tipoP">
                  <button
                    type="button"
                    className={"filtro-tipo-botaoP" + (filtros[tipo] ? " ativo" : "")}
                    onClick={() => setTipoAberto(tipoAberto === tipo ? null : tipo)}
                  >
                    {tipo}
                  </button>

                  {tipoAberto === tipo && (
                    <div className="filtro-opcoesP">
                      {tiposFiltro[tipo].map((op) => (
                        <button
                          type="button"
                          key={op}
                          className={"filtro-opcaoP" + (filtros[tipo] === op ? " sel" : "")}
                          onClick={() => escolherOpcao(tipo, op)}
                        >
                          {op}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lista-vagas">
          {vagas.map((v) => (
            <div className="vaga" key={v.id}>
              {v.tipoServico && <p className="vaga-titulo">{v.tipoServico}</p>}
              {v.dataHoraVaga && <p>Data e hora: {new Date(v.dataHoraVaga).toLocaleString()}</p>}
              {v.localizacao && <p>Localização: {v.localizacao}</p>}
              {v.nomeContratante && <p>Contratante: {v.nomeContratante}</p>}
              {v.pessoaCuidada && <p>Cuidado: {v.pessoaCuidada}</p>}

                  <button
                    type="button"
                    disabled={vagaEnviando !== null}
                    onClick={() => candidatarSe(v.id)}
                  >
                    {vagaEnviando === v.id
                      ? "Enviando..."
                      : "Candidatar-se"}
                  </button>


            </div>
          ))}
        </div>
      </main>
    </>
  )
}

export default FeedPrestador