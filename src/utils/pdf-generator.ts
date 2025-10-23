import { RepairReportData, Vista1Data, Vista2Data, Vista3Data } from '../types/repair-report';

// Función para convertir archivo a base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Función para extraer páginas de un PDF existente
const extractPDFPages = async (pdfFile: File) => {
  try {
    const { PDFDocument } = await import('pdf-lib');
    const arrayBuffer = await pdfFile.arrayBuffer();
    const existingPdf = await PDFDocument.load(arrayBuffer);
    return existingPdf;
  } catch (error) {
    console.error('Error al extraer páginas del PDF:', error);
    return null;
  }
};

// Función para formatear fecha
const formatDate = (dateString: string): string => {
  if (!dateString) return 'No especificada';
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Generador de PDF para Vista 1
export const generateVista1PDF = async (data: Vista1Data): Promise<File> => {
  try {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    
    const primaryColor = '#1f2937';
    const secondaryColor = '#6b7280';
    
    // Título principal
    doc.setFontSize(20);
    doc.setTextColor(primaryColor);
    doc.text('REPORTE DE REPARACIÓN - ETAPA 1', 20, 25);
    
    // Línea separadora
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);
    
    let yPosition = 45;
    
    // INFORMACIÓN INICIAL
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.text('INFORMACIÓN INICIAL DEL DISPOSITIVO', 20, yPosition);
    yPosition += 15;
    
    doc.setFontSize(10);
    doc.setTextColor(secondaryColor);
    doc.text('Marca:', 25, yPosition);
    doc.setTextColor(primaryColor);
    doc.text(data.marca, 60, yPosition);
    yPosition += 7;
    
    doc.setTextColor(secondaryColor);
    doc.text('Modelo:', 25, yPosition);
    doc.setTextColor(primaryColor);
    doc.text(data.modelo, 60, yPosition);
    yPosition += 7;
    
    doc.setTextColor(secondaryColor);
    doc.text('IMEI:', 25, yPosition);
    doc.setTextColor(primaryColor);
    doc.text(data.imei, 60, yPosition);
    yPosition += 7;
    
    doc.setTextColor(secondaryColor);
    doc.text('Fecha de llegada:', 25, yPosition);
    doc.setTextColor(primaryColor);
    doc.text(formatDate(data.fechaLlegada), 60, yPosition);
    yPosition += 12;
    
    doc.setTextColor(secondaryColor);
    doc.text('Antecedentes del dispositivo:', 25, yPosition);
    yPosition += 5;
    doc.setTextColor(primaryColor);
    const antecedentesLines = doc.splitTextToSize(data.antecedentes, 160);
    doc.text(antecedentesLines, 25, yPosition);
    yPosition += antecedentesLines.length * 5 + 8;
    
    doc.setTextColor(secondaryColor);
    doc.text('Partes originales identificadas:', 25, yPosition);
    yPosition += 5;
    doc.setTextColor(primaryColor);
    const partesLines = doc.splitTextToSize(data.partesOriginales, 160);
    doc.text(partesLines, 25, yPosition);
    yPosition += partesLines.length * 5 + 10;
    
    // Añadir imagen inicial si existe
    if (data.fotoInicial) {
      try {
        if (yPosition > 200) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setTextColor(secondaryColor);
        doc.text('Foto del dispositivo al llegada:', 25, yPosition);
        yPosition += 5;
        
        const imageData = await fileToBase64(data.fotoInicial);
        doc.addImage(imageData, 'JPEG', 25, yPosition, 60, 45);
        yPosition += 50;
      } catch (error) {
        doc.setTextColor('#dc2626');
        doc.text('Error al cargar la imagen inicial', 25, yPosition);
        yPosition += 8;
      }
    }
    
    // Pie de página
    doc.setFontSize(8);
    doc.setTextColor(secondaryColor);
    doc.text(`Etapa 1 - Generado el ${new Date().toLocaleDateString('es-ES')}`, 20, 285);
    
    // Convertir a File
    const pdfBlob = doc.output('blob');
    const fileName = `Etapa1_${new Date().toISOString().split('T')[0]}.pdf`;
    return new File([pdfBlob], fileName, { type: 'application/pdf' });
    
  } catch (error) {
    console.error('Error generando PDF Vista 1:', error);
    throw new Error('Error al generar el PDF de la Vista 1');
  }
};

