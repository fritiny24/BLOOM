//--------------------------------------------------------------Conexion con la base de datos--------------------------------------------------------------
const Pool = require('pg').Pool
const pool = new Pool({
  host: "localhost",
  user: "postgres",
  password: "admin",
  database: "educacion",
  port: 5432
})

//--------------------------------------------------------------Encriptar clave--------------------------------------------------------------
const bcrypt = require('bcrypt');
const saltrounds = 10


//--------------------------------------------------------------Registro de personas--------------------------------------------------------------
const registrarseEmpresa = (request, response) => {
  const { cedula_juridica, nombre, telefono, correo, clave, provincia, canton } = request.body;
  let foto_empresa = null;

  if (request.file) {
    foto_empresa = request.file.buffer.toString('base64');
    console.log('Foto de usuario recibida');
  }

  const query = "INSERT INTO eregistro (cedula_juridica, nombre, telefono, correo, clave, provincia, canton, foto_empresa) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING cedula_juridica";
  bcrypt.hash(clave, saltrounds, function (err, hash) {
    if (err) {
      response.status(400).send('Error');
    } else {
      pool.query(query, [cedula_juridica, nombre, telefono, correo, hash, provincia, canton, foto_empresa], (error, results) => {
        console.log(error)
        if (error) {
          response.status(400).send({ mensaje: 'No se pudo registrar' });
        } else
          response.status(201).send(results.rows[0])
        //response.status(201).send()
      });
    }
  });
}

const registrarseCandidata = (request, response) => {
  const { nombre, apellido1, apellido2, fecha_nacimiento, correo, clave, telefono } = request.body;
  const query = "INSERT INTO cregistro (nombre, apellido1, apellido2, fecha_nacimiento, correo, clave, telefono) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id_candidata";

  bcrypt.hash(clave, saltrounds, function (err, hash) {
    if (err) {
      response.status(400).send('Error');
    } else {
      pool.query(query, [nombre, apellido1, apellido2, fecha_nacimiento, correo, hash, telefono], (error, results) => {
        console.log(error)
        if (error) {
          response.status(400).send({ mensaje: 'No se pudo registrar' });
        } else
          response.status(201).send(results.rows[0])
        //response.status(201).send()
      });
    }
  });
}



// -------------------------------------------------------------- Registro de Padres  --------------------------------------------------------------
const registrarsePadre = (request, response) => {
  const { nombre, correo, clave, telefono } = request.body; // Campos según tu tabla final

  // Encriptar la contraseña con bcrypt
  bcrypt.hash(clave, saltrounds, function (err, hash) {
    if (err) {
      console.error('Error al encriptar la clave:', err);
      response.status(500).send('Error interno del servidor al procesar la clave.');
    } else {
      const query = "INSERT INTO pregistro (nombre, correo, clave, telefono) VALUES ($1, $2, $3, $4) RETURNING id_padre";
      pool.query(query, [nombre, correo, hash, telefono], (error, results) => {
        if (error) {
          console.error('Error al insertar en la base de datos:', error);
          // Puedes añadir lógica para manejar errores de duplicidad de correo si ya configuraste UNIQUE
          if (error.code === '23505' && error.constraint === 'pregistro_correo_key') { // '23505' es el código para violación de unique constraint
            response.status(409).send({ mensaje: 'El correo electrónico ya está registrado.' });
          } else {
            response.status(400).send({ mensaje: 'No se pudo registrar al padre.' });
          }
        } else {
          response.status(201).send(results.rows[0]); // Devuelve el ID del nuevo padre registrado
        }
      });
    }
  });
}


//--------------------------------------------------------------Administracion de vacantes--------------------------------------------------------------
const publicarVacante = (request, response) => {
  const { nombre_puesto, descripcion, requisitos, funcion_laboral, jornada, fecha, nivel, beneficios, area, disponibilidad, id_empresa, estado } = request.body;
  const query = "INSERT INTO puesto (nombre_puesto, descripcion, requisitos, funcion_laboral, jornada, fecha, nivel, beneficios, area, disponibilidad, id_empresa, estado) VALUES ('"
    + nombre_puesto + "','"
    + descripcion + "','"
    + requisitos + "','"
    + funcion_laboral + "','"
    + jornada + "',"
    + "NOW(),'"
    + nivel + "','"
    + beneficios + "','"
    + area + "',"
    + disponibilidad + ","
    + id_empresa + ",'"
    + estado + "')";
  pool.query(query, (error, results) => {
    if (error) {
      console.log(error)
    } else
      response.status(201).send({ mensaje: 'Registrado' })
    //response.status(201).send()
  })
}

const traerVacantes = (request, response) => {
  const query = "select * from eregistro as e, puesto as p where e.cedula_juridica = p.id_empresa";
  pool.query(query, (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send(results.rows);
  });
}

