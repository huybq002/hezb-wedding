export function validateWish(name:unknown,message:unknown): {name:string;message:string} | null {
  if(typeof name!=='string'||typeof message!=='string')return null;
  const n=name.trim(),m=message.trim();
  if(n.length<1||n.length>60||m.length<2||m.length>500)return null;
  if(/(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d|<[^>]*>|(.)\1{8})/iu.test(n+' '+m))return null;
  return {name:n,message:m}
}
