
export type AspectRatio = "9:16" | "1:1" | "16:9" | "3:4" | "4:3";
export type Step = 'Upload' | 'Concept' | 'Posters' | 'Scenes' | 'Animate' | 'Export';

export interface PipelineInput {
  productImages: { name: string; base64: string }[];
  preferredAspect: AspectRatio;
  targetDurationSeconds: number;
  language: string;
  voiceCharacter: string;
  brandTone: string;
  styleLock: boolean;
}

// Interfaces for the generated output
export interface CreativeConcept {
  id: string;
  text: string;
  tagline: string;
  lighting_notes: {
    key: string;
    fill: string;
    rim: string;
  };
  camera_mood: string;
  call_to_action: string;
  music_suggestion: string;
  style_signature: string;
}

export interface Poster {
  id: string;
  prompt: string;
  negative_prompt: string;
  focal_length_mm: number;
  aperture: string;
  color_grade: string;
}

export interface Scene {
  scene_id: string;
  scene_title: string;
  duration_seconds: number;
  action: string;
  setting: string;
  props: string[];
  lighting_setup: string;
  time_of_day: string;
  camera_move: {
    type: string;
    speed: string;
  };
  lens_details: string;
  rhythm: string;
  actor_direction: string;
  audio_cue: string;
  nano_banana_prompt: string;
  negative_prompt: string;
}

export interface VeoBlock {
  scene_id: string;
  duration: number;
  camera: {
    type: string;
    lens_mm: number;
    aperture: string;
    movement: string;
  };
  lighting: {
    key: { description: string };
    fill: { description: string };
    rim: { description: string };
  };
  compositing: {
    product_layer: { description: string };
    bg_layer: { description: string };
    vfx: string[];
  };
  render_settings: {
    resolution: [number, number];
    frame_rate: number;
    motion_blur: number;
    color_profile: string;
  };
}

export interface AnimateRequest {
  scene_id: string;
  input_image: string;
  style_signature: string;
  seed: number;
  veo_json: VeoBlock;
}

export interface Subtitles {
  srt: string;
  vtt: string;
  tts_script: string;
}

export interface Thumbnail {
  id: string;
  prompt: string;
  specs: {
    resolution: string;
    safe_margin_percent: number;
    font_style: string;
    color_palette: string[];
  };
}

export interface BatchFile {
  path: string;
  type: 'json' | 'image_prompt' | 'subtitles' | 'text';
}
export interface BatchManifest {
  files: BatchFile[];
  compile_instructions: {
    final_duration: string;
    scene_order: string[];
    transitions: string;
    soundtrack: string;
    export_format: string;
  };
}

export interface PipelineOutput {
  creative_concept: CreativeConcept;
  posters: Poster[];
  scenes: Scene[];
  veo_blocks: VeoBlock[];
  animate_requests: AnimateRequest[];
  subtitles: Subtitles;
  thumbnails: Thumbnail[];
  batch_manifest: BatchManifest;
}
