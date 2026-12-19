const BASE=(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/,'');
export async function request(path,{token,method='GET',body}={}) {
  let response;
  try {
    response=await fetch(BASE+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
  } catch {throw new Error('Cannot connect to CloudOps. Check that the API is running.');}
  if(response.status===204) return null;
  const data=await response.json().catch(()=>({}));
  if(!response.ok){const e=new Error(data.message||'Request failed ('+response.status+').');e.status=response.status;throw e;}
  return data;
}
