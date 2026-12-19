export const SEVERITIES = ['Low','Medium','High','Critical'];
export const STATUSES = ['Open','In Progress','Resolved'];
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const required = (value, name, min, max) => {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max)
    throw new HttpError(400, name + ' must contain ' + min + '–' + max + ' characters.');
  return value.trim();
};
export function validateIncident(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError(400,'Invalid incident.');
  const title=required(input.title,'Title',3,100);
  const service=required(input.service,'Service',2,60);
  const description=required(input.description,'Description',5,2000);
  if (!SEVERITIES.includes(input.severity)) throw new HttpError(400,'Choose a valid severity.');
  if (!STATUSES.includes(input.status)) throw new HttpError(400,'Choose a valid status.');
  return {title,service,description,severity:input.severity,status:input.status};
}
export function validateCredentials(input={}, register=false) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError(400,'Invalid credentials.');
  const email=required(input.email,'Email',3,254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400,'Enter a valid email.');
  const password=input.password;
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password,'utf8') > 72)
    throw new HttpError(400,'Password must be at least 8 characters and at most 72 UTF-8 bytes.');
  return {...(register?{name:required(input.name,'Name',2,60)}:{}),email,password};
}
export function changes(before, after) {
  return ['title','service','description','severity','status'].filter(k=>before[k]!==after[k]);
}
