const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbydOQHOnXhpyF90JT2ImKsyko1Rjf_yYxs9EOFOKCVetbeR4UeS03LEHIJEbqUANRjf/exec";
const form = document.getElementById("tourForm");
const statusMessage = document.getElementById("statusMessage");
const submitButton = document.getElementById("submitButton");
const previewButton = document.getElementById("finishPreviewButton");
const previewStatus = document.getElementById("previewStatus");
const confettiLayer = document.getElementById("confettiLayer");

function beep(type="click"){
  try{
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    const freq = type === "success" ? 880 : type === "upload" ? 660 : 520;
    osc.frequency.value = freq; osc.type = "sine";
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
    osc.start(); osc.stop(ctx.currentTime + 0.18);
  }catch(e){}
}

document.querySelectorAll(".sound-button, button").forEach(el=>el.addEventListener("click",()=>beep("click")));

function confetti(){
  const colors=["#ff6b9a","#ffbe0b","#42a5f5","#2f9e68","#b565ff"];
  for(let i=0;i<80;i++){
    const piece=document.createElement("span");
    piece.className="confetti";
    piece.style.left=Math.random()*100+"vw";
    piece.style.background=colors[Math.floor(Math.random()*colors.length)];
    piece.style.animationDelay=(Math.random()*0.45)+"s";
    piece.style.transform=`rotate(${Math.random()*180}deg)`;
    confettiLayer.appendChild(piece);
    setTimeout(()=>piece.remove(),2400);
  }
}

previewButton.addEventListener("click",()=>{
  localStorage.setItem("taolinPreviewDone","yes");
  previewStatus.textContent="太棒了！你已完成走讀前導覽，可以出發到站點觀察囉！🌈";
  beep("success");
  confetti();
});
if(localStorage.getItem("taolinPreviewDone")==="yes") previewStatus.textContent="你已完成走讀前導覽。🌟";

function sanitizeText(value){return String(value||"").trim().replace(/[<>]/g,"");}
function validateImage(file){const maxSize=6*1024*1024;if(!file)throw new Error("請上傳一張現場照片。");if(!file.type.startsWith("image/"))throw new Error("請上傳照片檔案。");if(file.size>maxSize)throw new Error("照片檔案太大，請壓縮到 6MB 以下再上傳。");}
function fileToBase64(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const result=String(reader.result||"");const base64=result.split(",")[1];if(!base64){reject(new Error("照片讀取失敗，請重新選擇照片。"));return;}resolve(base64);};reader.onerror=()=>reject(new Error("照片讀取失敗。"));reader.readAsDataURL(file);});}

form.addEventListener("submit",async(event)=>{
  event.preventDefault();
  submitButton.disabled=true;
  statusMessage.textContent="正在上傳，請稍候……";
  beep("upload");
  try{
    const className=sanitizeText(document.getElementById("className").value);
    const seatNumber=sanitizeText(document.getElementById("seatNumber").value);
    const studentName=sanitizeText(document.getElementById("studentName").value);
    const station=sanitizeText(document.getElementById("station").value);
    const reflection=sanitizeText(document.getElementById("reflection").value);
    const photoFile=document.getElementById("photo").files[0];
    validateImage(photoFile);
    if(!className||!seatNumber||!studentName||!station||!reflection) throw new Error("請確認所有欄位都已填寫。");
    if(reflection.length>120) throw new Error("一句話發現請勿超過 120 字。");
    const imageBase64=await fileToBase64(photoFile);
    const payload={className,seatNumber,studentName,station,reflection,fileName:photoFile.name||"taolin-tour-photo.jpg",mimeType:photoFile.type||"image/jpeg",imageBase64,userAgent:navigator.userAgent};
    await fetch(GAS_WEB_APP_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});
    form.reset();
    statusMessage.textContent="已送出！請老師稍後到 Google Sheet 確認資料。🎉";
    beep("success");
    confetti();
  }catch(error){console.error(error);statusMessage.textContent=error.message||"送出失敗，請稍後再試。";}
  finally{submitButton.disabled=false;}
});
