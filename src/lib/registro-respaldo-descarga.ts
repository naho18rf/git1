import { fechaLima } from "./lotes";
import { formatNumero } from "./impact";
import { aCsv, AVISO_REGISTRO, totalesPorRol, type FilaRegistro } from "./registro-respaldo";

type Registro = { anio: number; empresa: string; ruc: string; filas: FilaRegistro[] };

export function descargarRegistroCsv(r: Registro) {
  const blob = new Blob([aCsv(r.filas)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `registro-respaldo-remanente-${r.anio}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function descargarRegistroPdf(r: Registro) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const t = totalesPorRol(r.filas);
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.text("Remanente", 18, 22);
  doc.setFontSize(14);
  doc.text(`Registro de respaldo ${r.anio}`, 18, 31);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(doc.splitTextToSize(`${r.empresa} · RUC ${r.ruc}`, 174), 18, 39);
  doc.text(`Generado: ${fechaLima(new Date().toISOString())} (hora de Lima)`, 18, 45);
  doc.setFont("helvetica", "italic");
  const aviso = doc.splitTextToSize(AVISO_REGISTRO, 174);
  doc.text(aviso, 18, 53);
  let y = 53 + aviso.length * 4.5 + 4;
  doc.setFont("helvetica", "normal");
  doc.text(`Entregas completadas: ${r.filas.length}`, 18, y);
  doc.text(`Material entregado: ${formatNumero(t.entregados)} kg · Material recibido: ${formatNumero(t.recibidos)} kg`, 18, y + 5.5);
  y += 14;

  const cabecera = () => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Fecha", 18, y);
    doc.text("Constancia", 50, y);
    doc.text("Rol", 78, y);
    doc.text("Material", 94, y);
    doc.text("Kg", 134, y);
    doc.text("Empresa contraparte (RUC)", 148, y);
    y += 5;
    doc.setFont("helvetica", "normal");
  };
  cabecera();
  for (const f of r.filas) {
    const contraparte = doc.splitTextToSize(`${f.contraparte} (${f.rucContraparte})`, 46).slice(0, 2);
    const alto = Math.max(5, contraparte.length * 4.2 + 1);
    if (y + alto > 280) {
      doc.addPage();
      y = 20;
      cabecera();
    }
    doc.setFontSize(8.5);
    doc.text(f.fecha ? fechaLima(f.fecha).split(",")[0] ?? "" : "", 18, y);
    doc.text(f.constancia, 50, y);
    doc.text(f.rol, 78, y);
    doc.text(doc.splitTextToSize(f.material, 38).slice(0, 1), 94, y);
    doc.text(formatNumero(f.kg), 134, y);
    doc.text(contraparte, 148, y);
    y += alto;
  }
  if (r.filas.length === 0) doc.text("No hay entregas completadas en este año.", 18, y + 3);
  doc.save(`registro-respaldo-remanente-${r.anio}.pdf`);
}
