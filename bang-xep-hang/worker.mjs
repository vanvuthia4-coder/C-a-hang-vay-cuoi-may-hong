export default {
  async fetch(request, env) {
    const origin=env.GAME_ORIGIN, path=new URL(request.url).pathname;
    const headers={'Access-Control-Allow-Origin':origin, 'Vary':'Origin','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
    const reply=(body,status=200)=>Response.json(body,{status,headers});
    if(request.headers.get('Origin') && request.headers.get('Origin')!==origin)return reply({error:'origin'},403);
    if(path!=='/scores')return reply({error:'path'},404);
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(request.method==='GET'){
      const {results}=await env.DB.prepare('SELECT name,score FROM shops ORDER BY score DESC, id ASC LIMIT 100').all();
      return reply(results);
    }
    if(request.method!=='POST')return reply({error:'method'},405);
    let p;try{const raw=await request.text();if(raw.length>512)return reply({error:'size'},413);p=JSON.parse(raw);}catch{return reply({error:'json'},400);}
    if(!p || typeof p.token!=='string'|| !/^[a-f0-9]{64}$/.test(p.token)||typeof p.name!=='string'||!p.name.trim()||p.name.length>28||!Number.isSafeInteger(p.score)||p.score<0||p.score>1e12)return reply({error:'invalid'},400);
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p.token));
    const id=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
    await env.DB.prepare('INSERT INTO shops(id,name,score) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,score=max(shops.score,excluded.score)').bind(id,p.name.trim(),p.score).run();
    return reply({ok:true});
  }
};
