const $ = id => document.getElementById(id);
const colors = [
  ["Black","#171717"],["White","#ffffff"],["Navy","#263c63"],["Red","#a9363e"],
  ["Blue","#547da6"],["Green","#4d6a50"],["Beige","#d7c3a3"],["Pink","#dca9b4"],
  ["Brown","#76513e"],["Purple","#78618f"],["Grey","#92979a"],["Olive","#777b45"]
];
let gender="Women", color="Black";
const picker=$("colorPicker");
colors.forEach(([name,hex])=>{const b=document.createElement("button");b.className="swatch"+(name===color?" active":"");b.style.background=hex;b.title=name;b.setAttribute("aria-label",name);b.onclick=()=>{color=name;document.querySelectorAll(".swatch").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("colorName").textContent=name};picker.appendChild(b)});
document.querySelectorAll("#genderChoices .choice").forEach(b=>b.onclick=()=>{gender=b.dataset.value;document.querySelectorAll("#genderChoices .choice").forEach(x=>x.classList.toggle("active",x===b))});
$("generate").onclick=async()=>{
 const payload={gender,destination:$("destination").value,style:$("style").value,color,weather:$("weather").value};
 $("recommendation").innerHTML='<div class="empty-state"><span>CREATING YOUR STYLE BOARD…</span></div>';
 try{
  const r=await fetch("/api/recommend",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const d=await r.json();if(!r.ok)throw new Error(d.message||"Could not generate look");
  renderLook(d.recommendation);
 }catch(e){$("recommendation").innerHTML=`<p>${e.message}</p>`}
};
const colorHex={"White":"#fff","Black":"#171717","Beige":"#d7c3a3","Grey":"#92979a","Forest Green":"#315a45","Navy":"#263c63","Burgundy":"#803746","Olive":"#777b45","Sky Blue":"#8bb8d5","Chocolate":"#65432f","Camel":"#bd9565","Light Grey":"#c8c9c7","Mustard":"#c49a35","Cream":"#eee5d2","Charcoal":"#44484b","Denim Blue":"#42658b","Rust":"#a85e3d","Brown":"#76513e","Terracotta":"#b96f55","Pink":"#dca9b4","Purple":"#78618f","Lilac":"#c4add6"};
function renderLook(x){
 const sw=x.matchingColors.map(c=>`<span class="match"><i style="background:${colorHex[c]||"#aaa"}"></i>${c}</span>`).join("");
 $("recommendation").innerHTML=`<div class="look-result"><span class="tag">YOUR PERSONAL STYLE BOARD / ${x.gender.toUpperCase()}</span><h3>${x.destination} edit</h3><div class="look-item"><small>THE OUTFIT</small><b>${x.outfit.main}</b></div><div class="look-item"><small>PAIR IT WITH</small><b>${x.outfit.bottom}</b></div><div class="look-item"><small>SHOES</small><b>${x.outfit.shoes}</b></div><div class="look-item"><small>ACCESSORIES</small><b>${x.outfit.extras}</b></div><div class="look-item"><small>HAIR & GROOMING</small><b>${x.hair} ${x.outfit.grooming||""}</b></div><div class="look-item"><small>MAKEUP / GROOMING FINISH</small><b>${x.beauty}</b></div><div class="look-item"><small>COLOURS THAT PAIR WITH ${x.baseColor.toUpperCase()}</small><div class="match-swatches">${sw}</div></div><p class="tryon-status">${x.note}</p><button class="save-look" id="saveLook">♡ Save this look</button><span id="saveStatus"></span></div>`;
 $("saveLook").onclick=async()=>{const sessionId=localStorage.vibefitSession||(localStorage.vibefitSession="vf-"+Math.random().toString(36).slice(2));try{const r=await fetch("/api/looks",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...{sessionId},...{gender:x.gender,destination:x.destination,style:x.style,color:x.baseColor}})});const d=await r.json();$("saveStatus").textContent=r.ok?" Saved to your account on this browser.":" "+(d.message||"Database not configured.");}catch{$("saveStatus").textContent=" Database not configured yet."}};
}
$("personImage").onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>8*1024*1024){$("tryonStatus").textContent="Please choose an image smaller than 8 MB.";e.target.value="";return}const img=$("preview");img.src=URL.createObjectURL(f);img.classList.remove("hidden")};
$("tryonForm").onsubmit=async e=>{e.preventDefault();const file=$("personImage").files[0];if(!file)return;const fd=new FormData();fd.append("personImage",file);fd.append("garmentDescription",$("garment").value);fd.append("sessionId",localStorage.vibefitSession||"guest");$("tryonStatus").textContent="Uploading securely to your VibeFit server…";
 try{const r=await fetch("/api/tryon",{method:"POST",body:fd});const d=await r.json();$("tryonStatus").textContent=d.message||"Request complete.";if(d.uploadedImage)$("tryonStatus").textContent+=" Uploaded file: "+d.uploadedImage;}catch(err){$("tryonStatus").textContent="Could not contact server: "+err.message}
};
$("menu").onclick=()=>$("menu").nextElementSibling.classList.toggle("open");
