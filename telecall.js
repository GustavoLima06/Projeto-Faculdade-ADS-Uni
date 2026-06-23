// ===== UTILS =====
const ls=(k,d='')=>localStorage.getItem(k)||d;
const lsJ=k=>JSON.parse(ls(k,'[]'));
const lsSet=(k,v)=>localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
const $=id=>document.getElementById(id);
const $$=s=>document.querySelectorAll(s);

// ===== SIDEBAR (hamburger) =====
document.addEventListener('DOMContentLoaded',()=>{
  const hb=$('hamburgerBtn'),so=$('sidebarOverlay'),sb=$('sidebar');
  if(hb)hb.onclick=()=>{sb.classList.toggle('open');so.classList.toggle('show');};
  if(so)so.onclick=()=>{sb.classList.remove('open');so.classList.remove('show');};
});

// ===== ACESSIBILIDADE =====
function applyA11y(){
  const dark=ls('tc_theme','light')==='dark';
  document.body.classList.toggle('dark',dark);
  document.documentElement.style.fontSize=ls('tc_zoom','100')+'%';
  const btn=document.getElementById('themeBtn');
  if(btn)btn.textContent=dark?'☀️':'🌙';
}
function toggleTheme(){
  const dark=ls('tc_theme','light')==='light';
  lsSet('tc_theme',dark?'dark':'light');
  applyA11y();
  const btn=document.getElementById('themeBtn');
  if(btn)btn.textContent=dark?'☀️':'🌙';
}
function zoomIn(){lsSet('tc_zoom',Math.min(+ls('tc_zoom','100')+10,150));applyA11y();}
function zoomOut(){lsSet('tc_zoom',Math.max(+ls('tc_zoom','100')-10,70));applyA11y();}
function resetAccessibility(){lsSet('tc_theme','light');lsSet('tc_zoom','100');applyA11y();}
function togglePass(id,btn){const i=$(id);i.type=i.type==='password'?'text':'password';btn.textContent=i.type==='password'?'👁':'🙈';}

// ===== CARRINHO =====
const getCart=()=>lsJ('tc_cart');
const saveCart=c=>lsSet('tc_cart',c);

function updateCartBadge(){
  const n=getCart().length;
  $$('.cart-badge').forEach(b=>{b.textContent=n;b.classList.toggle('hidden',!n);});
}

function addToCart(nome,preco,nivel,gradient,sigla){
  const uj=localStorage.getItem('tc_currentUser');
  if(!uj||uj==='null'||uj==='{}'){showLoginModal(nome,preco,nivel,gradient,sigla);return;}
  const cart=getCart();
  if(cart.find(i=>i.nome===nome)){showToast('Este serviço já está no carrinho!');return;}
  cart.push({nome,preco,nivel,gradient,sigla});
  saveCart(cart);updateCartBadge();
  if(confirm('✅ "'+nome+'" adicionado!\nIr para o carrinho?'))location.href='proposta.html';
}

function removeFromCart(nome){
  saveCart(getCart().filter(i=>i.nome!==nome));
  updateCartBadge();renderCart();
}

function showToast(msg){
  let tc=document.querySelector('.toast-container');
  if(!tc){tc=document.createElement('div');tc.className='toast-container';tc.style.cssText='position:fixed;top:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:10px';document.body.appendChild(tc);}
  const t=document.createElement('div');
  t.style.cssText='background:#fff5f5;border:1px solid #ffcdd2;color:#c62828;padding:14px 18px;border-radius:12px;font-size:.9rem;font-weight:600;display:flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.15);min-width:260px';
  t.innerHTML=`<span>❌</span><span>${msg}</span><span style="margin-left:auto;cursor:pointer" onclick="this.parentElement.remove()">✕</span>`;
  tc.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity .3s';setTimeout(()=>t.remove(),300);},3500);
}

