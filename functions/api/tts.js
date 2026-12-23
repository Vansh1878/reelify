const LANGS=['en-IN','hi-IN','bn-IN','mr-IN','gu-IN','pa-IN','ta-IN','te-IN','kn-IN','ml-IN'];
const VOICES={male:'shubh_enhi_ads',female:'ishita_hi_ads'};
const fail=(error,status)=>Response.json({error},{status});
export async function onRequestPost({request:req,env}){
  const key=env.SARVAM_API_KEY;
  if(!key)return fail('SARVAM_API_KEY is not set in Cloudflare',500);
  let b;try{b=await req.json()}catch{return fail('Bad request',400)}
  const text=String(b.text||'').trim();
  if(!text||text.length>500||!LANGS.includes(b.lang))return fail('Write 1 to 500 characters and choose a language',400);
  const r=await fetch('https://api.sarvam.ai/text-to-speech',{method:'POST',
    headers:{'api-subscription-key':key,'Content-Type':'application/json'},
    body:JSON.stringify({text,target_language_code:b.lang,model:'bulbul:v4-flash',speaker:VOICES[b.voice]||VOICES.male,
      pace:Math.min(2,Math.max(.5,+b.pace||1)),speech_sample_rate:24000,output_audio_codec:'mp3'})});
  if(!r.ok){console.error(r.status,await r.text());return fail('Sarvam refused the request ('+r.status+'). Check the key and credits.',502)}
  const audio=(await r.json()).audios?.[0];
  return audio?Response.json({audio}):fail('No audio came back',502);
}
