import QRCode from "qrcode";

/* ...existing code... */ /* (new file) */

const $ = sel => document.querySelector(sel);
const input = $('#input');
const sizeRange = $('#size');
const ecLevel = $('#ecLevel');
const btnGen = $('#generate');
const btnDownload = $('#download');
const btnCopy = $('#copy');
const canvasWrap = $('#canvasWrap');
const note = $('#note');

let lastDataUrl = null;

function setBusy(state){
  btnGen.disabled = state;
  btnGen.textContent = state ? 'Generating…' : 'Generate';
}

function renderQR(text, size, errorLevel){
  // create an offscreen canvas and render
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  return QRCode.toCanvas(canvas, text, {
    errorCorrectionLevel: errorLevel,
    margin: 1,
    width: size,
    color: {
      dark: '#000000',
      light: '#FFFFFF'
    }
  }).then(() => canvas);
}

async function generate(){
  const val = input.value.trim();
  if(!val){
    note.textContent = 'Please enter a URL or text.';
    return;
  }
  setBusy(true);
  note.textContent = 'Generating QR…';
  try{
    const size = Number(sizeRange.value) || 300;
    const level = ecLevel.value || 'M';
    const canvas = await renderQR(val, size, level);
    // convert to img for better responsive scaling
    const dataUrl = canvas.toDataURL('image/png');
    lastDataUrl = dataUrl;
    canvasWrap.innerHTML = '';
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = 'QR Code';
    canvasWrap.appendChild(img);
    btnDownload.disabled = false;
    btnCopy.disabled = false;
    note.textContent = 'QR ready. You can download or copy it.';
  }catch(err){
    console.error(err);
    note.textContent = 'Error generating QR.';
  }finally{
    setBusy(false);
  }
}

btnGen.addEventListener('click', generate);

btnDownload.addEventListener('click', ()=>{
  if(!lastDataUrl) return;
  const a = document.createElement('a');
  a.href = lastDataUrl;
  a.download = 'qrcode.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
});

btnCopy.addEventListener('click', async ()=>{
  if(!lastDataUrl) return;
  try{
    const res = await fetch(lastDataUrl);
    const blob = await res.blob();
    await navigator.clipboard.write([
      new ClipboardItem({ [blob.type]: blob })
    ]);
    note.textContent = 'Image copied to clipboard.';
  }catch(e){
    console.warn(e);
    note.textContent = 'Copy failed. Try downloading instead.';
  }
});

// quick generate on Enter
input.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter') generate();
});

