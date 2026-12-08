const AUTH_URL='https://xhdmobgwjokaqkwsxwdz.supabase.co';
const AUTH_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhoZG1vYmd3am9rYXFrd3N4d2R6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MjQ4OTIsImV4cCI6MjExMjMwMDg5Mn0.TN9YL8uFYkf3OIYtoZCdbyShUm2-QTXN2Yr6RevtnOk';
const AUTH_TOKEN_KEY='m22-auth-token';
function authHeaders(){return {apikey:AUTH_KEY,'Content-Type':'application/json'}}
function authScreen(message=''){
  if(document.querySelector('#authScreen'))return;
  const el=document.createElement('div');el.id='authScreen';el.className='auth-screen';el.innerHTML=`<div class="auth-card"><img src="assets/logo-redonda-small.jpg" alt="M22 RUN"><h1>M22 RUN</h1><p>Acesse para sincronizar seus dados.</p><form id="authForm"><input id="authEmail" type="email" placeholder="Seu e-mail" required><input id="authPassword" type="password" placeholder="Senha" minlength="6" required><button class="btn lime" type="submit">Entrar</button><button class="btn outline" type="button" id="signupBtn">Criar conta</button><small id="authMessage">${message}</small></form></div>`;document.body.appendChild(el);
  el.querySelector('#authForm').onsubmit=async e=>{e.preventDefault();await login()};el.querySelector('#signupBtn').onclick=signup;
}
async function login(){const email=$('#authEmail').value.trim(),password=$('#authPassword').value;setAuthMessage('Entrando...');try{const r=await fetch(`${AUTH_URL}/auth/v1/token?grant_type=password`,{method:'POST',headers:authHeaders(),body:JSON.stringify({email,password})});const x=await r.json();if(!r.ok)throw Error(x.msg||x.error_description||'Não foi possível entrar');localStorage.setItem(AUTH_TOKEN_KEY,JSON.stringify(x));document.querySelector('#authScreen')?.remove();toast('Login realizado.');setTimeout(()=>window.loadSyncedResults?.(),100)}catch(e){setAuthMessage(e.message)}}
async function signup(){const email=$('#authEmail').value.trim(),password=$('#authPassword').value;if(!email||password.length<6){setAuthMessage('Informe e-mail e senha com pelo menos 6 caracteres.');return}setAuthMessage('Criando conta...');try{const r=await fetch(`${AUTH_URL}/auth/v1/signup`,{method:'POST',headers:authHeaders(),body:JSON.stringify({email,password})});const x=await r.json();if(!r.ok)throw Error(x.msg||x.error_description||'Não foi possível criar a conta');if(x.access_token){localStorage.setItem(AUTH_TOKEN_KEY,JSON.stringify(x));document.querySelector('#authScreen')?.remove();toast('Conta criada.')}else setAuthMessage('Conta criada. Verifique seu e-mail para confirmar.')}catch(e){setAuthMessage(e.message)}}
function setAuthMessage(x){const e=document.querySelector('#authMessage');if(e)e.textContent=x}
function authUser(){try{return JSON.parse(localStorage.getItem(AUTH_TOKEN_KEY)||'null')}catch(e){return null}}
function logout(){localStorage.removeItem(AUTH_TOKEN_KEY);location.reload()}
document.addEventListener('DOMContentLoaded',()=>{if(!authUser())authScreen()});
