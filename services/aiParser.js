const OpenAI = require("openai");
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function parseBiodataTextToProfile(text){
  if (!process.env.OPENAI_API_KEY){
    return { core:{ raw_text: text }, custom:{}, meta:{ parser:"fallback", raw_length:text.length } };
  }
  const system = "तू मराठी + इंग्लिश मिश्र biodata text structured JSON मध्ये convert करणारा सहाय्यक आहेस.";
  const user = "हा biodata text JSON मध्ये convert कर:\n\n"+text;
  const completion = await client.responses.create({
    model:"gpt-4.1-mini",
    input:[
      {role:"system", content: system},
      {role:"user", content: user}
    ]
  });
  let raw = completion.output[0].content[0].text.trim();
  if (raw.startsWith("```")) raw = raw.replace(/^```json\s*/i,"").replace(/```$/,"").trim();
  try{
    const obj = JSON.parse(raw);
    obj.meta = obj.meta || {};
    obj.meta.raw_length = text.length;
    return obj;
  } catch(e){
    return { core:{ raw_text: text }, custom:{}, meta:{ parser:"fallback-json-error", raw_length:text.length } };
  }
}
module.exports = { parseBiodataTextToProfile };