function showLoginModal(nome,preco,nivel,gradient,sigla){
  const old=$('loginModal');if(old)old.remove();
  const m=document.createElement('div');
  m.id='loginModal';
  m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px';
  m.innerHTML=`<div style="background:#fff;border-radius:20px;max-width:420px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.2);overflow:hidden;">
    <div style="background:linear-gradient(135deg,#003319,#006633,#009933);padding:28px 32px;display:flex;align-items:center;gap:14px;">
      <div style="width:44px;height:44px;border-radius:10px;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;">TC</div>
      <div><div style="color:#fff;font-weight:900;font-size:1.1rem">Acesso necessário</div><div style="color:rgba(255,255,255,.75);font-size:.82rem">Para contratar, faça login ou crie sua conta</div></div>
      <button onclick="$('loginModal').remove()" style="margin-left:auto;background:rgba(255,255,255,.15);border:none;color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;">✕</button>
    </div>
    <div style="padding:24px 28px 28px;">
      <div style="margin-bottom:12px;"><label style="font-size:.75rem;font-weight:700;color:#444;text-transform:uppercase;display:block;margin-bottom:5px">Login</label>
        <input type="text" id="mlLogin" maxlength="6" placeholder="6 letras" style="width:100%;padding:11px 14px;border:1.5px solid #ddd;border-radius:10px;font-size:.92rem;outline:none"></div>
      <div style="margin-bottom:18px;"><label style="font-size:.75rem;font-weight:700;color:#444;text-transform:uppercase;display:block;margin-bottom:5px">Senha</label>
        <input type="password" id="mlSenha" maxlength="8" placeholder="8 letras" style="width:100%;padding:11px 14px;border:1.5px solid #ddd;border-radius:10px;font-size:.92rem;outline:none"
          onkeydown="if(event.key==='Enter')_doML('${nome.replace(/'/g,"\\'")}','${preco}','${nivel}','${gradient}','${sigla}')"></div>
      <div id="mlFeedback" style="font-size:.8rem;color:#c62828;margin-bottom:12px;display:none"></div>
      <button onclick="_doML('${nome.replace(/'/g,"\\'")}','${preco}','${nivel}','${gradient}','${sigla}')"
        style="width:100%;padding:13px;border:none;border-radius:10px;background:linear-gradient(90deg,#006633,#009933);color:#fff;font-weight:800;font-size:.95rem;cursor:pointer;margin-bottom:10px">Entrar e Contratar</button>
      <div style="text-align:center;color:#aaa;font-size:.78rem;margin:12px 0">ou</div>
      <button onclick="localStorage.setItem('tc_pendingCart',JSON.stringify({nome:'${nome.replace(/'/g,"\\'")}',preco:'${preco}',nivel:'${nivel}',gradient:'${gradient}',sigla:'${sigla}'}));location.href='cadastro.html'"
        style="width:100%;padding:12px;border:2px solid #006633;border-radius:10px;background:transparent;color:#006633;font-weight:700;font-size:.9rem;cursor:pointer">Criar conta grátis →</button>
    </div></div>`;
  document.body.appendChild(m);
  setTimeout(()=>{const e=$('mlLogin');if(e)e.focus();},100);
}

function _doML(nome,preco,nivel,gradient,sigla){
  const login=$('mlLogin').value.trim(),senha=$('mlSenha').value,fb=$('mlFeedback');
  if(!/^[A-Za-zÀ-ÿ]{6}$/.test(login)){fb.textContent='Login: exatamente 6 letras.';fb.style.display='block';return;}
  if(!/^[A-Za-zÀ-ÿ]{8}$/.test(senha)){fb.textContent='Senha: exatamente 8 letras.';fb.style.display='block';return;}
  const user=(JSON.parse(localStorage.getItem('tc_users')||'[]')).find(u=>u.login===login&&u.senha===senha);
  if(!user){fb.textContent='Login ou senha incorretos.';fb.style.display='block';return;}
  localStorage.setItem('tc_currentUser',JSON.stringify(user));
  $('loginModal').remove();
  const cart=getCart();
  if(!cart.find(i=>i.nome===nome)){cart.push({nome,preco,nivel,gradient,sigla});saveCart(cart);updateCartBadge();}
  if(confirm('✅ Login realizado!\n"'+nome+'" adicionado.\nIr para o carrinho?'))location.href='proposta.html';
}

