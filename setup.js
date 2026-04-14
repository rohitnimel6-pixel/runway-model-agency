import dotenv from "dotenv"
dotenv.config()

import mongoose from "mongoose"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

async function setup() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    })
    console.log("✅ MongoDB Connected!")

    // Import Admin model
    const { default: Admin } = await import("./models/Admin.js")

    // Create admin
    const admin = new Admin({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      name: "Super Admin",
      role: "super_admin"
    })

    await admin.save()
    console.log("✅ Admin created successfully!")
    console.log("📧 Email:", process.env.ADMIN_EMAIL)
    console.log("🔐 Password:", process.env.ADMIN_PASSWORD)

    // Verify
    const found = await Admin.findOne({ email: process.env.ADMIN_EMAIL })
    console.log("✅ Admin verified in database:", found ? "YES" : "NO")

    await mongoose.connection.close()
    process.exit(0)
  } catch (err) {
    console.error("❌ Error:", err.message)
    console.error(err)
    process.exit(1)
  }
}

setup()
