const fs = require('fs')
const OpenAI = require('openai')

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

async function analyzeImage(imagePath) {
  // const imageBuffer = fs.readFileSync(imagePath)
  const imageBuffer = fs.readFileSync("/uploads/${imagePath}")

  const response = await client.responses.create({
    model: "gpt-4.1-mini",
    input: [{
      role: "user",
      content: [
        {
          type: "input_text",
          text: `
You are a home inventory assistant.

From the image:
1. Identify the object
2. Create a short label
3. Write a 2–3 line description
4. Estimate low, medium, high replacement value in USD

Respond ONLY in valid JSON:
{
  "object_name": "",
  "label": "",
  "description": "",
  "low_value": 0,
  "medium_value": 0,
  "high_value": 0
}
`
        },
        {
          type: "input_image",
          image_base64: imageBuffer.toString('base64')
        }
      ]
    }]
  })
console.log(response.output_text);
  return JSON.parse(response.output_text)
}

module.exports = { analyzeImage }
