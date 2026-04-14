import mongoose from "mongoose"
import dotenv from "dotenv"
import bcrypt from "bcryptjs"

dotenv.config()

const adminSchema = new mongoose.Schema({
  email: String,
  password: String,
  name: String,
  role: String
})

const Admin = mongoose.model("Admin", adminSchema)

async function createAdmin() {
  try {
    console.log("🔄 Connecting to MongoDB...")
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("✅ Connected!")
    
    // Check if admin exists
    const existing = await Admin.findOne({ email: "admin@modelagency.com" })
    
    if (existing) {
      console.log("✅ Admin already exists!")
      console.log("Email:", existing.email)
      process.exit(0)
    }
    
    // Create new admin
    const hashedPassword = await bcrypt.hash("Runway@1212", 10)
    
    const admin = new Admin({
      email: "admin@modelagency.com",
      password: hashedPassword,
      name: "Super Admin",
      role: "super_admin"
    })
    
    await admin.save()
    console.log("✅ Admin created successfully!")
    console.log("📧 Email: admin@modelagency.com")
    console.log("🔑 Password: Runway@1212")
    
    process.exit(0)
  } catch (error) {
    console.error("❌ Error:", error.message)
    process.exit(1)
  }
}

createAdmin()