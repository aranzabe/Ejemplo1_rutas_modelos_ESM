import dotenv from 'dotenv';
import express from 'express'
import { router as userRoutes } from '../routes/userRoutes.js'; // Importación nombrada


const app = express()
dotenv.config()

app.use(express.json())

const rutaBase = '/api'
app.use(rutaBase, userRoutes)

app.listen(process.env.PORT)
console.log(`Servicio arrancado en ${process.env.PORT}`)