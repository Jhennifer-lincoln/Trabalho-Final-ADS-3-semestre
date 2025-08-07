const alunoModel = require("../models/alunoModel");
const professorModel = require("../models/professorModel");
const colaboradorModel = require("../models/colaboradorModel");
const responsavelModel = require("../models/responsavelModel");

class LoginController {
    loginView(req, res) {
        res.render('login.ejs', { mensagem: null, color: null, layout: false });
    }

    async login(req, res) {
        const { usuario, senha, perfil } = req.body;
        const color = "error";
        let model;
    
        // Verificação de campos obrigatórios
        if (!usuario || !senha || !perfil || perfil === "0") {
            return res.render("login.ejs", {
                mensagem: "Todos os campos são obrigatórios",
                color,
                layout: false
            });
        }
    
        // Sanitização básica
        const usuarioSanitizado = String(usuario).trim();
        const senhaSanitizada = String(senha).trim();
    
        // Definir model baseado no perfil
        switch (perfil) {
            case "aluno":
                model = new alunoModel();
                break;
            case "professor":
                model = new professorModel();
                break;
            case "colaborador":
                model = new colaboradorModel();
                break;
            case "pais":
                model = new responsavelModel();
                break;
            default:
                return res.render("login.ejs", {
                    mensagem: "Perfil inválido",
                    color: color || 'success',
                    layout: false
                });
        }
    
        try {
            const usuarioValidado = await model.validar(usuarioSanitizado, senhaSanitizada);
    
            if (!usuarioValidado) {
                // Usuário/senha incorretos
                return res.render("login.ejs", {
                    mensagem: "Usuário ou senha inválidos",
                    color,
                    layout: false
                });
            }
    
            // Sucesso no login
            res.cookie("usuarioLogado", usuarioValidado.id);
            res.cookie("usuarioPerfil", perfil);
    
            const redirecionamento = {
                aluno: "/aluno",
                professor: "/professor",
                colaborador: "/colaborador",
                pais: "/pais"
            };
    
            return res.redirect(redirecionamento[perfil]);
    
        } catch (erro) {
            console.error("Erro durante o login:", erro);
            return res.render("login.ejs", {
                mensagem: "Erro interno no servidor",
                color,
                layout: false
            });
        }
    }
    

    async logout(req, res) {
        res.clearCookie('usuarioLogado');
        res.clearCookie('usuarioPerfil');
        res.redirect('/login');
    }
}

module.exports = LoginController;
