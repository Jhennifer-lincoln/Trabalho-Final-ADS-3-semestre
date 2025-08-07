const express = require ('express');
const expressEjsLayout = require("express-ejs-layouts");
const cookieParser = require("cookie-parser");
const rotaLogin = require('./routes/rotaLogin');
const rotahome = require("./routes/rotahome");
const rotaAluno = require("./routes/rotaAluno");
const rotaColaborador = require("./routes/rotaColaborador");
const rotaProfessor = require("./routes/rotaProfessor");
const rotaMaterial = require("./routes/rotaMaterial");   
const rotaEmprestimo = require("./routes/rotaEmprestimo");
const rotaGradeCurricular = require("./routes/rotaGrade");
const rotaPerfil = require('./routes/rotaPerfil'); 
const app = express();
const porta = 5000;

app.set('view engine', 'ejs');
app.use(express.static("public"));
app.use(cookieParser());
app.set("layout", "./layout.ejs");
app.use(expressEjsLayout);
app.use(express.urlencoded({extended:true}));
app.use (express.json());

app.use((req, res, next) => {
    res.locals.usuarioLogado = req.cookies.usuarioLogado;
    res.locals.usuarioPerfil = req.cookies.usuarioPerfil;
    next();
  });

app.use("/", rotahome);
app.use("/login", rotaLogin);
app.use("/aluno", rotaAluno);
app.use("/colaborador", rotaColaborador);
app.use("/professor", rotaProfessor);
app.use("/material", rotaMaterial);
app.use("/emprestimo", rotaEmprestimo);
app.use("/gradecurricular", rotaGradeCurricular);
app.use("/", rotaPerfil);



app.listen(porta,function (){
    console.log("Servidor em execução");
});