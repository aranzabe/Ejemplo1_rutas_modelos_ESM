import { size } from '../database/basededatos.js'

export const enLimite = (req, res, next) => {
    let indice = parseInt(req.params.id,10);
    if (indice >= 0 && indice < size()){
        next()
    } else {
        res.status(403).json({'msg' : 'No puedes pasar..'})
    }
}
