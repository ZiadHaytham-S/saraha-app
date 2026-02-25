import express from 'express'
import { port } from '../config/config.service.js'
import { authRouter, userRouter } from './modules/index.js'
import { golbalErrorHandling } from './common/utils/index.js'
import { connectDB } from './DB/connection.db.js'
import cors from 'cors'

async function bootStrap() {
    const app = express()
    // convert buffer data
    app.use(cors() , express.json())

    // DB CONNECT
    await connectDB()
    // Application routing 
    app.use('/user' , userRouter)
    app.use('/auth' , authRouter)

    // error handling
    app.use(golbalErrorHandling)

    // invalid routing
    app.use('{/*dummy}' , (req,res,next)=>{
        return res.status(404).json({message : `Invalid Routing`})
    })
    app.listen(port , ()=>{
        console.log(`Server is runinng on ${port} ✈️`);
    })
}
export default bootStrap