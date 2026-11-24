import { handleRequest } from '../../lib/server.js';
import { env } from '../../lib/node-env.js';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const GET=(request:Request)=>handleRequest(request,env);
export const POST=(request:Request)=>handleRequest(request,env);
export const PUT=(request:Request)=>handleRequest(request,env);
export const PATCH=(request:Request)=>handleRequest(request,env);
export const DELETE=(request:Request)=>handleRequest(request,env);
