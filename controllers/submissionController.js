import { transporter } from "../config/mailer.js"
import Submission from "../models/Submission.js"

export const sendSubmissionMail = async (req, res) => {
  try {
    const data = req.body
    const files = req.files

    // Create attachment array for email
    const attachments = []

    if (files.front) {
      attachments.push({
        filename: "front.jpg",
        content: files.front[0].buffer,
      })
    }

    if (files.back) {
      attachments.push({
        filename: "back.jpg",
        content: files.back[0].buffer,
      })
    }

    if (files.left) {
      attachments.push({
        filename: "left.jpg",
        content: files.left[0].buffer,
      })
    }

    if (files.right) {
      attachments.push({
        filename: "right.jpg",
        content: files.right[0].buffer,
      })
    }

    // Save submission to MongoDB
    const submission = new Submission({
      name: data.name,
      age: data.age,
      height: data.height,
      mobile: data.mobile,
      email: data.email,
      city: data.city,
      weight: data.weight,
      waist: data.waist || '',
      hair: data.hair || '',
      eye: data.eye || '',
      experience: data.experience || '',
      skills: data.skills || '',
      front: files.front ? files.front[0].path : '',
      back: files.back ? files.back[0].path : '',
      left: files.left ? files.left[0].path : '',
      right: files.right ? files.right[0].path : '',
      frontCloudinaryId: files.front ? files.front[0].filename : '',
      backCloudinaryId: files.back ? files.back[0].filename : '',
      leftCloudinaryId: files.left ? files.left[0].filename : '',
      rightCloudinaryId: files.right ? files.right[0].filename : '',
      status: 'pending'
    })

    await submission.save()

    // Send email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: "New Model Submission",
      html: `
        <h2>🎬 New Model Submission Received</h2>
        <p><b>Name:</b> ${data.name}</p>
        <p><b>Age:</b> ${data.age}</p>
        <p><b>Height:</b> ${data.height}</p>
        <p><b>Mobile:</b> ${data.mobile}</p>
        <p><b>Email:</b> ${data.email}</p>
        <p><b>City:</b> ${data.city}</p>
        <p><b>Weight:</b> ${data.weight}</p>
        <p><b>Waist:</b> ${data.waist}</p>
        <p><b>Hair:</b> ${data.hair}</p>
        <p><b>Eye:</b> ${data.eye}</p>
        <p><b>Skills:</b> ${data.skills}</p>
        <p><b>experience:</b> ${data.experience}</p>
      `,
      attachments,
    })

    res.json({ success: true, message: "Submission sent 🚀", submission })

  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}