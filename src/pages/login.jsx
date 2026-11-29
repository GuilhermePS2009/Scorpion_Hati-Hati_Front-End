import { Link, useNavigate } from "react-router-dom";
import "./css/login.css";
import { useEffect, useState } from "react";
import api from "../services/api";
import { jsx } from "react/jsx-runtime";
import { AxiosError } from "axios";

const formVazio = {
    nome: "",
    senha: ""
}

function Login() {
    const navegacao = useNavigate();

    const [form, setForm] = useState(formVazio)
    const [usuario, setUsuario] = useState()

    async function entrar(e)
    {
        e.preventDefault()

        const dadosLogin = {
            nomeUsuario: form.nome,
            senha: form.senha
        }

        try {
            const response = await api.post("http://localhost:8080/usuarios/entrar", dadosLogin)
            
                setUsuario(response.data.u)
                localStorage.setItem("usuario", JSON.stringify(response.data.u))

                if(response.data.u.tipo == true)
                    navegacao("/perfilContratante")
                else
                    navegacao("/perfilPrestador")
            
            
        } catch (err) {
            if(err.toString().slice(-3) == "400")
                alert("Um ou mais campos estão vazios! Certifique-se de preencher todos os campos.") 
            else if(err.toString().slice(-3) == "401")
                alert("Senha incorreta!")
            else if(err.toString().slice(-3) == 404)
                alert(`O usuário ${dadosLogin.nomeUsuario} não existe! Verifique se digitou o nome corretamente.`)
        } 
    }

    function mudar(e)
    {
        setForm({...form, [e.target.name]: e.target.value})
    }

  return (
    <>
        <div className="login-topo">
            <h1 className="login-titulo">Hati-Hati</h1>
            <span className="login-lema">Cuidar é prioridade, pois da oportunidade</span>
        </div>
        <div className="login-conteudo">
            <img className="login-cachorro" src="src/assets/Gold.png"/>
            <div className="login-card">
                <form onSubmit={entrar}>
                    <span className="login-card-titulo">Login</span>
                    <input className="login-input" name="nome" type="text" placeholder="Nome de Usuário" onChange={mudar}/>
                    <input className="login-input" name="senha" type="password" placeholder="Senha" onChange={mudar}/>

                    <button type="submit" className="login-botao">Entrar</button><br></br>
                    <span className="login-texto">Não possui conta?</span>
                </form>
                <Link to="/Cadastro" className="login-link">
                    <span className="login-link">Cadastre-se</span><br></br>
                </Link>
            </div>
            <img className="login-cachorro" src="src/assets/GoldRoupa.png"/>
        </div>
    </>
  )
}

export default Login