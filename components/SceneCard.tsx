
import React from 'react';
import { Scene } from '../types';
import { DownloadIcon } from './icons';
import { downloadImage } from '../utils/fileUtils';


interface SceneCardProps {
  scene: Scene;
}

const SceneCard: React.FC<SceneCardProps> = ({ scene }) => {
  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden shadow-xl transform hover:scale-105 transition-transform duration-300">
      <div className="aspect-w-16 aspect-h-9 bg-gray-700 flex items-center justify-center">
        {scene.imageUrl ? (
          <img src={scene.imageUrl} alt={scene.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="animate-spin h-8 w-8 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="text-lg font-bold text-white">CENA {scene.id}: {scene.title}</h3>
                <p className="mt-1 text-sm text-gray-400">{scene.description}</p>
            </div>
             {scene.imageUrl && (
                <button 
                onClick={() => downloadImage(scene.imageUrl!, `cena_${scene.id}.png`)}
                className="ml-4 flex-shrink-0 p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500"
                aria-label={`Download Cena ${scene.id}`}
                >
                    <DownloadIcon className="h-5 w-5" />
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default SceneCard;
