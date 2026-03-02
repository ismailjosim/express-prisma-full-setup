import express, { Application, Request, Response } from 'express'
import cors from 'cors'
import { prisma } from './app/lib/prisma'
const app: Application = express()

// Enable URL-encoded form data parsing
app.use(express.urlencoded({ extended: true }))

// Middleware to parse JSON bodies
app.use(express.json())
app.use(cors())

// Basic route
app.get('/', async (req: Request, res: Response) => {
	const user = await prisma.user.create({
		data: {
			name: 'John Doe',
			email: 'john@gmail.com',
			age: 30,
		},
	})

	res.status(200).json({ success: true, result: user })
})

export default app
