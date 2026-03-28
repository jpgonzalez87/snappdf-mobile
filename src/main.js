import { jsPDF } from "jspdf";
import "./style.css";

const app = document.querySelector("#app");

app.innerHTML = `
  <div class="app-shell">
    <div class="card">
      <div class="brand-row">
        <div class="brand-mark">S</div>
        <div>
          <h1>SnapPDF</h1>
          <p class="subhead">Convertí imágenes en un PDF en segundos.</p>
        </div>
      </div>

      <p class="hint">
        Seleccioná imágenes PNG o JPG, ordenalas y descargá un único PDF.
        Todo se procesa localmente en tu dispositivo.
      </p>

      <div class="row">
        <input id="fileInput" type="file" accept="image/png,image/jpeg,image/jpg" multiple />
        <input id="pdfName" type="text" value="SnapPDF" placeholder="Nombre del PDF" />
      </div>

      <div class="row actions">
        <button id="mergeBtn">Generar PDF</button>
        <button id="clearBtn" class="secondary">Limpiar</button>
      </div>

      <ul id="imageList"></ul>
      <div class="status" id="status"></div>
    </div>
  </div>
`;

const fileInput = document.getElementById("fileInput");
const imageList = document.getElementById("imageList");
const mergeBtn = document.getElementById("mergeBtn");
const clearBtn = document.getElementById("clearBtn");
const statusEl = document.getElementById("status");
const pdfNameEl = document.getElementById("pdfName");

let filesData = [];

fileInput.addEventListener("change", async (event) => {
  const selectedFiles = Array.from(event.target.files || []);
  for (const file of selectedFiles) {
    const dataUrl = await readFileAsDataURL(file);
    filesData.push({
      name: file.name,
      type: file.type,
      dataUrl,
    });
  }
  renderList();
  fileInput.value = "";
});

clearBtn.addEventListener("click", () => {
  filesData = [];
  renderList();
  setStatus("Lista limpiada.");
});

mergeBtn.addEventListener("click", async () => {
  if (filesData.length === 0) {
    setStatus("Primero agregá al menos una imagen.");
    return;
  }

  try {
    setStatus("Generando PDF...");
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;

    for (let i = 0; i < filesData.length; i++) {
      if (i > 0) pdf.addPage();

      const imgProps = await getImageDimensions(filesData[i].dataUrl);
      const ratio = Math.min(
        usableWidth / imgProps.width,
        usableHeight / imgProps.height
      );

      const renderWidth = imgProps.width * ratio;
      const renderHeight = imgProps.height * ratio;
      const x = (pageWidth - renderWidth) / 2;
      const y = (pageHeight - renderHeight) / 2;
      const format = filesData[i].type.includes("png") ? "PNG" : "JPEG";

      pdf.addImage(
        filesData[i].dataUrl,
        format,
        x,
        y,
        renderWidth,
        renderHeight
      );
    }

    const fileName =
      (pdfNameEl.value || "SnapPDF")
        .trim()
        .replace(/\.pdf$/i, "") + ".pdf";

    pdf.save(fileName);
    setStatus(`PDF generado: ${fileName}`);
  } catch (error) {
    console.error(error);
    setStatus("Ocurrió un error al generar el PDF.");
  }
});

function renderList() {
  imageList.innerHTML = "";

  filesData.forEach((file, index) => {
    const li = document.createElement("li");

    const img = document.createElement("img");
    img.src = file.dataUrl;
    img.className = "thumb";

    const meta = document.createElement("div");
    meta.className = "file-meta";
    meta.innerHTML = `
      <strong>${index + 1}. ${escapeHtml(file.name)}</strong>
      <span>${file.type || "imagen"}</span>
    `;

    const controls = document.createElement("div");
    controls.className = "controls";

    const upBtn = document.createElement("button");
    upBtn.textContent = "↑ Subir";
    upBtn.className = "secondary";
    upBtn.disabled = index === 0;
    upBtn.onclick = () => moveItem(index, -1);

    const downBtn = document.createElement("button");
    downBtn.textContent = "↓ Bajar";
    downBtn.className = "secondary";
    downBtn.disabled = index === filesData.length - 1;
    downBtn.onclick = () => moveItem(index, 1);

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Eliminar";
    removeBtn.className = "danger";
    removeBtn.onclick = () => removeItem(index);

    controls.appendChild(upBtn);
    controls.appendChild(downBtn);
    controls.appendChild(removeBtn);

    li.appendChild(img);
    li.appendChild(meta);
    li.appendChild(controls);

    imageList.appendChild(li);
  });
}

function moveItem(index, direction) {
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= filesData.length) return;
  [filesData[index], filesData[newIndex]] = [filesData[newIndex], filesData[index]];
  renderList();
}

function removeItem(index) {
  filesData.splice(index, 1);
  renderList();
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getImageDimensions(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = reject;
    img.src = dataUrl;
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.innerText = text;
  return div.innerHTML;
}

function setStatus(message) {
  statusEl.textContent = message;
}
