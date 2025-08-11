const express = require('express')
const app = express()
const port = 3000
const multer = require('multer');


//-------------------------------Tokens-------------------------------
const jwt = require('jsonwebtoken')
require('dotenv').config();

//-------------------------------Encriptar clave-------------------------------
const bcrypt = require('bcrypt');


//-------------------------------APIS para funciones-------------------------------
const api = require('./api/registro'); // Esto ya importa las funciones de registro.js

//Conectar la base de datos postgres
const Pool = require('pg').Pool
const pool = new Pool({
    host: "localhost",
    user: "postgres",
    password: "admin",
    database: "educacion",
    port: 5432
})

// --------------------------------------------- Configuración de multer para manejar la carga de archivos ---------------------------------------------
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5 MB limit
});


app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }, { limit: '50mb' }));
app.use(express.static('static')); // Asegúrate de que esta línea exista para servir archivos estáticos (CSS, JS, etc.)


app.get('/api', validateToken, (req, res) => {
    res.sendFile(__dirname + '/pages/leyes1.html');
});

app.get('/login', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/login.html');
});

app.post('/authEmpresa', (req, res) => {

    const { correo, clave } = req.body;
    const query = "SELECT * from eregistro WHERE correo = $1";
    pool.query(query, [correo], (error, results) => {
        console.log(results.rows.length)
        if (error || results.rows.length == 0) {
            res.status(400).send('Error');
        } else {
            var hash = results.rows[0].clave;
            bcrypt.compare(clave, hash, function (err, result) {
                if (err) {
                    res.status(400).send('Error');
                } else if (result) {
                    var user = { username: correo };
                    const accesToken = generateAccessToken(user);

                    var infoUsuario = {
                        usuario: results.rows[0],
                        token: accesToken
                    };
                    res.status(201).send(infoUsuario);

                } else {
                    res.status(400).send('Error');
                }
            })
        }
    });
});

app.post('/authCandidata', (req, res) => {

    const { correo, clave } = req.body;
    const query = "SELECT * from cregistro WHERE correo = $1";
    pool.query(query, [correo], (error, results) => {
        console.log(results.rows.length)
        if (error || results.rows.length == 0) {
            res.status(400).send('Error');
        }
        else {
            var hash = results.rows[0].clave;
            bcrypt.compare(clave, hash, function (err, result) {
                if (err) {
                    res.status(400).send('Error');
                }
                else if (result) {
                    var user = { username: correo };

                    const accesToken = generateAccessToken(user);

                    var infoUsuario = {
                        usuario: results.rows[0],
                        token: accesToken
                    };
                    res.status(201).send(infoUsuario);


                } else {
                    res.status(400).send('Error');
                }
            })
        }
    });
});

// ------------- Modificación: Autenticación de Padres para la nueva tabla 'pregistro' -------------
app.post('/authPadre', (req, res) => {
    const { correo, clave } = req.body;
    // La query ahora busca en la tabla 'pregistro'
    const query = "SELECT * from pregistro WHERE correo = $1";
    pool.query(query, [correo], (error, results) => {
        console.log(results.rows.length)
        if (error || results.rows.length == 0) {
            res.status(400).send('Error: Correo no encontrado o error en la consulta.');
        }
        else {
            var hash = results.rows[0].clave;
            bcrypt.compare(clave, hash, function (err, result) {
                if (err) {
                    res.status(400).send('Error al comparar la clave.');
                }
                else if (result) {
                    var user = { username: correo };
                    const accesToken = generateAccessToken(user);

                    var infoUsuario = {
                        usuario: results.rows[0],
                        token: accesToken
                    };
                    res.status(201).send(infoUsuario);

                } else {
                    res.status(400).send('Error: Clave incorrecta.');
                }
            })
        }
    });
});


function generateAccessToken(user) {
    return jwt.sign(user, process.env.SECRET, { expiresIn: '30m' })
}


function validateToken(req, res, next) {
    const accesToken = req.headers['authorization'] || req.query.accesstoken;
    if (!accesToken) res.send('Acceso declinado');
    else
        jwt.verify(accesToken, process.env.SECRET, (err, user) => {
            if (err) {
                res.send('Acces denied, token expired or incorrect')
            }
            else {
                req.user = user;
                next();
            }
        });

}

//------------------------------------------Pagina inicio------------------------------------------

app.get('/', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/index.html');
});

app.get('/leyes', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/leyes.html');
});


