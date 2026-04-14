import mongoose from "mongoose"
import bcrypt from "bcryptjs"

const adminSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    default: "Admin"
  },
  role: {
    type: String,
    enum: ["super_admin", "admin"],
    default: "admin"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

// Hash password before saving
adminSchema.pre("save", async function() {
  if (!this.isModified("password")) {
    return
  }
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

// Compare password method
adminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password)
}

export default mongoose.model("Admin", adminSchema)