
import React from 'react';
import { StoryboardFormData } from '../types';
import { MagicWandIcon, SpinnerIcon } from './icons';

interface StoryboardFormProps {
  formData: StoryboardFormData;
  setFormData: React.Dispatch<React.SetStateAction<StoryboardFormData>>;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

const StoryboardForm: React.FC<StoryboardFormProps> = ({ formData, setFormData, onSubmit, isLoading }) => {

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).slice(0, 3);
      setFormData(prev => ({ ...prev, characterRefs: files }));
    }
  };
  
  const aspectRatios: StoryboardFormData['aspectRatio'][] = ['16:9', '1:1', '9:16', '3:4', '4:5'];

  return (
    <form onSubmit={onSubmit} className="space-y-6 p-6 bg-gray-800 rounded-lg shadow-lg">
      <div>
        <label htmlFor="brief" className="block text-sm font-medium text-gray-300">Brief Principal (Obrigatório)</label>
        <textarea
          id="brief"
          name="brief"
          rows={4}
          value={formData.brief}
          onChange={handleInputChange}
          className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 sm:text-sm"
          placeholder="Ex: Um astronauta encontra uma planta brilhante em um planeta deserto e a leva de volta para sua nave."
          required
        />
      </div>

      <div>
        <label htmlFor="characterRefs" className="block text-sm font-medium text-gray-300">Referência de Personagem (Opcional, até 3 imagens)</label>
        <input
          type="file"
          id="characterRefs"
          name="characterRefs"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="mt-1 block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="visualStyle" className="block text-sm font-medium text-gray-300">Estilo Visual</label>
          <input
            type="text"
            id="visualStyle"
            name="visualStyle"
            value={formData.visualStyle}
            onChange={handleInputChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 sm:text-sm"
            placeholder="Ex: cinematográfico realista, anime"
          />
        </div>
        <div>
          <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-300">Proporção</label>
          <select
            id="aspectRatio"
            name="aspectRatio"
            value={formData.aspectRatio}
            onChange={handleInputChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 sm:text-sm"
          >
            {aspectRatios.map(ratio => <option key={ratio} value={ratio}>{ratio}</option>)}
          </select>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="seed" className="block text-sm font-medium text-gray-300">Seed/Consistência (Opcional)</label>
          <input
            type="number"
            id="seed"
            name="seed"
            value={formData.seed}
            onChange={handleInputChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 sm:text-sm"
            placeholder="Ex: 12345"
          />
        </div>
        <div>
          <label htmlFor="palette" className="block text-sm font-medium text-gray-300">Paleta de Cores (Opcional)</label>
          <input
            type="text"
            id="palette"
            name="palette"
            value={formData.palette}
            onChange={handleInputChange}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 sm:text-sm"
            placeholder="Ex: roxos e azuis neon"
          />
        </div>
      </div>

      <div>
        <label htmlFor="negativePrompt" className="block text-sm font-medium text-gray-300">Negative Prompt (Opcional)</label>
        <input
          type="text"
          id="negativePrompt"
          name="negativePrompt"
          value={formData.negativePrompt}
          onChange={handleInputChange}
          className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 sm:text-sm"
          placeholder="Ex: texto, marca d'água, baixa qualidade"
        />
      </div>

      <div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <SpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
              Gerando Storyboard...
            </>
          ) : (
            <>
              <MagicWandIcon className="-ml-1 mr-2 h-5 w-5" />
              Gerar Storyboard
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default StoryboardForm;
