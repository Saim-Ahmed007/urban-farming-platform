import 'dotenv/config'
import express, { Request, Response } from 'express'
import authRoutes from './src/routes/auth.routes';
import vendorRoutes from './src/routes/vendor.routes.js';
import { prisma } from './src/utils/prisma.js';
import produceRoutes from './src/routes/produce.routes.js';
import rentalRoutes from './src/routes/rental.routes.js';
import orderRoutes from './src/routes/order.routes.js';
import communityRoutes from './src/routes/community.routes';
import certRoutes from './src/routes/cert.routes.js';
import { generalLimiter } from './src/middleware/rateLimit.middleware.js';
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from './src/utils/swagger.js'

const app = express()
const PORT = 3000

app.use(express.json())
app.use(generalLimiter)

//api docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

//routes
app.use('/api/auth', authRoutes)
app.use('/api/vendors', vendorRoutes)
app.use('/api/produce', produceRoutes)
app.use('/api/rentals', rentalRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/community', communityRoutes)
app.use('/api/certifications', certRoutes)




app.get('/', async (req: Request, res: Response) => {
  res.send("server is running")
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})