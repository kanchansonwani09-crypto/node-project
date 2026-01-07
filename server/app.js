const express = require('express')
const cors = require('cors') 
const path = require('path')

const upload = require('./upload') //upload.js which uploads files to folder using multer lib 
const db = require('./database')

const configenv = require('dotenv').config();
const { analyzeImage } = require('./ai')



const app = express()

app.use(cors())
app.use(express.json())

// Serve frontend
// “When someone visits my server, serve files from the public folder.”
//reason to use this line instead of routing our file using app.get function is
//since index.html also using style.css and app.js, which means if we use app.get functio we also need to call them separately, but using express.static can serve all at once
app.use(express.static(path.join(__dirname, '../public')))

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// API: create item
// app.post('/api/items', upload.single('photo'), (req, res) => {
//   const { object_name = 'Unknown' } = req.body
//   const photo = req.file.filename

//   //call AI api to get data of clicked item


//   db.run(
//     `INSERT INTO items (project_id, photo, object_name)
//      VALUES (1, ?, ?)`,
//     [photo, object_name],
//     function () {
//       res.json({ id: this.lastID })
//     }
//   )
// })

app.post('/api/items', upload.single('photo'), async (req, res) => {
  // const imagePath = req.file.path
  const { object_name = 'Unknown' } = req.body
  const imagePath = req.file.filename
  db.run(
    `INSERT INTO items (project_id, photo, object_name)
     VALUES (1, ?, ?)`,
    [imagePath, object_name],
    async function (err) {
      if (err) return res.status(500).json(err)

      const itemId = this.lastID

      try {
        const aiData = await analyzeImage(`/uploads/${imagePath}`)

        db.run(`
          UPDATE items SET
            label = ?,
            description = ?,
            low_value = ?,
            medium_value = ?,
            high_value = ?
          WHERE id = ?
        `, [
          aiData.label,
          aiData.description,
          aiData.low_value,
          aiData.medium_value,
          aiData.high_value,
          itemId
        ])

        res.json({
          id: itemId,
          image_path: imagePath,
          ai: aiData
        })

      } catch (aiErr) {
        res.json({
          id: itemId,
          image_path: imagePath,
          ai_error: true
        })
      }
    }
  )
})



// API: list items
app.get('/api/items', (req, res) => {
  db.all(`SELECT * FROM items ORDER BY created_at DESC`, [], (err, rows) => {
    res.json(rows)
  })
})

app.get('/api/items/:id', (req, res) => {
  const { id } = req.params

  db.get(
    'SELECT * FROM items WHERE id = ?',
    [id],
    (err, row) => {
      if (err) return res.status(500).json(err)
      res.json(row)
    }
  )
})

app.put('/api/items/:id', (req, res) => {
  const { id } = req.params
  const {
    label,
    description,
    low_value,
    medium_value,
    high_value
  } = req.body

  db.run(
    `UPDATE items SET
      label = ?,
      description = ?,
      low_value = ?,
      medium_value = ?,
      high_value = ?
     WHERE id = ?`,
    [label, description, low_value, medium_value, high_value, id],
    err => {
      if (err) return res.status(500).json(err)
      res.json({ success: true })
    }
  )
})


app.listen(3000, () => {
  console.log('This Server running at http://localhost:3000')
})
