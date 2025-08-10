import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

const app = express()

app.use(
    cors({
        origin: process.env.CORS_ORIGIN,
        credentials: true
    })
)


// common middleware
app.use(express.json({limit: '50mb'}))
app.use(express.urlencoded({extended: true, limit: '50mb'}))
app.use(express.static('public'))
app.use(cookieParser())

// import routes

import { healthcheck } from './controllers/healthcheck.controller.js'
import userRouter from "./routes/user.routes.js"
import { errorHandler } from './middlewares/error.middlewares.js'

// routes

app.use("/api/v1/healthcheck",healthcheck)
app.use("/api/v1/users", userRouter)


app.use(errorHandler)
export {app}