// pendingCart após cadastro/login
(function(){
  const p=localStorage.getItem('tc_pendingCart'),uj=localStorage.getItem('tc_currentUser');
  if(p&&uj&&uj!=='null'){
    try{
      const item=JSON.parse(p);localStorage.removeItem('tc_pendingCart');
      const cart=getCart();
      if(!cart.find(i=>i.nome===item.nome)){cart.push(item);saveCart(cart);updateCartBadge();
        setTimeout(()=>{if(confirm('✅ "'+item.nome+'" adicionado!\nIr para o carrinho?'))location.href='proposta.html';},500);}
    }catch(e){}
  }
})();

function doLogout(){
  if(confirm('Deseja sair da sua conta?')){
    localStorage.removeItem('tc_currentUser');localStorage.removeItem('tc_cart');
    location.href='login.html';
  }
}

// ===== MODAL CONTATO =====
function openContactModal(){const m=$('contactModal');if(m)m.classList.add('open');}
function closeContactModal(){const m=$('contactModal');if(m)m.classList.remove('open');}
function switchContactTab(tab,btn){
  $$('.ctab').forEach(b=>b.classList.remove('active'));
  $$('.ctab-panel').forEach(p=>p.classList.remove('active'));
  btn.classList.add('active');
  const p=$('ctab-'+tab);if(p)p.classList.add('active');
}
function submitContactForm(){
  const nome=$('c-nome').value.trim(),email=$('c-email').value.trim(),tel=$('c-tel').value.trim(),fb=$('c-feedback');
  if(!nome||!email||!tel){fb.style.display='block';fb.style.color='#c62828';fb.textContent='Preencha os campos obrigatórios.';return;}
  fb.style.display='block';fb.style.color='#006633';fb.textContent='✅ Mensagem enviada! Entraremos em contato em breve.';
}
function fmtPhone(el){
  const d=(el.value||el).replace(/\D/g,'').replace(/^55/,'').slice(0,10);
  if(!d)return el.value='';
  el.value='(+55)'+d.slice(0,2)+(d.length>2?'-'+d.slice(2):'');
}

// ===== INIT (todas as páginas do portal) =====
function initPage(){
  applyA11y();
  const uj=localStorage.getItem('tc_currentUser');
  // Redirecionar para login se não autenticado
  if(!uj||uj==='null'||uj==='{}'){location.replace('login.html');return;}
  let u={nome:'Usuário',login:'usuario'};
  try{u=JSON.parse(uj);}catch(e){}
  const ini=(u.nome||u.login||'U')[0].toUpperCase();
  ['userName','userNameSidebar'].forEach(id=>{const e=$(id);if(e)e.textContent=u.nome||'Usuário';});
  const ul=$('userLogin');if(ul)ul.textContent='@'+(u.login||'usuario');
  ['avatarInitial','avatarInitialSidebar'].forEach(id=>{const e=$(id);if(e)e.textContent=ini;});
  updateCartBadge();
}

// ===== CARRINHO (proposta.html) =====
function getMyCourses(){return lsJ('tc_mycourses_'+(JSON.parse(localStorage.getItem('tc_currentUser')||'{}').login||'guest'));}
function saveMyCourses(c){lsSet('tc_mycourses_'+(JSON.parse(localStorage.getItem('tc_currentUser')||'{}').login||'guest'),c);}

