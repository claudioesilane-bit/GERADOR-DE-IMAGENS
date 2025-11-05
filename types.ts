
export interface StoryboardFormData {
  brief: string;
  characterRefs: File[];
  visualStyle: string;
  aspectRatio: '1:1' | '9:16' | '16:9' | '3:4' | '4:5';
  seed: string;
  palette: string;
  negativePrompt: string;
}

export interface Scene {
  id: number;
  title: string;
  description: string;
  imagePrompt: string;
  imageUrl: string | null;
}

export interface SceneGenerationResult {
    scenes: {
        scene_number: number;
        title: string;
        description: string;
        image_prompt: string;
    }[];
}
