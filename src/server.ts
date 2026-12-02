import 'dotenv/config'
import app from './Kernel/ExpressApp.ts'
import { loadConfig } from './bootstrap.ts'

const { http } = loadConfig(process.env)

const localServer = app.listen(http.port, http.host)

export default localServer


