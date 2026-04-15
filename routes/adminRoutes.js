import express from "express"
import jwt from "jsonwebtoken"
import Admin from "../models/Admin.js"
import Model from "../models/Model.js"
import Submission from "../models/Submission.js"
import authMiddleware from "../middleware/auth.js"
import { uploadModel } from "../config/cloudinary.js"

const router = express.Router()

// ============ ADMIN LOGIN ============
router.post("/login", async (req, res) => {
  console.log("=".repeat(50))
  console.log("📥 Login request received")
  console.log("Email:", req.body?.email)
  console.log("Password provided:", !!req.body?.password)
  
  try {
    const { email, password } = req.body
    
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }
    
    const admin = await Admin.findOne({ email })
    if (!admin) {
      return res.status(401).json({ error: "Invalid credentials" })
    }
    
    const isMatch = await admin.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" })
    }
    
    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role },
      process.env.JWT_SECRET || "runway3223",
      { expiresIn: "7d" }
    )
    
    res.json({
      success: true,
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      }
    })
    
  } catch (error) {
    console.error("❌ Login error:", error)
    res.status(500).json({ error: error.message })
  }
})

// ============ VERIFY TOKEN ============
router.get("/verify", authMiddleware, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select("-password")
    if (!admin) {
      return res.status(401).json({ error: "Admin not found" })
    }
    res.json({ success: true, admin })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// ============ GET STATS ============
router.get("/stats", authMiddleware, async (req, res) => {
  try {
    const totalModels = await Model.countDocuments()
    const totalSubmissions = await Submission.countDocuments()
    const pendingSubmissions = await Submission.countDocuments({ status: "pending" })
    
    const submissions = await Submission.find()
    const avgAge = submissions.length > 0 
      ? submissions.reduce((sum, s) => sum + (parseInt(s.age) || 0), 0) / submissions.length 
      : 0
    
    res.json({
      totalModels,
      totalSubmissions,
      pendingSubmissions,
      averageAge: Math.round(avgAge)
    })
  } catch (error) {
    console.error("Stats error:", error)
    res.status(500).json({ error: error.message })
  }
})

// ============ SUBMISSIONS ============
router.get("/submissions", authMiddleware, async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ createdAt: -1 })
    res.json(submissions)
  } catch (error) {
    console.error("Get submissions error:", error)
    res.status(500).json({ error: error.message })
  }
})

router.put("/submissions/status", authMiddleware, async (req, res) => {
  try {
    const { id, status } = req.body
    if (!id || !status) {
      return res.status(400).json({ error: "ID and status are required" })
    }
    const submission = await Submission.findById(id)
    if (!submission) {
      return res.status(404).json({ error: "Submission not found" })
    }
    submission.status = status
    await submission.save()
    res.json({ success: true, submission })
  } catch (error) {
    console.error("Update submission status error:", error)
    res.status(500).json({ error: error.message })
  }
})

router.delete("/submissions/delete", authMiddleware, async (req, res) => {
  try {
    const { id } = req.body
    if (!id) {
      return res.status(400).json({ error: "ID is required" })
    }
    await Submission.findByIdAndDelete(id)
    res.json({ success: true, message: "Submission deleted" })
  } catch (error) {
    console.error("Delete submission error:", error)
    res.status(500).json({ error: error.message })
  }
})

// ============ MODELS CRUD ============

// GET all models
router.get("/models", authMiddleware, async (req, res) => {
  try {
    const models = await Model.find().sort({ createdAt: -1 })
    res.json(models)
  } catch (error) {
    console.error("Get models error:", error)
    res.status(500).json({ error: error.message })
  }
})

// ADD model - POST
router.post("/models/add", authMiddleware, uploadModel.single('img'), async (req, res) => {
  console.log("📥 Add model request received")
  console.log("Request body:", req.body)
  
  try {
    const { name, city, age, height, category } = req.body
    
    if (!name || !city) {
      return res.status(400).json({ error: "Name and city are required" })
    }
    
    let imgUrl = req.body.imgUrl
    if (req.file) {
      imgUrl = req.file.path
    }
    
    if (!imgUrl) {
      return res.status(400).json({ error: "Image URL is required" })
    }
    
    const model = new Model({
      name,
      city,
      age: age || null,
      height: height || "",
      category: category || "female",
      imgUrl: imgUrl
    })
    
    await model.save()
    console.log("✅ Model saved:", model._id)
    res.json({ success: true, model })
    
  } catch (error) {
    console.error("❌ Add model error:", error)
    res.status(500).json({ error: error.message })
  }
})

// ✅ UPDATE model - BOTH PUT AND POST SUPPORTED
const updateModelHandler = async (req, res) => {
  console.log("📥 Update model request received")
  console.log("Method:", req.method)
  console.log("Request body:", req.body)
  
  try {
    const { id, name, city, age, height, category } = req.body
    
    if (!id) {
      return res.status(400).json({ error: "Model ID is required" })
    }
    
    const model = await Model.findById(id)
    if (!model) {
      return res.status(404).json({ error: "Model not found" })
    }
    
    if (name) model.name = name
    if (city) model.city = city
    if (age) model.age = age
    if (height) model.height = height
    if (category) model.category = category
    if (req.file) {
      model.imgUrl = req.file.path
    }
    
    await model.save()
    console.log("✅ Model updated:", model._id)
    res.json({ success: true, model })
    
  } catch (error) {
    console.error("❌ Update model error:", error)
    res.status(500).json({ error: error.message })
  }
}

// Support both PUT and POST for update
router.put("/models/update", authMiddleware, uploadModel.single('img'), updateModelHandler)
router.post("/models/update", authMiddleware, uploadModel.single('img'), updateModelHandler)

// DELETE model
router.delete("/models/delete", authMiddleware, async (req, res) => {
  console.log("📥 Delete model request received")
  console.log("Request body:", req.body)
  
  try {
    const { id } = req.body
    
    if (!id) {
      return res.status(400).json({ error: "Model ID is required" })
    }
    
    const model = await Model.findById(id)
    if (!model) {
      return res.status(404).json({ error: "Model not found" })
    }
    
    await Model.findByIdAndDelete(id)
    console.log("✅ Model deleted:", id)
    res.json({ success: true, message: "Model deleted" })
    
  } catch (error) {
    console.error("❌ Delete model error:", error)
    res.status(500).json({ error: error.message })
  }
})

export default router