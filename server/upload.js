const multer = require('multer') // this handles multipart/data, like file uploading 

const storage = multer.diskStorage({
  destination: 'uploads/', //where to upload
  filename: (_, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname)
  }
})

module.exports = multer({ storage })
