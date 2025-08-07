const express = require("express");
const HomeController = require("../controller/homecontroller");
const AutenticacaoMiddlewares = require("../middlewares/autenticacaoMiddlewares");

const router = express.Router();

let ctrl = new HomeController();
let auth = new AutenticacaoMiddlewares();

router.get("/", ctrl.home);
router.get("/homeLogado", auth.validar, ctrl.home);

module.exports = router;
