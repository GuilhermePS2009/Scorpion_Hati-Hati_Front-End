import { Link, useNavigate } from "react-router-dom";
import './css/cadastro.css'
import { useState, useEffect } from "react";
import api from "../services/api";


const formVazio = {
  nome: "",
  senha: "",
  cidade: "",
  estado: "",
  cep: "",
  tipoUsuario: false
}

function cadastro() {
  const [form, setForm] = useState(formVazio)
  const [usuario, setUsuario] = useState()
  const navegacao = useNavigate()

  function mudar(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function mudarCheckbox(e) {
    setForm({ ...form, [e.target.name]: e.target.value == "Contratante"})
    console.log(e.target.value)
  }

  /*function mudarSelect(e) {
    let estado = siglaParaEstado[e.target.value]
    // console.log(estado)
    setForm({ ...form, [e.target.name]: estado})
  }*/

  async function enviar(e){
    e.preventDefault()

    
      const cepLimpo = form.cep.replace(/\D/g, "");

      if (cepLimpo.length !== 8) {
        alert("O CEP deve conter exatamente 8 números.");
        return;
      }

      const novoUsuario = {
        nome: form.nome,
        senha: form.senha,
        cidade: form.cidade,
        estado: form.estado,
        cep: cepLimpo,
        tipo: form.tipo
      };

    try {
      if (form.tipo == true) // contratante
      {
        const response = await api.post("http://localhost:8080/contratantes/cadastrar", novoUsuario)
        setUsuario(response.data)
        localStorage.setItem("usuario", JSON.stringify(response.data))

        navegacao("/perfilContratante")
      }
      else // prestador
      {
        const response = await api.post("http://localhost:8080/prestadores/cadastrar", novoUsuario)
        setUsuario(response.data)
        localStorage.setItem("usuario", JSON.stringify(response.data))
        
        navegacao("/perfilPrestador")
      }
      } catch (err) {
      console.error("Erro ao criar o usuário:", err);
      alert("Não foi possível criar o usuário.");
    }
  }

  return (
    <>
      <div className="cadastroFolha">
        <p className="um">Cadastro</p>

        <form onSubmit={enviar}>
          <div className="campo">
            <label>Nome de usuário:</label>
            <input type="text" name="nome" onChange={mudar} required />
          </div>

          <div className="campo">
            <label>E-mail:</label>
            <input type="text" name="email" onChange={mudar} required />
          </div>

          <div className="campo">
            <label>Senha:</label>
            <input type="password" name="senha" onChange={mudar} required />
          </div>

          <div className="campo">
            <label>Cidade:</label>
            <input type="text" name="cidade" onChange={mudar} required />
          </div>

          <div className="campo">
            <label>Estado:</label>
            <select name="estado" onChange={mudar} required defaultValue="">
              <option value="" disabled>Selecione</option>
              <option value="AC">Acre</option>
            <option value="AL">Alagoas</option>
            <option value="AP">Amapá</option>
            <option value="AM">Amazonas</option>
            <option value="BA">Bahia</option>
            <option value="CE">Ceará</option>
            <option value="DF">Distrito Federal</option>
            <option value="ES">Espírito Santo</option>
            <option value="GO">Goiás</option>
            <option value="MA">Maranhão</option>
            <option value="MT">Mato Grosso</option>
            <option value="MS">Mato Grosso do Sul</option>
            <option value="MG">Minas Gerais</option>
            <option value="PA">Pará</option>
            <option value="PB">Paraíba</option>
            <option value="PR">Paraná</option>
            <option value="PE">Pernambuco</option>
            <option value="PI">Piauí</option>
            <option value="RJ">Rio de Janeiro</option>
            <option value="RN">Rio Grande do Norte</option>
            <option value="RS">Rio Grande do Sul</option>
            <option value="RO">Rondônia</option>
            <option value="RR">Roraima</option>
            <option value="SC">Santa Catarina</option>
            <option value="SP">São Paulo</option>
            <option value="SE">Sergipe</option>
            <option value="TO">Tocantins</option>

            </select>
          </div>

          <div className="campo">
            <label>CEP:</label>
            
              <input
                type="text"
                name="cep"
                placeholder="00000-000"
                maxLength={9}
                inputMode="numeric"
                onChange={mudar}
                required
              />

          </div>

          
            <div className="opcao">
              <input
                type="radio"
                id="tipo-contratante"
                name="tipo"
                value="Contratante"
                onChange={mudarCheckbox}
                required
              />
              <label htmlFor="tipo-contratante">
                Contratante
              </label>
            </div>

            <div className="opcao">
              <input
                type="radio"
                id="tipo-prestador"
                name="tipo"
                value="Prestador"
                onChange={mudarCheckbox}
                required
              />
              <label htmlFor="tipo-prestador">
                Prestador
              </label>
            </div>


          <button type="submit">Criar</button>

          <Link to="/Login" className="cadastro-link">Fazer login</Link>
        </form>
      </div>
    </>
  )
}

export default cadastro