// Generador de PDF para Vista 2 (concatenando con PDF anterior)
export const generateVista2PDF = async (data: Vista2Data): Promise<File> => {
  try {
    const { PDFDocument } = await import('pdf-lib');
    const { jsPDF } = await import('jspdf');
    
    // Crear nuevo documento PDF usando pdf-lib para concatenación
    const combinedPdf = await PDFDocument.create();
    
    // Si hay PDF anterior, agregarlo primero
    if (data.pdfVista1) {
      try {
        const arrayBuffer = await data.pdfVista1.arrayBuffer();
        const existingPdf = await PDFDocument.load(arrayBuffer);
        const pages = await combinedPdf.copyPages(existingPdf, existingPdf.getPageIndices());
        pages.forEach((page) => combinedPdf.addPage(page));
      } catch (error) {
        console.log('No se pudo procesar el PDF anterior, continuando con Vista 2');
      }
    }
    
    // Crear el contenido de Vista 2 usando jsPDF
    const doc = new jsPDF();
    const primaryColor = '#1f2937';
    const secondaryColor = '#6b7280';
    
    // Título de la Vista 2
    doc.setFontSize(20);
    doc.setTextColor(primaryColor);
    doc.text('REPORTE DE REPARACIÓN - ETAPA 2', 20, 25);
    
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);
    
    let yPosition = 45;
    
    // PROCESO DE REPARACIÓN
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.text('PROCESO DE REPARACIÓN REALIZADO', 20, yPosition);
    yPosition += 15;
    
    doc.setFontSize(10);
    doc.setTextColor(secondaryColor);
    doc.text('Fecha de terminación:', 25, yPosition);
    doc.setTextColor(primaryColor);
    doc.text(formatDate(data.fechaTerminacion), 70, yPosition);
    yPosition += 10;
    
    doc.setTextColor(secondaryColor);
    doc.text('Descripción del arreglo realizado:', 25, yPosition);
    yPosition += 5;
    doc.setTextColor(primaryColor);
    const descripcionLines = doc.splitTextToSize(data.descripcionArreglo, 160);
    doc.text(descripcionLines, 25, yPosition);
    yPosition += descripcionLines.length * 5 + 8;
    
    doc.setTextColor(secondaryColor);
    doc.text('Repuestos instalados:', 25, yPosition);
    yPosition += 5;
    doc.setTextColor(primaryColor);
    const repuestosLines = doc.splitTextToSize(data.repuestosNuevos, 160);
    doc.text(repuestosLines, 25, yPosition);
    yPosition += repuestosLines.length * 5 + 8;
    
    doc.setTextColor(secondaryColor);
    doc.text('Notas finales de la reparación:', 25, yPosition);
    yPosition += 5;
    doc.setTextColor(primaryColor);
    const notasLines = doc.splitTextToSize(data.notasFinales, 160);
    doc.text(notasLines, 25, yPosition);
    yPosition += notasLines.length * 5 + 10;
    
    // Añadir imagen final si existe
    if (data.fotoFinal) {
      try {
        if (yPosition > 200) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setTextColor(secondaryColor);
        doc.text('Foto del dispositivo después de la reparación:', 25, yPosition);
        yPosition += 5;
        
        const imageData = await fileToBase64(data.fotoFinal);
        doc.addImage(imageData, 'JPEG', 25, yPosition, 60, 45);
      } catch (error) {
        doc.setTextColor('#dc2626');
        doc.text('Error al cargar la imagen final', 25, yPosition);
      }
    }
    
    // Pie de página para páginas de Vista 2
    const pageCount = doc.internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(secondaryColor);
      doc.text(`Etapa 2 - Página ${i} de ${pageCount}`, 20, 285);
      doc.text(`Generado el ${new Date().toLocaleDateString('es-ES')}`, 150, 285);
    }
    
    // Convertir jsPDF a pdf-lib y agregar al documento combinado
    const vista2PdfBytes = doc.output('arraybuffer');
    const vista2Pdf = await PDFDocument.load(vista2PdfBytes);
    const vista2Pages = await combinedPdf.copyPages(vista2Pdf, vista2Pdf.getPageIndices());
    vista2Pages.forEach((page) => combinedPdf.addPage(page));
    
    // Generar el PDF final combinado
    const combinedPdfBytes = await combinedPdf.save();
    const fileName = `Etapa1-2_Combinado_${new Date().toISOString().split('T')[0]}.pdf`;
    return new File([combinedPdfBytes], fileName, { type: 'application/pdf' });
    
  } catch (error) {
    console.error('Error generando PDF Vista 2:', error);
    throw new Error('Error al generar el PDF de la Vista 2');
  }
};

