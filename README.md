# Cómo montar una API REST en Node.js con Express (ESM)

## 1️⃣ Preparación del proyecto

1. **Crear la carpeta del proyecto:**

```jsx
mkdir Ejemplo1_esquemaAPI_ESM
cd Ejemplo1_esquemaAPI_ESM
```

1. **Inicializar Node.js:**

```jsx
npm init -y
```

1. **Instalar dependencias:**

```jsx
npm install express dotenv nodemon
```

**Nota:** `nodemon` permite reiniciar automáticamente la app cuando guardas cambios.

1. Configurar el package.json para ESM:

```jsx
{
  "type": "module",
  "scripts": {
    "start": "node app/app.js",
    "dev": "nodemon app/app.js"
  }
}
```

## **2️⃣ Estructura de carpetas recomendada**

```jsx
Ejemplo1_esquemaAPI_ESM/
│
├─ app/
│   └─ app.js
│
├─ controllers/
│   └─ controlador.js
│
├─ database/
│   └─ basededatos.js
│
├─ middlewares/
│   └─ middleware.js
│
├─ models/
│   └─ Persona.js
│
└─ routes/
    └─ userRoutes.js
```

Mantener carpetas separadas ayuda a organizar código: rutas, controladores, modelos, base de datos y middlewares.

## **3️⃣ Configuración de la app principal (`app/app.js`)**

```jsx
import dotenv from 'dotenv';
import express from 'express';
import { router as userRoutes } from '../routes/userRoutes.js';

dotenv.config(); // Carga variables de entorno
const app = express();

app.use(express.json()); // Para procesar JSON en requests

const rutaBase = '/api';
app.use(rutaBase, userRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Servicio arrancado en el puerto ${process.env.PORT}`);
});

```

**Tips:**

- Siempre usar `dotenv` para separar la configuración (ej. puerto, credenciales).
- `express.json()` es necesario para procesar `req.body` en POST y PUT.

## **4️⃣ Modelo de datos (`models/Persona.js`)**

```jsx
class Persona {
  nombre = '';
  edad = 0;

  constructor(nombre = '', edad = 0) {
    this.nombre = nombre;
    this.edad = edad;
  }
}

export { Persona };
```

Cada entidad de tu aplicación debería tener su propio modelo. Aquí `Persona` representa un objeto con `nombre` y `edad`.

## 5️⃣ Base de datos simulada (`database/basededatos.js`)

```jsx
import { Persona } from '../models/Persona.js';

let valores = [
  new Persona('Juan',18),
  new Persona('Carlos',20),
  new Persona('Noelia',21),
  new Persona('Cristina',22),
  new Persona('Marta',19),
  new Persona('Ramón',23)
];

export const addPersona = (p) => valores.push(p);
export const addPersonaAt = (p, i) => valores.splice(i, 0, p);
export const getPersonas = () => valores;
export const getPersona = (i) => valores[i];
export const removePersonaAt = (i) => valores.splice(i, 1);
export const updatePersonaAt = (i, p) => valores[i] = p;
export const size = () => valores.length;

```

Para un proyecto real, aquí se conectaría con MongoDB, MySQL u otra base de datos.

## **6️⃣ Controladores (`controllers/controlador.js`)**

```jsx
import { Persona } from '../models/Persona.js';
import { addPersona, addPersonaAt, getPersona, getPersonas, removePersonaAt, updatePersonaAt } from '../database/basededatos.js';

const controlador = {
  funGet: (req, res) => {
    res.status(200).json({ msg: 'Gestión del vector', valores: getPersonas() });
  },
  funGetAt: (req, res) => {
    const indice = parseInt(req.params.id, 10);
    res.status(200).json({ pos: indice, persona: getPersona(indice) });
  },
  funPost: (req, res) => {
    const nuevaPersona = new Persona(req.body.nombre, req.body.edad);
    addPersona(nuevaPersona);
    res.status(200).json({ msg: 'Elemento insertado', valores: getPersonas() });
  },
  funPostAt: (req, res) => {
    const nuevaPersona = new Persona(req.body.nombre, req.body.edad);
    addPersonaAt(nuevaPersona, req.params.id);
    res.status(200).json({ msg: 'Elemento insertado', valores: getPersonas() });
  },
  funDelete: (req, res) => {
    removePersonaAt(parseInt(req.params.id, 10));
    res.status(200).json({ msg: 'Elemento borrado', valores: getPersonas() });
  },
  funPut: (req, res) => {
    const nuevaPersona = new Persona(req.body.nombre, req.body.edad);
    updatePersonaAt(parseInt(req.params.id, 10), nuevaPersona);
    res.status(200).json({ msg: 'Elemento modificado', valores: getPersonas() });
  }
};

export default controlador;
```

**Tip:** Mantener la lógica de negocio separada de las rutas mejora la claridad y el mantenimiento.

## **7️⃣ Middleware de validación (`middlewares/middleware.js`)**

```jsx
import { size } from '../database/basededatos.js';

export const enLimite = (req, res, next) => {
  const indice = parseInt(req.params.id, 10);
  if (indice >= 0 && indice < size()) {
    next();
  } else {
    res.status(403).json({ msg: 'No puedes pasar..' });
  }
};
```

Los middlewares se usan para validar requests, autenticar usuarios, registrar logs, etc.

## **8️⃣ Rutas (`routes/userRoutes.js`)**

```jsx
import { Router } from 'express';
import controlador from '../controllers/controlador.js';
import { enLimite } from '../middlewares/middleware.js';

export const router = Router();

router.get('/', controlador.funGet);
router.get('/:id', enLimite, controlador.funGetAt);  // Evitar usar `?` opcional
router.post('/', controlador.funPost);
router.post('/:id', controlador.funPostAt);
router.delete('/:id', enLimite, controlador.funDelete);
router.put('/:id', enLimite, controlador.funPut);
```

**Importante:**

- Evita `/:id?` porque Express 5 y `path-to-regexp@6` no soportan parámetros opcionales con `?`.
- Define rutas separadas si quieres manejar “todos” o “por id”.

## **9️⃣ Archivo `.env`**

```jsx
PORT=9090
```

Permite configurar el puerto de forma sencilla y segura.

💡 **Tips finales:**

- Siempre separar **rutas**, **controladores**, **modelos** y **middlewares**.
- Usar `express.json()` para procesar cuerpos JSON.
- Evitar rutas opcionales `?` en Express 5; usar rutas separadas.
- Para proyectos reales, reemplazar la “base de datos en memoria” por MongoDB/MySQL.
- Usar `nodemon` en desarrollo para recargar automáticamente la API.