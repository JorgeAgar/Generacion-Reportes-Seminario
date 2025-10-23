import { useState, useEffect } from 'react';
import { Vista2Data } from '../types/repair-report';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { generateVista2PDF } from '../utils/pdf-generator';
import { toast } from 'sonner@2.0.3';
import { Download, FileText, Upload, CheckCircle } from 'lucide-react';

interface Vista2Props {
  pdfVista1?: File | null;
  onNext: (pdfFile: File) => void;
  onPrevious: () => void;
}

export function Vista2({ pdfVista1, onNext, onPrevious }: Vista2Props) {
  const [data, setData] = useState<Vista2Data>({
    descripcionArreglo: '',
    repuestosNuevos: '',
    fotoFinal: null,
    fechaTerminacion: '',
    notasFinales: '',
    pdfVista1: pdfVista1 || null
  });

  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (pdfVista1) {
      setData(prev => ({ ...prev, pdfVista1 }));
    }
  }, [pdfVista1]);

  const handleInputChange = (field: keyof Vista2Data, value: string) => {
    setData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (file: File | null) => {
    setData(prev => ({
      ...prev,
      fotoFinal: file
    }));
  };

  const handlePDFUpload = (file: File | null) => {
    setData(prev => ({
      ...prev,
      pdfVista1: file
    }));
  };

  const isFormValid = () => {
    return data.descripcionArreglo.trim() !== '' && 
           data.repuestosNuevos.trim() !== '' && 
           data.fechaTerminacion !== '' && 
           data.notasFinales.trim() !== '' && 
           data.fotoFinal !== null &&
           data.pdfVista1 !== null;
  };

  const handleGeneratePDF = async () => {
    if (!isFormValid()) return;
    
    try {
      setIsGenerating(true);
      toast.loading('Generando PDF de la Etapa 2...', { id: 'pdf-generation' });
      
      const pdfFile = await generateVista2PDF(data);
      
      toast.success('¡PDF de Etapa 2 generado exitosamente!', { id: 'pdf-generation' });
      
      // Pasar al siguiente paso con el archivo PDF
      onNext(pdfFile);
      
    } catch (error) {
      console.error('Error generando PDF:', error);
      toast.error('Error al generar el PDF. Intente nuevamente.', { id: 'pdf-generation' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="text-black">Vista 2 - Proceso de Reparación</CardTitle>
            <p className="text-gray-600">Ingrese los detalles del proceso de reparación realizado.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Carga del PDF de la Vista 1 */}
            <div className="space-y-2">
              <Label htmlFor="pdfVista1" className="text-black">PDF de la Etapa 1 (Requerido)</Label>
              <div className="space-y-2">
                <Input
                  id="pdfVista1"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => handlePDFUpload(e.target.files?.[0] || null)}
                  className="bg-white border-gray-300 text-black"
                  disabled={!!pdfVista1}
                />
                {data.pdfVista1 && (
                  <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <p className="text-sm text-green-700">
                      PDF cargado: {data.pdfVista1.name}
                    </p>
                  </div>
                )}
                {!data.pdfVista1 && (
                  <p className="text-sm text-orange-600">
                    Debe cargar el PDF generado en la Etapa 1 para continuar.
                  </p>
                )}
              </div>
            </div>

            {/* Campo 5: Descripción del arreglo */}
            <div className="space-y-2">
              <Label htmlFor="descripcionArreglo" className="text-black">5. Descripción del arreglo realizado</Label>
              <Textarea
                id="descripcionArreglo"
                placeholder="Describa detalladamente el proceso de reparación realizado..."
                value={data.descripcionArreglo}
                onChange={(e) => handleInputChange('descripcionArreglo', e.target.value)}
                className="bg-white border-gray-300 text-black min-h-[100px]"
              />
            </div>

            {/* Campo 6: Repuestos nuevos */}
            <div className="space-y-2">
              <Label htmlFor="repuestosNuevos" className="text-black">6. Lista de repuestos instalados</Label>
              <Textarea
                id="repuestosNuevos"
                placeholder="Liste todos los repuestos nuevos que se instalaron en el dispositivo..."
                value={data.repuestosNuevos}
                onChange={(e) => handleInputChange('repuestosNuevos', e.target.value)}
                className="bg-white border-gray-300 text-black min-h-[80px]"
              />
            </div>

            {/* Campo 7: Foto final */}
            <div className="space-y-2">
              <Label htmlFor="fotoFinal" className="text-black">7. Foto del celular después de la reparación</Label>
              <div className="space-y-2">
                <Input
                  id="fotoFinal"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  className="bg-white border-gray-300 text-black"
                />
                {data.fotoFinal && (
                  <p className="text-sm text-green-600">
                    Archivo seleccionado: {data.fotoFinal.name}
                  </p>
                )}
              </div>
            </div>

            {/* Campo 8: Fecha de terminación */}
            <div className="space-y-2">
              <Label htmlFor="fechaTerminacion" className="text-black">8. Fecha en que se terminó la reparación</Label>
              <Input
                id="fechaTerminacion"
                type="date"
                value={data.fechaTerminacion}
                onChange={(e) => handleInputChange('fechaTerminacion', e.target.value)}
                className="bg-white border-gray-300 text-black"
              />
            </div>

            {/* Campo 9: Notas finales */}
            <div className="space-y-2">
              <Label htmlFor="notasFinales" className="text-black">9. Notas finales de la reparación</Label>
              <Textarea
                id="notasFinales"
                placeholder="Observaciones adicionales, recomendaciones, garantías, etc..."
                value={data.notasFinales}
                onChange={(e) => handleInputChange('notasFinales', e.target.value)}
                className="bg-white border-gray-300 text-black min-h-[80px]"
              />
            </div>

            {/* Información del PDF */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h4 className="text-black">Información del PDF de Etapa 2</h4>
              </div>
              <p className="text-sm text-gray-700">
                Se generará un PDF combinado que incluirá automáticamente todas las páginas 
                del PDF de Etapa 1 seguido de la información del proceso de reparación.
              </p>
            </div>

            <div className="flex justify-between pt-6">
              <Button
                onClick={onPrevious}
                variant="outline"
                className="border-gray-300 text-black hover:bg-gray-50 px-8 py-2"
              >
                ← Volver a Etapa 1
              </Button>
              <Button
                onClick={handleGeneratePDF}
                disabled={!isFormValid() || isGenerating}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Generar PDF Combinado y Continuar
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}