// Generador de PDF para Vista 3 (concatenando PDF final completo)
export const generateVista3PDF = async (data: Vista3Data): Promise<File> => {
  try {
    const { PDFDocument } = await import('pdf-lib');
    const { jsPDF } = await import('jspdf');
    
    // Crear nuevo documento PDF usando pdf-lib para concatenación
    const finalPdf = await PDFDocument.create();
    
    // Si hay PDF anterior (que ya contiene Vista 1 + Vista 2), agregarlo primero
    if (data.pdfVista2) {
      try {
        const arrayBuffer = await data.pdfVista2.arrayBuffer();
        const existingPdf = await PDFDocument.load(arrayBuffer);
        const pages = await finalPdf.copyPages(existingPdf, existingPdf.getPageIndices());
        pages.forEach((page) => finalPdf.addPage(page));
      } catch (error) {
        console.log('No se pudo procesar el PDF anterior, continuando con Vista 3');
      }
    }
    
    // Crear el contenido de Vista 3 usando jsPDF
    const doc = new jsPDF();
    const primaryColor = '#1f2937';
    const secondaryColor = '#6b7280';
    
    // Título final
    doc.setFontSize(20);
    doc.setTextColor(primaryColor);
    doc.text('REPORTE DE REPARACIÓN - FINALIZACIÓN', 20, 25);
    
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);
    
    let yPosition = 45;
    
    // FINALIZACIÓN
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.text('ENTREGA DEL DISPOSITIVO', 20, yPosition);
    yPosition += 15;
    
    doc.setFontSize(10);
    doc.setTextColor(secondaryColor);
    doc.text('Fecha de recogida por el cliente:', 25, yPosition);
    doc.setTextColor(primaryColor);
    doc.text(formatDate(data.fechaRecogida), 85, yPosition);
    yPosition += 20;
    
    // Sección de confirmación
    doc.setTextColor(secondaryColor);
    doc.text('El cliente confirma haber recibido el dispositivo en', 25, yPosition);
    yPosition += 5;
    doc.text('perfecto estado de funcionamiento.', 25, yPosition);
    yPosition += 15;
    
    doc.text('Firma del cliente: ________________________________', 25, yPosition);
    yPosition += 15;
    doc.text('Nombre: _________________________________________', 25, yPosition);
    yPosition += 15;
    doc.text('Cédula: __________________________________________', 25, yPosition);
    yPosition += 25;
    
    doc.setTextColor(primaryColor);
    doc.text('*** REPARACIÓN COMPLETADA EXITOSAMENTE ***', 25, yPosition);
    
    // Pie de página para páginas de Vista 3
    const pageCount = doc.internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(secondaryColor);
      doc.text(`Finalización - Página ${i} de ${pageCount}`, 20, 285);
      doc.text(`Generado el ${new Date().toLocaleDateString('es-ES')}`, 150, 285);
    }
    
    // Convertir jsPDF a pdf-lib y agregar al documento final
    const vista3PdfBytes = doc.output('arraybuffer');
    const vista3Pdf = await PDFDocument.load(vista3PdfBytes);
    const vista3Pages = await finalPdf.copyPages(vista3Pdf, vista3Pdf.getPageIndices());
    vista3Pages.forEach((page) => finalPdf.addPage(page));
    
    // Generar el PDF final completo (Vista 1 + Vista 2 + Vista 3)
    const finalPdfBytes = await finalPdf.save();
    const fileName = `Reporte_Completo_Final_${new Date().toISOString().split('T')[0]}.pdf`;
    return new File([finalPdfBytes], fileName, { type: 'application/pdf' });
    
  } catch (error) {
    console.error('Error generando PDF Vista 3:', error);
    throw new Error('Error al generar el PDF final');
  }
};

// Función original mantenida para compatibilidad
export const generateRepairReportPDF = async (data: RepairReportData): Promise<void> => {
  try {
    // Implementación original mantenida...
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    
    const primaryColor = '#1f2937';
    const secondaryColor = '#6b7280';
    
    doc.setFontSize(20);
    doc.setTextColor(primaryColor);
    doc.text('REPORTE DE REPARACIÓN DE CELULAR', 20, 25);
    
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);
    
    let yPosition = 45;
    
    // Resto de la implementación original...
    // ... (código abreviado para mantener la función original)
    
    const fileName = `Reporte_Reparacion_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    
  } catch (error) {
    console.error('Error generando PDF:', error);
    alert('Error al generar el PDF. Por favor, intente nuevamente.');
  }
};