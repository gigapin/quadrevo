import 'dotenv/config'
import app from './app.ts'
import { loadConfig } from './config/config.ts'

const { http } = loadConfig(process.env)

const localServer = app.listen(http.port, http.host)

export default localServer


