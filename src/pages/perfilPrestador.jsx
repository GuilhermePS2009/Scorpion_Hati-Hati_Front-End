import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import './css/perfilPrestador.css'
import './css/botao.css'

const avaliacoes = [
  { rosto: "😄", pct: 20 },
  { rosto: "🙂", pct: 20 },
  { rosto: "😐", pct: 20 },
  { rosto: "🙁", pct: 20 },
  { rosto: "😠", pct: 20 },
];

function PerfilPrestador() {
  const [anexos, setAnexos] = useState([]);
  const [foto, setFoto] = useState("src/assets/Foto.webp");
  const [menuAberto, setMenuAberto] = useState(false);
  const [usuario, setUsuario] = useState()

  function adicionarAnexos(e) {
  const novos = Array.from(e.target.files).map((arquivo) => ({
    id: `${Date.now()}-${Math.random()}`,
    nome: arquivo.name,
    tipo: arquivo.type,
    tamanho: arquivo.size,
    url: URL.createObjectURL(arquivo),
  }));

  setAnexos((atual) => [...atual, ...novos]);
  e.target.value = ""; // permite escolher o mesmo arquivo de novo
}

function removerAnexo(id) {
  setAnexos((atual) => {
    const alvo = atual.find((a) => a.id === id);
    if (alvo) URL.revokeObjectURL(alvo.url);
    return atual.filter((a) => a.id !== id);
  });
}

function formatarTamanho(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

  function escolher(e) {
    const arquivo = e.target.files[0];
    if (arquivo) setFoto(URL.createObjectURL(arquivo));
  }

  useEffect(() => {
    setUsuario(JSON.parse(localStorage.getItem("usuario")))
  }, [])

  return (
    <>
      <div className="botoes">
        <Link to="/feedPrestador">
          <div className="botao"><img src="src/assets/feedFoto.png" alt="Feed" />Feed</div>
        </Link>

        <Link to="/perfilPrestador">
          <div className="botao"><img src="src/assets/chatFoto.png" alt="Chat" />Chat</div>
        </Link>

        <Link to="/perfilPrestador">
          <div className="botao botaoSel botaoP"><img src="src/assets/perfilFoto.png" alt="Perfil" />Perfil</div>
        </Link>
      </div>

      <main className="conteudo">
        <header className="cabecalho">
          <link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0"
/>
          <label className="foto-perfil">
            <img src={foto} alt="Foto de perfil" />
            <input type="file" accept="image/*" hidden onChange={escolher} />
          </label>

          <div className="info">
            <h1>{usuario && usuario.nome}</h1>
            <p>ID: {usuario && usuario.id}</p>
          </div>

          <div className="todo-menu">
            <button
              type="button"
              className="menu"
              onClick={() => setMenuAberto(!menuAberto)}
              aria-label="Abrir menu"
              aria-expanded={menuAberto}
            />

            {menuAberto && (
              <div className="aberto" role="menu">
                <Link to="/cursos">
                <button type="button" role="menuitem">Cursos</button>
                </Link>
                <button type="button" role="menuitem">Editar perfil</button>
                <Link to="/login">
                <button type="button" role="menuitem">Deslogar</button>
                </Link>
                <button type="button" role="menuitem" className="perigo">Excluir perfil</button>
              </div>
            )}
          </div>
        </header>

        <div className="acoes">
          <Link to="/perfilPrestador" className="btn-chat">
            <img src="src/assets/chatFoto.png" alt="" />
            Chat
          </Link>

          <Link to="/calendario">
          <div className="calendario" role="img" aria-label="Calendário"></div>
          </Link>
          <div className="avaliacoes">
  {avaliacoes.map((a) => (
    <div className="avaliacao" key={a.rosto}>
      <div className="rosto">{a.rosto}</div>
    </div>
  ))}
</div>

          {/*<div className="avaliacoes">
            {avaliacoes.map((a) => (
              <div className="avaliacao" key={a.rosto} style={{ "--cor": a.cor }}>
                <div className="rosto">{a.rosto}</div>
                <span>{a.pct}%</span>
              </div>
            ))}
          </div>*/}
        </div>

        <section className="anexos">
          <label>
            <img src="src/assets/adicionarFoto.png" alt="Adicionar anexo" />
            <input type="file" multiple hidden onChange={adicionarAnexos} />
            <span>Anexos</span>
          </label>

          <div className="lista-anexos">
            {anexos.map((a) => (
              <div className="anexo" key={a.id}>
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="anexo-previa">
                  {a.tipo.startsWith("image/") ? (
                    <img src={a.url} alt={a.nome} />
                  ) : (
                    <span className="anexo-extensao">
                      {a.nome.split(".").pop().slice(0, 4)}
                    </span>
                  )}
                </a>

                <p className="anexo-nome" title={a.nome}>{a.nome}</p>
                <span className="anexo-tamanho">{formatarTamanho(a.tamanho)}</span>

                <button
                  type="button"
                  className="anexo-remover"
                  onClick={() => removerAnexo(a.id)}
                  aria-label={`Remover ${a.nome}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  )
}

export default PerfilPrestador
