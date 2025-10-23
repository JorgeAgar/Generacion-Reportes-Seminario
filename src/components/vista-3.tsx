import { useState, useEffect } from 'react';
import { Vista3Data } from '../types/repair-report';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { generateVista3PDF } from '../utils/pdf-generator';
import { toast } from 'sonner@2.0.3';
import { Download, FileText, CheckCircle } from 'lucide-react';

interface Vista3Props {
  pdfVista2?: File | null;
  onPrevious: () => void;
  onComplete: () => void;
}

export function Vista3({ pdfVista2, onPrevious, onComplete }: Vista3Props) {
  const [data, setData] = useState<Vista3Data>({
    fechaRecogida: '',
    pdfVista2: pdfVista2 || null
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [finalPDF, setFinalPDF] = useState<File | null>(null);

  useEffect(() => {
    if (pdfVista2) {
      setData(prev => ({ ...prev, pdfVista2 }));
    }
  }, [pdfVista2]);

  const handleInputChange = (value: string) => {
    setData(prev => ({
      ...prev,
      fechaRecogida: value
    }));
  };

  const handlePDFUpload = (file: File | null) => {
    setData(prev => ({
      ...prev,
      pdfVista2: file
    }));
  };

  const isFormValid = () => {
    return data.fechaRecogida !== '' && data.pdfVista2 !== null;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'No especificada';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleGenerateFinalPDF = async () => {
    if (!isFormValid()) return;
    
    try {
      setIsGenerating(true);
      toast.loading('Generando reporte final...', { id: 'pdf-generation' });
      
      const pdfFile = await generateVista3PDF(data);
      setFinalPDF(pdfFile);
      
      // Descargar automáticamente el PDF final
      const url = URL.createObjectURL(pdfFile);
      const link = document.createElement('a');
      link.href = url;
      link.download = pdfFile.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('¡Reporte final generado y descargado exitosamente!', { id: 'pdf-generation' });
      
    } catch (error) {
      console.error('Error generando PDF final:', error);
      toast.error('Error al generar el reporte final. Intente nuevamente.', { id: 'pdf-generation' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleComplete = () => {
    // Confirmar que se quiere reiniciar el proceso
    const shouldReset = confirm('¿Desea crear un nuevo reporte? Esto limpiará todo el proceso.');
    if (shouldReset) {
      onComplete();
    }
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-white border border-gray-200">
          <CardHeader>
            <CardTitle className="text-black">Vista 3 - Finalización y Generación de Reporte</CardTitle>
            <p className="text-gray-600">Complete la información final y genere el reporte PDF.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Carga del PDF de la Vista 2 */}
            <div className="space-y-2">
              <Label htmlFor="pdfVista2" className="text-black">PDF de la Etapa 2 (Requerido)</Label>
              <div className="space-y-2">
                <Input
                  id="pdfVista2"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => handlePDFUpload(e.target.files?.[0] || null)}
                  className="bg-white border-gray-300 text-black"
                  disabled={!!pdfVista2}
                />
                {data.pdfVista2 && (
                  <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <p className="text-sm text-green-700">
                      PDF cargado: {data.pdfVista2.name}
                    </p>
                  </div>
                )}
                {!data.pdfVista2 && (
                  <p className="text-sm text-orange-600">
                    Debe cargar el PDF generado en la Etapa 2 para continuar.
                  </p>
                )}
              </div>
            </div>

            {/* Campo 10: Fecha de recogida */}
            <div className="space-y-2">
              <Label htmlFor="fechaRecogida" className="text-black">10. Fecha en que se recogió el celular</Label>
              <Input
                id="fechaRecogida"
                type="date"
                value={data.fechaRecogida}
                onChange={(e) => handleInputChange(e.target.value)}
                className="bg-white border-gray-300 text-black"
              />
            </div>

            {/* Estado del proceso */}
            <div className="bg-gray-50 p-6 rounded-lg border">
              <h3 className="text-black mb-4">Estado del Proceso de Reparación</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-black"><strong>PDF Etapa 1:</strong> {data.pdfVista2 ? '✓ Incluido automáticamente' : '✗ No disponible'}</p>
                  <p className="text-black"><strong>PDF Etapa 2:</strong> {data.pdfVista2 ? '✓ Cargado (incluye Etapa 1)' : '✗ Pendiente'}</p>
                  <p className="text-black"><strong>Fecha de recogida:</strong> {formatDate(data.fechaRecogida)}</p>
                </div>
                <div>
                  <p className="text-black"><strong>Estado:</strong> {
                    isFormValid() ? 'Listo para generar reporte completo' : 'Información incompleta'
                  }</p>
                  <p className="text-black"><strong>Reporte completo:</strong> {finalPDF ? '✓ Generado (todas las etapas)' : '⏳ Pendiente'}</p>
                </div>
              </div>
            </div>

            {/* Información del reporte final */}
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-green-600" />
                <h4 className="text-black">Reporte Final Completo</h4>
              </div>
              <p className="text-sm text-gray-700">
                El reporte final será un documento completo que incluirá automáticamente todas 
                las páginas de las etapas anteriores (Etapa 1 + Etapa 2) seguido de la información 
                de entrega, creando un documento único con todo el proceso de reparación.
              </p>
            </div>

            <div className="flex justify-between pt-6">
              <Button
                onClick={onPrevious}
                variant="outline"
                className="border-gray-300 text-black hover:bg-gray-50 px-8 py-2"
              >
                ← Volver a Etapa 2
              </Button>
              
              <div className="flex gap-2">
                <Button
                  onClick={handleGenerateFinalPDF}
                  disabled={!isFormValid() || isGenerating}
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-2 flex items-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Generando...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Generar Reporte Completo
                    </>
                  )}
                </Button>
                
                {finalPDF && (
                  <Button
                    onClick={handleComplete}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
                  >
                    Nuevo Reporte
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}