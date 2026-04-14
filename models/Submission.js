import mongoose from "mongoose"

const submissionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: String, required: true },
  height: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true },
  city: { type: String, required: true },
  weight: { type: String, required: true },
  waist: { type: String, default: "" },
  hair: { type: String, default: "" },
  eye: { type: String, default: "" },
  experience: { type: String, default: "" },
  skills: { type: String, default: "" },
  front: { type: String, default: "" },
  back: { type: String, default: "" },
  left: { type: String, default: "" },
  right: { type: String, default: "" },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.model("Submission", submissionSchema)