app.get('/MVV', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/mision-vision-valores.html');
});

//------------------------------------------Paginas registro------------------------------------------

app.get('/registroE', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/registrarseEmpresa.html');
});

app.get('/registroC', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/registrarseCandidata.html');
});


app.get('/registroP', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/registroPadre.html'); 
    
});

//------------------------------------------Paginas empresa------------------------------------------

app.get('/indexEmpresa', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/indexEmpresa.html');
});

app.get('/ingresaPuesto', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/ingresaPuesto.html');
});

app.get('/ingresaRecurso', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/ingresaRecurso.html');
});

app.get('/leyes2', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/leyes2.html');
});

app.get('/MVV2', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/mision-vision-valores2.html');
});

app.get('/administra', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/administra.html');
});

app.get('/solicitudes', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/solicitudes.html');
});

app.get('/mostrarSolicitud', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/muestraSolicitud.html');
});

//------------------------------------------Paginas candidata------------------------------------------

app.get('/indexCandidata', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/indexCandidata.html');
})

app.get('/recursos', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/recursos.html');
});

app.get('/empleos', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/empleos.html');
});

app.get('/leyes1', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/leyes1.html');
});

app.get('/MVV1', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/mision-vision-valores1.html');
});

app.get('/OP1', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/opinionE.html');
});

// ------------- Adición: Rutas para la página de la Ruleta y otras de Padres (ej. indexPadres) -------------
app.get('/herramientasPadres', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/herramientasPadres.html'); 
});

app.get('/indexPadres', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/indexPadres.html'); 
});

app.get('/recursosPadres', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/recursosPadres.html'); 
});

app.get('/leyesPadres', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/leyesPadres.html'); 
});

app.get('/MVVPadres', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/mision-vision-valoresPadres.html'); 
});

app.get('/resultados', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/resultados.html'); // La página de resultados que ya hicimos
});

app.get('/opinionP', validateToken, (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/pages/opinionP.html');
});

//------------------------------------------Fotos------------------------------------------

app.get('/fondoLogin', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/static/img/fondoLogin.jpg');
});

app.get('/educacion_sexual.png', (req, res) => {
    res.status(200);
    res.sendFile(__dirname + '/static/images/educacion_sexual.png.png');
});



app.use('/static', express.static(__dirname + '/static'));
const path = require('path');
app.use('/static', express.static(path.join(__dirname, 'static')));


//-------------------------------Llamadas a las apis-------------------------------

app.post('/eregistrarse', api.registrarseEmpresa);

app.post('/publicarV', api.publicarVacante);

app.post('/publicarR', api.publicarRecurso);

app.post('/publicarC', api.publicarComentario);

app.post('/solicitar', api.solicitar);

// ------------- Adición: Llamada a la API de registro de padres -------------
app.post('/registroPadre', api.registrarsePadre); // Endpoint para el registro de padres

app.get('/traer_vacantes', api.traerVacantes);

app.get('/traer_recursos', api.traerRecurso);

app.get('/traer_vacante_empresa', api.traerVacanteEmpresa);

app.get('/traer_vacante_disp_empresa', api.traerVacanteDisEmpresa);

app.get('/traer_recurso_empresa', api.traerRecursoEmpresa);

app.get('/traer_comentarios', api.traerComentarios);

app.get('/traer_solicitudes_candidata', api.traerSolicitudesCandidata);

app.get('/traer_solicitudes_empresa', api.traerSolicitudesEmpresa);


app.post('/cregistrarse', api.registrarseCandidata);

app.delete('/eliminar_puesto', api.eliminarVacantes);






//-------------------------------Levantar el servidor-------------------------------------
app.listen(port, (error) => {
    if (!error)
        console.log("Server is Successfully Running, and App is listening on port " + port)
    else
        console.log("Error occurred, server can't start", error);
}
);


// La función validateToken debe estar al final del archivo o en un lugar donde esté definida antes de ser usada.
// Si ya la tienes definida globalmente o en otro archivo, esta duplicación no es necesaria.
// Para este ejemplo, la mantengo al final como está en tu código original.
function validateToken(req, res, next) {
    const accesToken = req.headers['authorization'] || req.query.accesstoken;
    if (!accesToken) res.send('Acceso declinado');
    else
        jwt.verify(accesToken, process.env.SECRET, (err, user) => {
            if (err) {
                res.send('Acces denied, token expired or incorrect')
            }
            else {
                req.user = user;
                next();
            }
        });

}