// script.js

// Referencias a elementos
const valueInput = document.getElementById("barcodeValue");
const formatSelect = document.getElementById("barcodeFormat");
const widthInput = document.getElementById("barcodeWidth");
const heightInput = document.getElementById("barcodeHeight");
const textInput = document.getElementById("barcodeText");
const generateBtn = document.getElementById("generateBtn");
const downloadPNGBtn = document.getElementById("downloadPNG");
const downloadSVGBtn = document.getElementById("downloadSVG");
const downloadTXTBtn = document.getElementById("downloadTXT");
const savedCodesSelect = document.getElementById("savedCodesSelect");
const autoFillBtn = document.getElementById("autoFillBtn");
const deleteCodeBtn = document.getElementById("deleteCodeBtn");
const addFieldBtn = document.getElementById("addFieldBtn");
const newFieldLabel = document.getElementById("newFieldLabel");
const newFieldValue = document.getElementById("newFieldValue");
const fieldsContainer = document.getElementById("fields");
const fieldsPreview = document.getElementById("fieldsPreview");
const hiddenCanvas = document.getElementById("hiddenCanvas");

// Escáner
const startScannerBtn = document.getElementById("startScanner");
const stopScannerBtn = document.getElementById("stopScanner");
const scannerContainer = document.getElementById("scannerContainer");
const scanResult = document.getElementById("scanResult");

let savedCodes = JSON.parse(localStorage.getItem("savedCodes") || "[]");
updateSavedCodesSelect();

// Generar código de barras
function generateBarcode() {
  const value = valueInput.value.trim();
  const format = formatSelect.value;
  const width = parseInt(widthInput.value, 10) || 2;
  const height = parseInt(heightInput.value, 10) || 80;
  const text = textInput.value;

  if (!value) {
    alert("Ingrese un valor para el código de barras");
    return;
  }

  JsBarcode("#barcodeSVG", value, {
    format,
    width,
    height,
    displayValue: !!text,
    text: text || undefined,
  });

  renderFieldsPreview();

  if (!savedCodes.includes(value)) {
    savedCodes.push(value);
    localStorage.setItem("savedCodes", JSON.stringify(savedCodes));
    updateSavedCodesSelect();
  }
}

// Descargar como PNG
function downloadPNG() {
  const svg = document.getElementById("barcodeSVG");
  const xml = new XMLSerializer().serializeToString(svg);
  const img = new Image();
  img.onload = function () {
    hiddenCanvas.width = img.width;
    hiddenCanvas.height = img.height;
    const ctx = hiddenCanvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const a = document.createElement("a");
    a.download = "barcode.png";
    a.href = hiddenCanvas.toDataURL("image/png");
    a.click();
  };
  img.src = "data:image/svg+xml;base64," + btoa(xml);
}

// Descargar como SVG
function downloadSVG() {
  const svg = document.getElementById("barcodeSVG");
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svg);
  const a = document.createElement("a");
  a.download = "barcode.svg";
  a.href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  a.click();
}

// Generar TXT con los códigos guardados
function downloadTXT() {
  if (savedCodes.length === 0) {
    alert("No hay códigos guardados");
    return;
  }
  const blob = new Blob([savedCodes.join("\n")], { type: "text/plain" });
  const a = document.createElement("a");
  a.download = "codigos.txt";
  a.href = URL.createObjectURL(blob);
  a.click();
}

// Actualizar lista de códigos guardados
function updateSavedCodesSelect() {
  savedCodesSelect.innerHTML = "";
  savedCodes.forEach(code => {
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = code;
    savedCodesSelect.appendChild(opt);
  });
}

// Autorrellenar sumando 1 al último código
function autoFillCode() {
  const lastCode = savedCodes[savedCodes.length - 1];
  if (!lastCode) {
    alert("No hay códigos guardados");
    return;
  }
  const prefix = lastCode.slice(0, -1);
  const lastDigit = lastCode.slice(-1);
  if (isNaN(lastDigit)) {
    alert("El último carácter no es un número");
    return;
  }
  const newCode = prefix + (parseInt(lastDigit, 10) + 1);
  valueInput.value = newCode;
}

// Borrar código seleccionado
function deleteSelectedCode() {
  const selected = savedCodesSelect.value;
  if (!selected) return;
  savedCodes = savedCodes.filter(c => c !== selected);
  localStorage.setItem("savedCodes", JSON.stringify(savedCodes));
  updateSavedCodesSelect();
}

// Renderizar campos personalizados
function renderFieldsPreview() {
  fieldsPreview.innerHTML = "";
  document.querySelectorAll("#fields input").forEach(input => {
    const div = document.createElement("div");
    div.textContent = `${input.dataset.label}: ${input.value}`;
    fieldsPreview.appendChild(div);
  });
}

// Agregar campo nuevo
function addField() {
  const label = newFieldLabel.value.trim();
  const value = newFieldValue.value.trim();
  if (!label) return;

  const input = document.createElement("input");
  input.type = "text";
  input.value = value;
  input.dataset.label = label;
  input.placeholder = label;

  input.addEventListener("input", renderFieldsPreview);

  fieldsContainer.appendChild(input);
  newFieldLabel.value = "";
  newFieldValue.value = "";
  renderFieldsPreview();
}

// Escáner con QuaggaJS
function startScanner() {
  Quagga.init({
    inputStream: {
      type: "LiveStream",
      target: scannerContainer,
      constraints: { facingMode: "environment" }
    },
    decoder: {
      readers: ["code_128_reader", "ean_reader", "ean_8_reader", "upc_reader", "code_39_reader"]
    }
  }, err => {
    if (err) {
      console.error(err);
      alert("Error iniciando el escáner");
      return;
    }
    Quagga.start();
  });

  Quagga.onDetected(result => {
    if (result.codeResult && result.codeResult.code) {
      scanResult.textContent = "Código detectado: " + result.codeResult.code;
      valueInput.value = result.codeResult.code;
      Quagga.stop();
    }
  });
}

function stopScanner() {
  Quagga.stop();
  scanResult.textContent = "Escáner detenido";
}

// Listeners
generateBtn.addEventListener("click", generateBarcode);
downloadPNGBtn.addEventListener("click", downloadPNG);
downloadSVGBtn.addEventListener("click", downloadSVG);
downloadTXTBtn.addEventListener("click", downloadTXT);
autoFillBtn.addEventListener("click", autoFillCode);
deleteCodeBtn.addEventListener("click", deleteSelectedCode);
addFieldBtn.addEventListener("click", addField);
startScannerBtn.addEventListener("click", startScanner);
stopScannerBtn.addEventListener("click", stopScanner);