function renderCart(){
  const cart=getCart(),e=$('content');if(!e)return;
  updateCartBadge();
  if(!cart.length){
    e.innerHTML=`<div style="padding:60px;text-align:center"><div style="font-size:4rem;margin-bottom:16px">🛒</div>
      <h2>Carrinho vazio</h2><p style="color:#666;margin:12px 0 24px">Explore nossos serviços e solicite uma proposta.</p>
      <a href="index.html"><button style="background:#006633;color:#fff;border:none;padding:12px 32px;border-radius:10px;font-weight:700;cursor:pointer">Ver Serviços</button></a></div>`;
    return;
  }
  const sub=cart.reduce((a,i)=>{const v=i.preco.replace('R$ ','').replace(/\/.*$/,'').replace(/\./g,'').replace(',','.');return a+(parseFloat(v)||0);},0);
  const desc=sub*.1,fin=sub-desc;
  e.innerHTML=`<div style="padding:40px"><h1 style="font-size:1.8rem;font-weight:900;margin-bottom:6px">🛒 Meu Carrinho</h1>
    <p style="color:#666;margin-bottom:24px">${cart.length} serviço${cart.length>1?'s':''} no carrinho</p>
    <div class="cart-layout">
      <div>${cart.map(i=>`<div class="cart-item">
        <div class="thumb" style="background:${i.gradient};width:80px;height:60px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.4rem;font-weight:900;color:#fff;flex-shrink:0">${i.sigla}</div>
        <div class="info"><h4>${i.nome}</h4><div class="instr">TELECALL</div></div>
        <span class="price">${i.preco}</span>
        <button class="remove-btn" onclick="removeFromCart('${i.nome.replace(/'/g,"\\'")}')">🗑</button>
      </div>`).join('')}</div>
      <div><div class="cart-summary">
        <h3>Resumo do Pedido</h3>
        <div class="summary-row"><span>Subtotal</span><span>R$ ${sub.toFixed(2).replace('.',',')}</span></div>
        <div class="summary-row"><span>Desconto (10%)</span><span style="color:#1fae6b">− R$ ${desc.toFixed(2).replace('.',',')}</span></div>
        <div class="coupon-row"><input type="text" id="couponInput" placeholder="Cupom de desconto"><button onclick="applyCoupon()">Aplicar</button></div>
        <div id="couponMsg" style="font-size:.82rem;margin-bottom:8px;display:none"></div>
        <div class="summary-row total"><span>Total</span><span>R$ ${fin.toFixed(2).replace('.',',')}</span></div>
        <button class="btn-checkout" onclick="openCheckout(${fin})">Finalizar Compra</button>
        <a href="index.html"><button class="btn-continue">Continuar Comprando</button></a>
      </div></div>
    </div>
    <div class="modal-overlay hidden" id="checkoutModal"><div class="modal-box"><div id="checkoutContent"></div></div></div></div>`;
}

function applyCoupon(){
  const v=$('couponInput').value.trim().toUpperCase(),msg=$('couponMsg');
  msg.style.display='block';
  if(v==='COVIL10'){msg.style.color='#1fae6b';msg.textContent='✅ Cupom aplicado! 10% extra.';}
  else if(!v)msg.style.display='none';
  else{msg.style.color='#c62828';msg.textContent='❌ Cupom inválido.';}
}