const traerVacanteEmpresa = (request, response) => {
  const { id_empresa } = request.query;
  const query = "SELECT * from puesto where id_empresa = $1";
  pool.query(query, [id_empresa], (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send(results.rows);
  });
}

const traerVacanteDisEmpresa = (request, response) => {
  const { id_empresa } = request.query;
  const query = "SELECT * from puesto where id_empresa = $1 and disponibilidad = false";
  pool.query(query, [id_empresa], (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send(results.rows);
  });
}

const eliminarVacantes = (request, response) => {
  const { id_puesto } = request.query;
  console.log(id_puesto)
  const query = "DELETE from puesto where id_puesto = $1";
  pool.query(query, [id_puesto], (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send({ mensaje: 'Eliminado' });
  });
}

const solicitar = (request, response) => {
  const { id_candidata, id_puesto, id_empresa } = request.body;
  const query = "INSERT INTO solicitud (id_candidata, id_puesto, id_empresa) VALUES ($1, $2, $3)";

  pool.query(query, [id_candidata, id_puesto, id_empresa], (error, results) => {
    if (error) {
      response.status(400).send({ mensaje: 'No se pudo registrar' });
    } else
      response.status(201).send({ mensaje: 'Registrado' })
    //response.status(201).send()
  })
}

const traerSolicitudesCandidata = (request, response) => {
  const { id_candidata } = request.query;
  const query = "select * from puesto as p, solicitud as s, cregistro as c where p.id_puesto = s.id_puesto and e.cedula_juridica = p.id_empresa and id_candidata = $1 ";
  pool.query(query, [id_candidata], (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send(results.rows);
  });
}

const traerSolicitudesEmpresa = (request, response) => {
  const { id_puesto } = request.query;
  const query = "select c.nombre, c.apellido1, c.apellido2, c.correo, p.nombre_puesto from puesto as p, solicitud as s, cregistro as c where c.id_candidata = s.id_candidata and p.id_puesto = s.id_puesto and s.id_puesto = $1";
  pool.query(query, [id_puesto], (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send(results.rows);
  });
}

//--------------------------------------------------------------Administracion de recursos--------------------------------------------------------------
const publicarRecurso = (request, response) => {
  const { nombre_recurso, detalle_recurso, area_recurso, certificacion,
    semana, dia, hora, link_recurso, cedula_juridica_fk } = request.body;
  const query = "INSERT INTO recurso (nombre_recurso, detalle_recurso, area_recurso, " +
    "certificacion, semana, dia, hora, link_recurso, cedula_juridica_fk) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)";

  pool.query(query, [nombre_recurso, detalle_recurso, area_recurso, certificacion,
    semana, dia, hora, link_recurso, cedula_juridica_fk], (error, results) => {
      if (error) {
        response.status(400).send({ mensaje: 'No se pudo registrar' });
      } else
        response.status(201).send({ mensaje: 'Registrado' })
      //response.status(201).send()
    })
}


const traerRecurso = (request, response) => {
  const query = "SELECT * from recurso";
  pool.query(query, (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send(results.rows);
  });
}


const traerRecursoEmpresa = (request, response) => {
  const { id_empresa } = request.query;
  const query = "SELECT * from recurso where cedula_juridica_fk = $1";
  pool.query(query, [id_empresa], (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send(results.rows);
  });
}


//--------------------------------------------------------------Administracion de comentarios--------------------------------------------------------------

const traerComentarios = (request, response) => {
  const { id_puesto_fk } = request.query;
  console.log(id_puesto_fk)
  const query = "SELECT * from comentario where id_puesto_fk = $1";
  pool.query(query, [id_puesto_fk], (error, results) => {
    if (error) {
      response.status(400);
      console.log(error)
    }
    response.status(201).send(results.rows);
  });
}


const publicarComentario = (request, response) => {
  const { contenido, fecha, id_puesto_fk } = request.body;
  const query = "INSERT INTO comentario (contenido, fecha, id_puesto_fk) VALUES ('"
    + contenido + "','"
    + "NOW()','"
    + id_puesto_fk + "')";
  console.log(query)
  pool.query(query, (error, results) => {
    if (error) {
      console.log(error)
    } else
      response.status(201).send({ mensaje: 'Enviada' })
    //response.status(201).send()
  })
}

module.exports = {
  registrarseEmpresa,
  registrarseCandidata,
  registrarsePadre, // 
  publicarVacante,
  traerVacantes,
  traerVacanteEmpresa,
  publicarRecurso,
  traerRecurso,
  traerVacanteDisEmpresa,
  traerRecursoEmpresa,
  traerComentarios,
  publicarComentario,
  eliminarVacantes,
  solicitar,
  traerSolicitudesCandidata,
  traerSolicitudesEmpresa
}