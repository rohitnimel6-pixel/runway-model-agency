import mongoose from "mongoose"

const modelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  city: {
    type: String,
    required: true,
    enum: ["Mumbai", "Delhi"]
  },
  age: {
    type: Number,
    default: null
  },
  height: {
    type: String,
    default: ""
  },
  category: {
    type: String,
    enum: ["female", "male", "plus-size"],
    default: "female"
  },
  imgUrl: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

export default mongoose.model("Model", modelSchema)