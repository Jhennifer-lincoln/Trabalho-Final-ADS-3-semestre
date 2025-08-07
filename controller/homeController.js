

class HomeController {

    home(req, res) {
        if (req.cookies.usuarioLogado && req.cookies.usuarioPerfil) {
          res.render("homeLogado.ejs", { layout: false});
        } else {
          res.render("home.ejs", { layout: false});
        }
      }

}

module.exports = HomeController;