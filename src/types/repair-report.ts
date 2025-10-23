export interface RepairReportData {
  // Vista 1 - Campos 1-4
  antecedentes: string;
  partesOriginales: string;
  fotoInicial: File | null;
  fechaLlegada: string;
  
  // Vista 2 - Campos 5-9
  descripcionArreglo: string;
  repuestosNuevos: string;
  fotoFinal: File | null;
  fechaTerminacion: string;
  notasFinales: string;
  
  // Vista 3 - Campo 10
  fechaRecogida: string;
}

// Datos específicos para cada vista
export interface Vista1Data {
  modelo: string;
  marca: string;
  imei: string;
  antecedentes: string;
  partesOriginales: string;
  fotoInicial: File | null;
  fechaLlegada: string;
}

export interface Vista2Data {
  descripcionArreglo: string;
  repuestosNuevos: string;
  fotoFinal: File | null;
  fechaTerminacion: string;
  notasFinales: string;
  pdfVista1?: File | null; // PDF de la vista anterior
}

export interface Vista3Data {
  fechaRecogida: string;
  pdfVista2?: File | null; // PDF de la vista anterior
}