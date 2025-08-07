const express = require("express");
const LoginController = require("../controller/loginController");
const rotaLogin = express.Router();

const loginCtrl = new LoginController();

rotaLogin.get("/", loginCtrl.loginView);
rotaLogin.post("/", loginCtrl.login);
rotaLogin.get("/logout", loginCtrl.logout);

module.exports = rotaLogin;