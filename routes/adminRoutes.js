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
    
    // Validate input
    if (!email || !password) {
      console.log("❌ Missing email or password")
      return res.status(400).json({ error: "Email and password are required" })
    }
    
    // Find admin
    console.log("🔍 Searching for admin:", email)
    const admin = await Admin.findOne({ email })
    
    if (!admin) {
      console.log("❌ Admin not found")
      return res.status(401).json({ error: "Invalid credentials" })
    }
    
    console.log("✅ Admin found:", admin.email)
    console.log("🔐 Checking password...")
    
    // Check password
    const isMatch = await admin.comparePassword(password)
    
    if (!isMatch) {
      console.log("❌ Password incorrect")
      return res.status(401).json({ error: "Invalid credentials" })
    }
    
    console.log("✅ Password matched!")
    
    // Generate token
    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role },
      process.env.JWT_SECRET || "runway3223",
      { expiresIn: "7d" }
    )
    
    console.log("🎫 Token generated")
    console.log("✅ Login successful!")
    console.log("=".repeat(50))
    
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
    console.error("Stack:", error.stack)
    res.status(500).json({ 
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined
    })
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

// ============ GET SUBMISSIONS ============
router.get("/submissions", authMiddleware, async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ createdAt: -1 })
    res.json(submissions)
  } catch (error) {
    console.error("Get submissions error:", error)
    res.status(500).json({ error: error.message })
  }
})

// ============ UPDATE SUBMISSION STATUS ============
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

// ============ DELETE SUBMISSION ============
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
router.get("/models", authMiddleware, async (req, res) => {
  try {
    const models = await Model.find().sort({ createdAt: -1 })
    res.json(models)
  } catch (error) {
    console.error("Get models error:", error)
    res.status(500).json({ error: error.message })
  }
})

// ✅ FIXED - Add Model with better error handling
router.post("/models/add", authMiddleware, uploadModel.single('img'), async (req, res) => {
  console.log("📥 Add model request received")
  console.log("Request body:", req.body)
  console.log("Request file:", req.file)
  
  try {
    const { name, city, age, height, category } = req.body
    
    // Validate required fields
    if (!name || !city) {
      console.log("❌ Missing name or city")
      return res.status(400).json({ error: "Name and city are required" })
    }
    
    let imgUrl = req.body.imgUrl
    if (req.file) {
      imgUrl = req.file.path // Cloudinary URL
    }
    
    if (!imgUrl) {
      console.log("❌ Missing image URL")
      return res.status(400).json({ error: "Image URL is required" })
    }
    
    console.log("✅ Creating model:", { name, city, age, height, category, imgUrl })
    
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

// ✅ FIXED - Update Model
router.put("/models/update", authMiddleware, uploadModel.single('img'), async (req, res) => {
  console.log("📥 Update model request received")
  console.log("Request body:", req.body)
  console.log("Request file:", req.file)
  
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
      model.imgUrl = req.file.path // New image uploaded
    }
    
    await model.save()
    console.log("✅ Model updated:", model._id)
    res.json({ success: true, model })
    
  } catch (error) {
    console.error("❌ Update model error:", error)
    res.status(500).json({ error: error.message })
  }
})

// ✅ FIXED - Delete Model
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