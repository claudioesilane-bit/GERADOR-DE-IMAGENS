
import React, { useState, useCallback } from 'react';
import { StoryboardFormData, Scene } from './types';
import StoryboardForm from './components/StoryboardForm';
import SceneCard from './components/SceneCard';
import { createStoryboardPrompts, generateSceneImage } from './services/geminiService';
import { ZipIcon } from './components/icons';

// Make JSZip available in the window scope
declare global {
    interface Window {
        JSZip: any;
    }
}

const App: React.FC = () => {
  const [formData, setFormData] = useState<StoryboardFormData>({
    brief: '',
    characterRefs: [],
    visualStyle: 'cinematográfico realista',
    aspectRatio: '16:9',
    seed: '',
    palette: '',
    negativePrompt: '',
  });

  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateStoryboard = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setScenes([]);

    try {
      const promptData = await createStoryboardPrompts(formData);
      
      const initialScenes = promptData.scenes.map(s => ({
          id: s.scene_number,
          title: s.title,
          description: s.description,
          imagePrompt: s.image_prompt,
          imageUrl: null,
      }));
      setScenes(initialScenes);

      const imagePromises = initialScenes.map(scene => 
        generateSceneImage(
            scene.imagePrompt,
            formData.aspectRatio,
            formData.negativePrompt,
            formData.seed ? parseInt(formData.seed, 10) : undefined
        ).then(imageUrl => {
            setScenes(prevScenes => 
                prevScenes.map(s => s.id === scene.id ? { ...s, imageUrl } : s)
            );
        })
      );
      
      await Promise.all(imagePromises);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  const handleDownloadZip = async () => {
    const JSZip = window.JSZip;
    if (!JSZip) {
      setError("A biblioteca de compressão (JSZip) não foi encontrada.");
      return;
    }
    const zip = new JSZip();
    
    const imageScenes = scenes.filter(s => s.imageUrl);
    if(imageScenes.length === 0) return;

    let storyboardText = "";

    for (const scene of imageScenes) {
        storyboardText += `CENA ${scene.id}: ${scene.title}\n`;
        storyboardText += `${scene.description}\n\n`;

        const response = await fetch(scene.imageUrl!);
        const blob = await response.blob();
        zip.file(`cena_${scene.id}.png`, blob);
    }

    zip.file("storyboard.txt", storyboardText);

    zip.generateAsync({ type: "blob" }).then((content: Blob) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = "storyboard.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-500 to-pink-500">
            Construtor de Storyboard com IA
          </h1>
          <p className="mt-4 text-lg text-gray-400">
            Gere 6 cenas coerentes a partir de um único brief, mantendo consistência visual e de personagem.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="sticky top-8">
                <StoryboardForm 
                    formData={formData} 
                    setFormData={setFormData}
                    onSubmit={handleGenerateStoryboard}
                    isLoading={isLoading}
                />
            </div>
          </div>

          <div className="lg:col-span-2">
            {error && (
              <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
                <strong className="font-bold">Erro! </strong>
                <span className="block sm:inline">{error}</span>
              </div>
            )}

            {scenes.length > 0 && (
              <div className="mb-6 flex justify-end">
                <button
                  onClick={handleDownloadZip}
                  disabled={isLoading || scenes.some(s => !s.imageUrl)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                >
                  <ZipIcon className="mr-2 h-5 w-5" />
                  Baixar Storyboard .zip
                </button>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {scenes.map((scene) => (
                <SceneCard key={scene.id} scene={scene} />
              ))}
            </div>

            {scenes.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed border-gray-700 rounded-lg text-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="mt-4 text-xl font-medium text-gray-400">Seu storyboard aparecerá aqui</h3>
                <p className="mt-1 text-sm text-gray-500">Preencha o formulário à esquerda e clique em "Gerar Storyboard".</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
