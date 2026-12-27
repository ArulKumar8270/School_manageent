const mongoose=require('mongoose');const hits=new Map();
function security(req,res,next){res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','SAMEORIGIN');res.setHeader('Referrer-Policy','no-referrer');res.removeHeader('X-Powered-By');next();}
function rateLimit(req,res,next){if(!/Login$/.test(req.path))return next();const k=req.ip+req.path,now=Date.now(),a=(hits.get(k)||[]).filter(t=>now-t<600000);a.push(now);hits.set(k,a);if(a.length>30)return res.status(429).json({message:'Too many login attempts'});next();}
function validate(req,res,next){const b=req.body||{};const bad=m=>res.status(400).json({message:m});
for(const [k,v] of Object.entries(req.params||{}))if(/id$/i.test(k)&&v&&!mongoose.isValidObjectId(v))return bad('Invalid '+k);
const seg=req.path.split('/').filter(Boolean);const last=seg[seg.length-1];if(seg.length>1&&/List|Details|ById/i.test(seg[seg.length-2])&&last&&!mongoose.isValidObjectId(last))return bad('Invalid id');const need=f=>f.find(x=>b[x]===undefined||b[x]===''||b[x]===null);
let m=null;if(/AdminReg$/.test(req.path))m=need(['name','schoolName','email','password']);else if(/(Admin|Teacher|Parent)Login$/.test(req.path))m=need(['email','password']);else if(/StudentLogin$/.test(req.path))m=need(['rollNum','studentName','password']);else if(req.method==='POST'&&/Create$/.test(req.path)&&!Object.keys(b).length)return bad('Request body is required');
if(m)return bad(m+' is required');
if(b.password!==undefined&&(typeof b.password!=='string'||b.password.length<3))return bad('password must be at least 3 characters');
if(b.phone!==undefined&&!/^[0-9+\- ]{7,15}$/.test(String(b.phone)))return bad('Invalid phone');
for(const k of ['amount','fee','salary','marks','rollNum'])if(b[k]!==undefined&&isNaN(Number(b[k])))return bad(k+' must be a number');
for(const k of ['date','dob','dueDate','startDate','endDate'])if(b[k]&&isNaN(Date.parse(b[k])))return bad(k+' must be a valid date');
next();}
function errorHandler(err,req,res,next){if(err&&err.name==='ValidationError')return res.status(400).json({message:err.message});if(err&&err.code===11000)return res.status(400).json({message:'Duplicate record'});if(err&&err.type==='entity.too.large')return res.status(413).json({message:'Payload too large'});console.error(err&&err.message);return res.status(500).json({message:'Server error'});}
module.exports={security,rateLimit,validate,errorHandler};

const validationStatus=(req,res,next)=>{const origJson=res.json.bind(res);const origSend=res.send.bind(res);const fix=(body)=>{try{const t=typeof body==='string'?body:JSON.stringify(body||'');if(res.statusCode>=500&&/ValidationError|CastError|is required|Path `|E11000|duplicate key|invalid/i.test(t))res.statusCode=400;}catch(e){} };res.json=(body)=>{fix(body);return origJson(body);};res.send=(body)=>{fix(body);return origSend(body);};next();};
module.exports.validationStatus=validationStatus;
