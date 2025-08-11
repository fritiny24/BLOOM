const fs= require('fs');
var path = require('path');
var urlConfig = require('../../../path.config');
const { promisify } = require('util');
/*
const PATH_MAT = 'C:/sari/materiales/';
const PATH_LGO = 'C:/sari/logos/';
const PATH_PRG = 'C:/sari/preguntas'
*/

/*const PATH_MAT = urlConfig.PATH_MAT;
const PATH_LGO = urlConfig.PATH_LGO;
const PATH_PRG = urlConfig.PATH_PRG;*/

var tipo = 'tipo';

exports.uploadFile = (req, res) => {
	var data = req.body.fileContent;
	var nombre = req.body.fileName;
	var tipo = req.body.tipo;
	var id = req.body.id

	/*switch(tipo){
	case 'logo':
		path = PATH_LGO + id;
		nombre = PATH_LGO + id + '/' + nombre;
		break;
	case 'pregunta':
		path = PATH_LGO + '/' + id;
		nombre = PATH_PRG + nombre;
		break;
	case 'solucion':
		path = PATH_LGO + '/' + id;
		nombre = PATH_PRG + nombre;
		break;
	case 'respuesta':
		path = PATH_LGO + '/' + id;
		nombre = PATH_PRG + nombre;
		break;
	}*/
	
	fs.mkdir(path, { recursive: true }, (err) => {
  	if(err){
  		console.log(err);
  	} else 
  	fs.writeFile(nombre, data, {encoding: 'binary'}, (err) => {
 		if(err){
 			res.send('Error en : ' + id + '\n' + err);
 		} else {
 			res.send({message: 'El archivo se guard&oacute; exitosamente.'});
 		}	
  	});
  });
};


exports.getFile = (req, res) => {

	var fileName = PATH_MAT + req.params.id + '-' + req.params.nombre;
	//var data = fs.readFileSync(fileName, 'binary');

	//res.contentType("application/pdf");
	//res.send(data);

	/*res.sendFile(fileName, function(err){
		if (err) {
			console.log(err);
            next(err);
        } else {
            console.log('Sent:', fileName);
        }
	});*/
	var file = fs.readFileSync(fileName, 'binary');
	res.contentType("application/pdf");
	res.setHeader('Content-Length', file.length);
  	res.write(file, 'binary');
  	res.end();
};

exports.getFilePregunta = (req, res) => {
	var fileName = PATH_PRG + '/' + req.params.id + '/' + req.params.nombre;

	var file = fs.readFileSync(fileName);
	fs.readFile(fileName, function (err, content) {
     	res.setHeader('content-type', 'image/png');
      res.end(content, 'binary');
    });
};

exports.createFolder =(req, res) => {
	name = req.name;
	var dir = req.b;
	
	
}

exports.createFilePregunta = (req, res) => {
	id = req.body.id
	tipo = req.body.tipo;
	path = PATH_PRG + req.body.id + '/';
	nombre = path + tipo + '.png';
	data = req.body.data;

	//console.log(nombre);
  fs.mkdir(path, { recursive: true }, (err) => {
  	if(err){
  		console.log(err);
  	} else 
  	fs.writeFile(nombre, data, {encoding: 'binary'}, (err) => {
 		if(err){
 			res.send('Error en : ' + id + '\n' + err);
 		} else {
 			res.send({message: 'El archivo se guard&oacute; exitosamente.'});
 		}	
  	});
  });

 /*fs.writeFile(nombre, data, {encoding: 'binary'}, (err) => {
 		if(err){
 			res.send('Error en : ' + id + '\n' + err);
 		} else {
 			res.send({message: 'El archivo se guard&oacute; exitosamente.'});
 		}	
  });*/
}