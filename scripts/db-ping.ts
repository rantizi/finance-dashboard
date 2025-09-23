import pg from "pg";
const {Pool}=pg;
const url=process.env.DATABASE_URL!;
console.log("[DB]", url.replace(/:\/\/(.*):(.*)@/,"://<user>:<pass>@"));
const pool=new Pool({connectionString:url});
(async()=>{
  try{
    const r=await pool.query("select 1 as ok");
    console.log("PG OK:", r.rows);
    process.exit(0);
  }catch(err){
    console.error("PG FAIL:", err);
    process.exit(1);
  }
})();
