import dotenv from "dotenv"
dotenv.config()

import express from "express"
import cors from "cors"
import mongoose from "mongoose"
import contactRoutes from "./routes/contactRoutes.js"
import submissionRoutes from "./routes/submissionRoutes.js"
import modelRoutes from "./routes/modelRoutes.js"
import adminRoutes from "./routes/adminRoutes.js"

const app = express()

// ✅ MIDDLEWARE - Must be BEFORE routes
app.use(cors())
app.use(express.json())        // Parses JSON bodies
app.use(express.urlencoded({ extended: true })) // Parses form data

// ============ MONGODB CONNECTION ============
mongoose.set('strictQuery', false)

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("✅ MongoDB Connected!")
    
    // ✅ ROUTES - After middleware
    app.use("/api", contactRoutes)
    app.use("/api", submissionRoutes)
    app.use("/api/models", modelRoutes)
    app.use("/api/admin", adminRoutes)
    
    // test route
    app.get("/", (req, res) => {
      res.send("Server running 🚀")
    })
    
    app.listen(5000, () => {
      console.log("🚀 Server started on port 5000")
    })
    
  } catch (err) {
    console.error("❌ MongoDB Error:", err.message)
    process.exit(1)
  }
}

startServer()