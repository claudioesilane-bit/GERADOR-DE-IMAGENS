import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { StoryboardFormData, SceneGenerationResult } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is not set.");
  }
  return new GoogleGenAI({ apiKey });
};

const fileToGenerativePart = async (file: File) => {
  const base64EncodedData = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: base64EncodedData,
      mimeType: file.type,
    },
  };
};

export const createStoryboardPrompts = async (formData: StoryboardFormData): Promise<SceneGenerationResult> => {
  const ai = getAiClient();
  let prompt = `Você é um diretor de arte de IA especialista em criar storyboards. Seu objetivo é pegar um brief e dividi-lo em 6 cenas narrativas coerentes (início, meio, fim). Para cada cena, crie um título curto (máx 60 caracteres), uma descrição de 1-2 linhas, e um prompt detalhado para um modelo de geração de imagem de IA (como Imagen).

O prompt de imagem deve incorporar todos os elementos a seguir para garantir consistência:
- Estilo Visual: "${formData.visualStyle}"
- Paleta de Cores: "${formData.palette || 'não especificada'}"
- Personagem Principal: Baseado na descrição a seguir, que deve ser mantida em todas as 6 cenas.

Brief Principal: "${formData.brief}"
`;

  const promptParts: ({ text: string } | { inlineData: { data: string; mimeType: string; } })[] = [];
  promptParts.push({ text: prompt });

  if (formData.characterRefs.length > 0) {
    promptParts.push({ text: "\n\nAnalise estas imagens de referência de personagem e descreva suas características principais (rosto, cabelo, roupas, etc.) para manter a consistência. Incorpore essa descrição em cada um dos 6 prompts de imagem gerados.\n\n" });
    for (const file of formData.characterRefs) {
      promptParts.push(await fileToGenerativePart(file));
    }
  }

  const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: promptParts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  scene_number: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  image_prompt: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
  });

  try {
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as SceneGenerationResult;
  } catch (e) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("A IA não retornou um formato de storyboard válido. Tente novamente.");
  }
};

export const generateSceneImage = async (
  prompt: string,
  aspectRatio: string,
  negativePrompt?: string,
  seed?: number
): Promise<string> => {
  const ai = getAiClient();
  const config: { 
      numberOfImages: number;
      outputMimeType: string;
      aspectRatio: string;
      negativePrompt?: string;
      seed?: number;
    } = {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio,
    };

    if (negativePrompt) {
        config.negativePrompt = negativePrompt;
    }
    if (seed) {
        config.seed = seed;
    }

  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: prompt,
    config: config
  });

  if (response.generatedImages && response.generatedImages.length > 0) {
    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/png;base64,${base64ImageBytes}`;
  } else {
    throw new Error("A geração de imagem falhou ou retornou uma resposta vazia.");
  }
};