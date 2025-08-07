const alunoModel = require("../models/alunoModel");
const professorModel = require("../models/professorModel"); 
const colaboradorModel = require("../models/colaboradorModel");
const responsavelModel = require("../models/responsavelModel");

class AutenticacaoMiddleware {
    async validar(req, res, next) {
        if (req.cookies.usuarioLogado) {
            const usuId = req.cookies.usuarioLogado;
            const perfil = req.cookies.usuarioPerfil; 

            //console.log("Usuário logado: ", usuId); // Log para verificar o ID
            //console.log("Perfil do usuário: ", perfil); // Log para verificar o perfil

            let usuario;
            //console.log(" Verificando perfil:", perfil);
            switch (perfil) {
                case "aluno": 
                    usuario = new alunoModel();
                    break;
                case "professor": 
                    usuario = new professorModel();
                    break;
                case "colaborador": 
                    usuario = new colaboradorModel();
                    break;
                case "responsavel":
                    usuario = new responsavelModel();
                    break;
                default:
                    return res.redirect("/login");
            }

            try {
                const arrUsuario = await usuario.obter(usuId);
                
                if (arrUsuario && arrUsuario.length > 0 && arrUsuario[0].ativo == 1) {
                    res.locals.usuario = arrUsuario[0];
                    return next();
                } else {
                    console.log("Usuário não encontrado ou inativo");
                    return res.redirect("/login");
                }
            } catch (error) {
                console.error("Erro ao buscar usuário:", error);
                return res.redirect("/login");
            }
        } else {
            console.log("Nenhum usuário logado");
            return res.redirect("/login");
        }
    }
}

module.exports = AutenticacaoMiddleware;
