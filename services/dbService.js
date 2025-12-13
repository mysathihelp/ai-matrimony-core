const fs = require("fs");
const path = require("path");
const CryptoJS = require("crypto-js");
const DB_PATH = path.join(__dirname,"..","db","profiles.json");

function loadDb(){
  if (!fs.existsSync(DB_PATH)) return [];
  try{
    return JSON.parse(fs.readFileSync(DB_PATH,"utf-8")||"[]");
  }catch(e){
    return [];
  }
}
function saveDb(data){
  fs.writeFileSync(DB_PATH, JSON.stringify(data,null,2),"utf-8");
}
function makeHash(profile){
  const c = profile.core||{};
  const key = (c.full_name||"") + "|" + (c.dob||"") + "|" + (c.birth_place||"") + "|" + (c.mobile_primary||"");
  return CryptoJS.SHA256(key).toString();
}
async function saveProfileIfNotDuplicate(profile, sourceFile){
  const db = loadDb();
  const hash = makeHash(profile);
  const existing = db.find(p=>p.hash===hash);
  if (existing){
    return { saved:false, reason:"duplicate", profileId: existing.id };
  }
  const id = db.length? db[db.length-1].id+1 : 1;
  const entry = { id, hash, core: profile.core||{}, custom: profile.custom||{}, meta:{ ...(profile.meta||{}), source_file: path.basename(sourceFile||""), created_at: new Date().toISOString() } };
  db.push(entry);
  saveDb(db);
  return { saved:true, reason:"new", profileId:id };
}
module.exports = { saveProfileIfNotDuplicate };
