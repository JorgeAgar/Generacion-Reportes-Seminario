import { useState } from 'react';
import { Vista1 } from './components/vista-1';
import { Vista2 } from './components/vista-2';
import { Vista3 } from './components/vista-3';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [currentView, setCurrentView] = useState<1 | 2 | 3>(1);
  const [pdfVista1, setPdfVista1] = useState<File | null>(null);
  const [pdfVista2, setPdfVista2] = useState<File | null>(null);

  const handleVista1Complete = (pdfFile: File) => {
    setPdfVista1(pdfFile);
    setCurrentView(2);
  };

  const handleVista2Complete = (pdfFile: File) => {
    setPdfVista2(pdfFile);
    setCurrentView(3);
  };

  const handlePrevious = () => {
    if (currentView > 1) {
      setCurrentView((prev) => (prev - 1) as 1 | 2 | 3);
    }
  };

  const handleComplete = () => {
    // Reiniciar todo el proceso
    setCurrentView(1);
    setPdfVista1(null);
    setPdfVista2(null);
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 1:
        return (
          <Vista1
            onNext={handleVista1Complete}
          />
        );
      case 2:
        return (
          <Vista2
            pdfVista1={pdfVista1}
            onNext={handleVista2Complete}
            onPrevious={handlePrevious}
          />
        );
      case 3:
        return (
          <Vista3
            pdfVista2={pdfVista2}
            onPrevious={handlePrevious}
            onComplete={handleComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Indicador de progreso */}
      <div className="bg-white border-b border-gray-200 px-8 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-black">Sistema de Reportes de Reparación</h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {[
                  { num: 1, label: 'Información Inicial' },
                  { num: 2, label: 'Proceso de Reparación' },
                  { num: 3, label: 'Entrega Final' }
                ].map((step) => (
                  <div key={step.num} className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                        step.num === currentView
                          ? 'bg-blue-600 text-white'
                          : step.num < currentView || (step.num === 2 && pdfVista1) || (step.num === 3 && pdfVista2)
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {step.num}
                    </div>
                    <span className="ml-2 text-sm text-gray-600 hidden md:inline">
                      {step.label}
                    </span>
                    {step.num < 3 && <div className="w-8 h-0.5 bg-gray-300 mx-2" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vista actual */}
      {renderCurrentView()}
      
      {/* Toaster para notificaciones */}
      <Toaster />
    </div>
  );
}