function switchTab(t){
  $$('.payment-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));
  $$('.payment-section').forEach(s=>s.classList.toggle('active',s.id==='tab-'+t));
}
function fmtCard(e){e.value=e.value.replace(/\D/g,'').slice(0,16).replace(/(\d{4})(?=\d)/g,'$1 ');}
function fmtDate(e){let v=e.value.replace(/\D/g,'').slice(0,4);e.value=v.length>2?v.slice(0,2)+'/'+v.slice(2):v;}
function closeCheckout(){$('checkoutModal').classList.add('hidden');}

function finalizarCompra(){
  const cart=getCart(),mine=getMyCourses(),dt=new Date().toLocaleDateString('pt-BR');
  cart.forEach(i=>{if(!mine.find(m=>m.nome===i.nome))mine.push({...i,dataCompra:dt});});
  saveMyCourses(mine);saveCart([]);updateCartBadge();
  $('checkoutContent').innerHTML=`<div class="success-screen"><div class="check">🎉</div><h2>Compra Realizada!</h2>
    <p>${cart.length} serviço${cart.length>1?'s contratados':'contratado'} com sucesso!</p>
    <a href="suporte.html"><button class="btn-checkout" style="margin-top:24px">Ver Contratos</button></a></div>`;
}

function openCheckout(total){
  $('checkoutModal').classList.remove('hidden');
  const r=n=>`R$ ${(total/n).toFixed(2).replace('.',',')} sem juros`;
  $('checkoutContent').innerHTML=`
    <h2>💳 Pagamento</h2><p>Total: <b style="color:#006633">R$ ${total.toFixed(2).replace('.',',')}</b></p>
    <div class="payment-tabs">
      <button class="payment-tab active" data-tab="card" onclick="switchTab('card')">💳 Cartão</button>
      <button class="payment-tab" data-tab="pix" onclick="switchTab('pix')">⚡ PIX</button>
      <button class="payment-tab" data-tab="boleto" onclick="switchTab('boleto')">📄 Boleto</button>
    </div>
    <div class="payment-section active" id="tab-card">
      <div class="modal-field"><label>Número do Cartão</label><input type="text" placeholder="0000 0000 0000 0000" maxlength="19" oninput="fmtCard(this)"></div>
      <div class="modal-field"><label>Nome no Cartão</label><input type="text" placeholder="NOME COMPLETO"></div>
      <div class="modal-row">
        <div class="modal-field"><label>Validade</label><input type="text" placeholder="MM/AA" maxlength="5" oninput="fmtDate(this)"></div>
        <div class="modal-field"><label>CVV</label><input type="text" placeholder="123" maxlength="3"></div>
      </div>
    </div>
    <div class="payment-section" id="tab-pix">
      <div class="pix-box"><p>Chave PIX</p><div class="pix-code">telecall@telecall.com.br</div>
        <button class="copy-btn" onclick="navigator.clipboard.writeText('telecall@telecall.com.br');this.textContent='✅ Copiado!'">📋 Copiar</button></div>
    </div>
    <div class="payment-section" id="tab-boleto">
      <div class="pix-box"><p>📄 Vencimento em <b>3 dias úteis</b></p>
        <div class="pix-code">34191.09008 61207.727308 71411.140001 1 97550000${Math.floor(total).toString().padStart(6,'0')}</div>
        <button class="copy-btn" onclick="this.textContent='✅ Copiado!'">📋 Copiar</button></div>
    </div>
    <div class="modal-actions">
      <button class="modal-btn-cancel" onclick="closeCheckout()">Cancelar</button>
      <button class="modal-btn-pay" onclick="finalizarCompra()">✅ Confirmar</button>
    </div>`;
}

function initCartPage(){initPage();renderCart();}

// ===== AUTH =====
const soLetras=v=>/^[A-Za-zÀ-ÿ]+$/.test(v);
const soLetrasEsp=v=>/^[A-Za-zÀ-ÿ\s]+$/.test(v);
const phoneOk=v=>/^\(\+55\)\d{2}-\d{8}$/.test(v);

function cpfOk(v){
  const c=v.replace(/\D/g,'');
  if(c.length!==11||/^(\d)\1{10}$/.test(c))return false;
  let s=0,d;
  for(let i=0;i<9;i++)s+=+c[i]*(10-i);d=(s*10)%11;if(d>=10)d=0;if(d!==+c[9])return false;
  s=0;for(let i=0;i<10;i++)s+=+c[i]*(11-i);d=(s*10)%11;if(d>=10)d=0;return d===+c[10];
}

function authToast(wrap,msg,type){
  const w=document.getElementById(wrap);if(!w)return;
  const t=document.createElement('div');
  t.className='tc-toast '+(type||'err');
  t.innerHTML='<span>'+(type==='ok'?'✅':'❌')+'</span><span>'+msg+'</span><span class="tc-close" onclick="this.parentElement.remove()">✕</span>';
  w.appendChild(t);
  setTimeout(()=>{t.style.transition='opacity .3s';t.style.opacity='0';setTimeout(()=>t.remove(),300);},4000);
}

function initLoginPage(){
  applyA11y();
  const li=$('loginInput'),si=$('passInput');if(!li)return;
  const hint=(id,msg,ok)=>{const e=$(id);if(e){e.textContent=msg;e.className='tc-hint '+(ok?'ok':'err');}};
  li.addEventListener('input',function(){
    const v=this.value.trim();this.classList.remove('err','ok');if(!v){hint('hLogin','',false);return;}
    const ok=soLetras(v)&&v.length===6;this.classList.add(ok?'ok':'err');
    hint('hLogin',ok?'✓ Login válido':'Exatamente 6 letras ('+v.length+'/6)',ok);
  });
  si.addEventListener('input',function(){
    const v=this.value;this.classList.remove('err','ok');if(!v){hint('hPass','',false);return;}
    const ok=soLetras(v)&&v.length===8;this.classList.add(ok?'ok':'err');
    hint('hPass',ok?'✓ Senha válida':'Exatamente 8 letras ('+v.length+'/8)',ok);
  });
  $('loginForm').addEventListener('submit',function(e){
    e.preventDefault();
    const login=li.value.trim(),senha=si.value;let ok=true;
    li.classList.remove('err','ok');si.classList.remove('err','ok');
    if(!soLetras(login)||login.length!==6){authToast('toastWrap','Login: exatamente 6 letras.');li.classList.add('err');ok=false;}else li.classList.add('ok');
    if(!soLetras(senha)||senha.length!==8){authToast('toastWrap','Senha: exatamente 8 letras.');si.classList.add('err');ok=false;}else si.classList.add('ok');
    if(!ok)return;
    const user=(JSON.parse(localStorage.getItem('tc_users')||'[]')).find(u=>u.login===login&&u.senha===senha);
    if(!user){authToast('toastWrap','Login ou senha incorretos.');li.classList.add('err');si.classList.add('err');return;}
    localStorage.setItem('tc_currentUser',JSON.stringify(user));
    authToast('toastWrap','Bem-vindo, '+user.nome.split(' ')[0]+'!','ok');
    setTimeout(()=>location.href='index.html',1200);
  });
}

function setValid(id,ok,msg){
  const e=$(id);if(!e)return;
  e.classList.toggle('is-valid',ok);e.classList.toggle('is-invalid',!ok);
  const fb=$('f'+id[0].toUpperCase()+id.slice(1));
  if(fb){fb.textContent=ok?'':msg;fb.style.display=msg&&!ok?'block':'none';}
}
function clearVal(id){const e=$(id);if(e)e.classList.remove('is-valid','is-invalid');}
const cadToast=(msg,type)=>authToast('toastStack',msg,type);

function initCadastroPage(){
  applyA11y();
  const cpfEl=$('cpf');if(!cpfEl)return;
  cpfEl.addEventListener('input',function(){
    let v=this.value.replace(/\D/g,'').slice(0,11);
    v=v.replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2');
    this.value=v;if(v.replace(/\D/g,'').length<11)clearVal('cpf');
  });
  cpfEl.addEventListener('blur',function(){if(this.value)setValid('cpf',cpfOk(this.value),'CPF inválido.');});
  ['celular','fixo'].forEach(id=>{
    $(id).addEventListener('input',function(){fmtPhone(this);});
    $(id).addEventListener('blur',function(){if(this.value)setValid(id,phoneOk(this.value),'Use (+55)XX-XXXXXXXX');});
  });
  $('nome').addEventListener('input',function(){
    const v=this.value.trim();if(!v){clearVal('nome');return;}
    const ok=soLetrasEsp(v)&&v.length>=15&&v.length<=60;
    setValid('nome',ok,!soLetrasEsp(v)?'Apenas letras e espaços.':v.length<15?'Mínimo 15 ('+v.length+'/60).':'');
  });
  $('loginCad').addEventListener('input',function(){
    const v=this.value.trim();if(!v){clearVal('loginCad');return;}
    const ok=soLetras(v)&&v.length===6;
    setValid('loginCad',ok,!soLetras(v)?'Apenas letras.':'Exatamente 6 letras ('+v.length+'/6).');
  });
  $('senha').addEventListener('input',function(){
    const v=this.value;if(!v){clearVal('senha');return;}
    const ok=soLetras(v)&&v.length===8;
    this.classList.toggle('is-valid',ok);this.classList.toggle('is-invalid',!ok);
    const fe=$('fSenha'),fo=$('fSenhaOk');
    if(fe){fe.textContent=ok?'':(!soLetras(v)?'Apenas letras.':'Exatamente 8 letras ('+v.length+'/8).');fe.style.display=!ok?'block':'none';}
    if(fo){fo.textContent=ok?'✓ Senha válida':'';fo.style.display=ok?'block':'none';}
    if($('confirmar').value)checkConfirmar();
  });
  $('confirmar').addEventListener('input',checkConfirmar);
}

function checkConfirmar(){
  const s=$('senha').value,c=$('confirmar').value;if(!c){clearVal('confirmar');return;}
  const ok=s===c;
  $('confirmar').classList.toggle('is-valid',ok);$('confirmar').classList.toggle('is-invalid',!ok);
  const fe=$('fConfirmar'),fo=$('fConfirmarOk');
  if(fe){fe.textContent='Senhas não coincidem.';fe.style.display=!ok?'block':'none';}
  if(fo){fo.textContent='✓ Senhas coincidem';fo.style.display=ok?'block':'none';}
}

function submitCad(){
  const g=id=>$(id);
  const nome=g('nome').value.trim(),nasc=g('nascimento').value,sexo=g('sexo').value;
  const mae=g('maeNome').value.trim(),cpf=g('cpf').value,cel=g('celular').value;
  const fixo=g('fixo').value,end=g('endereco').value.trim();
  const login=g('loginCad').value.trim(),senha=g('senha').value,confirma=g('confirmar').value;
  if(!nome||!soLetrasEsp(nome)||nome.length<15||nome.length>60){cadToast('Nome: 15 a 60 caracteres alfabéticos.');return;}
  if(!nasc){cadToast('Preencha a Data de Nascimento.');return;}
  if(!sexo){cadToast('Selecione o Sexo.');return;}
  if(!mae){cadToast('Preencha o Nome Materno.');return;}
  if(!cpfOk(cpf)){cadToast('CPF inválido.');return;}
  if(!phoneOk(cel)){cadToast('Celular: use (+55)XX-XXXXXXXX.');return;}
  if(!phoneOk(fixo)){cadToast('Fixo: use (+55)XX-XXXXXXXX.');return;}
  if(!end){cadToast('Preencha o Endereço.');return;}
  if(!soLetras(login)||login.length!==6){cadToast('Login: exatamente 6 letras.');return;}
  if(!soLetras(senha)||senha.length!==8){cadToast('Senha: exatamente 8 letras.');return;}
  if(senha!==confirma){cadToast('Senhas não coincidem.');return;}
  const users=JSON.parse(localStorage.getItem('tc_users')||'[]');
  if(users.find(u=>u.login===login)){cadToast('Login já em uso.');return;}
  const u={nome,nascimento:nasc,sexo,maeNome:mae,cpf,celular:cel,fixo,endereco:end,login,senha};
  users.push(u);localStorage.setItem('tc_users',JSON.stringify(users));localStorage.setItem('tc_currentUser',JSON.stringify(u));
  cadToast('Conta criada! Redirecionando...','ok');
  setTimeout(()=>location.href='index.html',1800);
}