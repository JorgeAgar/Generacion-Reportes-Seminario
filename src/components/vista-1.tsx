import { useState } from 'react';
import { Vista1Data } from '../types/repair-report';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { generateVista1PDF } from '../utils/pdf-generator';
import { toast } from 'sonner@2.0.3';
import { Download, FileText } from 'lucide-react';

interface Vista1Props {
  onNext: (pdfFile: File) => void;
}

export function Vista1({ onNext }: Vista1Props) {
  const [data, setData] = useState<Vista1Data>({
    modelo: '',
    marca: '',
    imei: '',
    antecedentes: '',
    partesOriginales: '',
    fotoInicial: null,
    fechaLlegada: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);

  const handleInputChange = (field: keyof Vista1Data, value: string) => {
    setData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (file: File | null) => {
    setData(prev => ({
      ...prev,
      fotoInicial: file
    }));
  };

  const isFormValid = () => {
    return data.modelo.trim() !== '' &&
           data.marca.trim() !== '' &&
           data.imei.trim() !== '' &&
           data.antecedentes.trim() !== '' && 
           data.partesOriginales.trim() !== '' && 
           data.fechaLlegada !== '' && 
           data.fotoInicial !== null;
  };

  const handleGeneratePDF = async () => {
    if (!isFormValid()) return;
    
    try {
      setIsGenerating(true);
      toast.loading('Generando PDF de la Etapa 1...', { id: 'pdf-generation' });
      
      const pdfFile = await generateVista1PDF(data);
      
      toast.success('¡PDF de Etapa 1 generado exitosamente!', { id: 'pdf-generation' });
      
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
            <CardTitle className="text-black">Vista 1 - Información Inicial del Celular</CardTitle>
            <p className="text-gray-600">Ingrese la información inicial del dispositivo que llegó a reparación.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Información del dispositivo */}
            <div className="space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-black">Información del Dispositivo</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="marca" className="text-black">Marca</Label>
                  <Input
                    id="marca"
                    placeholder="Ej: Samsung, Apple, Xiaomi..."
                    value={data.marca}
                    onChange={(e) => handleInputChange('marca', e.target.value)}
                    className="bg-white border-gray-300 text-black"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="modelo" className="text-black">Modelo</Label>
                  <Input
                    id="modelo"
                    placeholder="Ej: Galaxy S21, iPhone 13..."
                    value={data.modelo}
                    onChange={(e) => handleInputChange('modelo', e.target.value)}
                    className="bg-white border-gray-300 text-black"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="imei" className="text-black">IMEI</Label>
                  <Input
                    id="imei"
                    placeholder="Número IMEI del dispositivo..."
                    value={data.imei}
                    onChange={(e) => handleInputChange('imei', e.target.value)}
                    className="bg-white border-gray-300 text-black"
                  />
                </div>
              </div>
            </div>

            {/* Campo 1: Antecedentes */}
            <div className="space-y-2">
              <Label htmlFor="antecedentes" className="text-black">1. Antecedentes del celular</Label>
              <Textarea
                id="antecedentes"
                placeholder="Describa el estado inicial y los problemas reportados por el cliente..."
                value={data.antecedentes}
                onChange={(e) => handleInputChange('antecedentes', e.target.value)}
                className="bg-white border-gray-300 text-black min-h-[100px]"
              />
            </div>

            {/* Campo 2: Partes originales */}
            <div className="space-y-2">
              <Label htmlFor="partesOriginales" className="text-black">2. Lista de partes originales identificadas</Label>
              <Textarea
                id="partesOriginales"
                placeholder="Liste las partes originales del dispositivo que serán reemplazadas..."
                value={data.partesOriginales}
                onChange={(e) => handleInputChange('partesOriginales', e.target.value)}
                className="bg-white border-gray-300 text-black min-h-[80px]"
              />
            </div>

            {/* Campo 3: Foto inicial */}
            <div className="space-y-2">
              <Label htmlFor="fotoInicial" className="text-black">3. Foto del celular al llegar a la tienda</Label>
              <div className="space-y-2">
                <Input
                  id="fotoInicial"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  className="bg-white border-gray-300 text-black"
                />
                {data.fotoInicial && (
                  <p className="text-sm text-green-600">
                    Archivo seleccionado: {data.fotoInicial.name}
                  </p>
                )}
              </div>
            </div>

            {/* Campo 4: Fecha de llegada */}
            <div className="space-y-2">
              <Label htmlFor="fechaLlegada" className="text-black">4. Fecha de llegada del celular a la tienda</Label>
              <Input
                id="fechaLlegada"
                type="date"
                value={data.fechaLlegada}
                onChange={(e) => handleInputChange('fechaLlegada', e.target.value)}
                className="bg-white border-gray-300 text-black"
              />
            </div>

            {/* Información del PDF */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h4 className="text-black">Información del PDF de Etapa 1</h4>
              </div>
              <p className="text-sm text-gray-700">
                Una vez completados todos los campos, se generará un PDF con la información inicial
                que será utilizado en la siguiente etapa del proceso.
              </p>
            </div>

            <div className="flex justify-end pt-6">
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
                    Generar PDF y Continuar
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