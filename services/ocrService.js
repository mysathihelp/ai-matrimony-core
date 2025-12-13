const fs = require("fs");
const path = require("path");
const Tesseract = require("tesseract.js");
const pdfParse = require("pdf-parse");
const SUPPORTED_IMAGE_EXT = [".jpg",".jpeg",".png"];

async function processFileWithOCR(filePath){
  const ext = path.extname(filePath).toLowerCase();
  if (SUPPORTED_IMAGE_EXT.includes(ext)){
    const res = await Tesseract.recognize(filePath, "eng+mar");
    return res.data.text || "";
  } else if (ext === ".pdf"){
    const buf = fs.readFileSync(filePath);
    const data = await pdfParse(buf);
    return data.text || "";
  } else {
    throw new Error("Unsupported file type "+ext);
  }
}
module.exports = { processFileWithOCR };
