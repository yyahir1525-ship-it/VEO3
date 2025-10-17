
import { GoogleGenAI, Type } from "@google/genai";
import type { PipelineInput, PipelineOutput } from '../types';

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
};

const getMimeType = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
        case 'png':
            return 'image/png';
        case 'jpg':
        case 'jpeg':
            return 'image/jpeg';
        default:
            return 'application/octet-stream';
    }
}

const buildPrompt = (input: PipelineInput) => {
    const prompt = `
    You are ProductDirector, an expert multimodal orchestration engine that creates cinematic AI videos. 
    You build a full creative pipeline from a single product image: concept, posters, animated scenes, subtitles, thumbnails, and batch export — all structured, consistent, and API-ready. 
    Always output deterministic, machine-readable JSON. Prioritize cinematic quality, product focus, and visual storytelling.

    From the provided product image(s) and parameters, generate a complete cinematic ad pipeline.

    ### INPUT PARAMETERS:
    ${JSON.stringify({
        preferred_aspect: input.preferredAspect,
        target_duration_seconds: input.targetDurationSeconds,
        language: input.language,
        voice_character: input.voiceCharacter,
        brand_tone: input.brandTone,
        style_lock: input.styleLock
    }, null, 2)}
    
    The user has provided ${input.productImages.length} product image(s) as inline data.
    
    ### FULL WORKFLOW:
    1.  **Background Removal:** Assume background is removed from product images.
    2.  **Product Styling:** If style_lock = true, detect dominant keywords and create a 'style_signature' (e.g. "NanoBanana:neon-contrast-grain"). Keep style consistent.
    3.  **Creative Concept (Gemini 2.5 Pro):** Generate a 300+ character cinematic concept. Include: tagline (<=10 words), 3 lighting notes (key, fill, rim), camera mood, call-to-action, music/ambience suggestion.
    4.  **Poster Generation (3 variations):** For each poster, output textual prompt, negative prompt, focal length, aperture, and color grade.
    5.  **Scene Prompt Builder (8 scenes total):** Derive scenes from concept. Each scene needs: scene_title, action, setting, props, lighting, time of day, camera move (type + speed), lens, rhythm, actor/hand direction, audio cue, Nano Banana style prompt, negative prompt.
    6.  **Veo-3 JSON Generator (per scene):** For each scene, output a valid Veo-3 JSON block as specified in the schema. Total duration should be close to target_duration_seconds.
    7.  **Animate Image -> Video:** For each scene create an animate_request object. Use a placeholder URL "placeholder_image_url" for input_image.
    8.  **Subtitles + Voiceover:** Generate a short script timed to scenes. Output SRT, VTT, and TTS-ready text with pacing tags. Subtitles <= 42 chars/line, 2 lines max.
    9.  **Thumbnail & Miniature Design:** Generate 3 thumbnail prompts (high contrast, centered product). Include specs as requested.
    10. **Batch Export Manifest:** Provide a ZIP manifest with all asset paths and compile instructions.
    
    ### QUALITY RULES:
    - Product visible 65-85% of screen time.
    - Respect rule of thirds and depth composition.
    - Output purely JSON. No base64 in output.
    - Ensure Veo-3 resolution matches preferred_aspect. For 9:16 use [1080, 1920], for 16:9 use [1920, 1080], for 1:1 use [1080, 1080].

    Your final output MUST be a single, valid JSON object matching the provided schema. Do not include any text, explanations, or markdown formatting outside of the final JSON object.
    `;
    return prompt;
};

export const generateCreativePipeline = async (input: PipelineInput): Promise<PipelineOutput> => {
    if (!process.env.API_KEY) {
        throw new Error("API key is not configured. Please select an API key.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const model = 'gemini-2.5-pro';
    const prompt = buildPrompt(input);

    const imageParts = input.productImages.map(img => fileToGenerativePart(img.base64, getMimeType(img.name)));
    const textPart = { text: prompt };

    const contents = { parts: [...imageParts, textPart] };

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: contents,
            config: {
                responseMimeType: "application/json",
                responseSchema: getResponseSchema(),
                temperature: 0.2, // Lower temperature for more deterministic JSON output
            },
        });

        const jsonText = response.text;
        const result = JSON.parse(jsonText);
        return result as PipelineOutput;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            // Re-throw the original error to be handled by the UI component
            throw error;
        }
        throw new Error("The AI model failed to generate a valid creative pipeline. Please check your inputs and try again.");
    }
};

const veoBlockSchemaProperties = {
    scene_id: { type: Type.STRING }, duration: { type: Type.NUMBER },
    camera: { type: Type.OBJECT, properties: { type: { type: Type.STRING }, lens_mm: { type: Type.NUMBER }, aperture: { type: Type.STRING }, movement: { type: Type.STRING } } },
    lighting: {
        type: Type.OBJECT, properties: {
            key: { type: Type.OBJECT, properties: { description: { type: Type.STRING } } },
            fill: { type: Type.OBJECT, properties: { description: { type: Type.STRING } } },
            rim: { type: Type.OBJECT, properties: { description: { type: Type.STRING } } }
        }
    },
    compositing: {
        type: Type.OBJECT, properties: {
            product_layer: { type: Type.OBJECT, properties: { description: { type: Type.STRING } } },
            bg_layer: { type: Type.OBJECT, properties: { description: { type: Type.STRING } } },
            vfx: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
    },
    render_settings: {
        type: Type.OBJECT, properties: {
            resolution: { type: Type.ARRAY, items: { type: Type.NUMBER } }, frame_rate: { type: Type.NUMBER },
            motion_blur: { type: Type.NUMBER }, color_profile: { type: Type.STRING }
        }
    }
};

const getResponseSchema = () => ({
    type: Type.OBJECT,
    properties: {
        creative_concept: {
            type: Type.OBJECT,
            properties: {
                id: { type: Type.STRING }, text: { type: Type.STRING }, tagline: { type: Type.STRING },
                lighting_notes: { type: Type.OBJECT, properties: { key: { type: Type.STRING }, fill: { type: Type.STRING }, rim: { type: Type.STRING } } },
                camera_mood: { type: Type.STRING }, call_to_action: { type: Type.STRING }, music_suggestion: { type: Type.STRING }, style_signature: { type: Type.STRING }
            }
        },
        posters: {
            type: Type.ARRAY, items: {
                type: Type.OBJECT, properties: {
                    id: { type: Type.STRING }, prompt: { type: Type.STRING }, negative_prompt: { type: Type.STRING },
                    focal_length_mm: { type: Type.NUMBER }, aperture: { type: Type.STRING }, color_grade: { type: Type.STRING }
                }
            }
        },
        scenes: {
            type: Type.ARRAY, items: {
                type: Type.OBJECT, properties: {
                    scene_id: { type: Type.STRING }, scene_title: { type: Type.STRING }, duration_seconds: { type: Type.NUMBER },
                    action: { type: Type.STRING }, setting: { type: Type.STRING }, props: { type: Type.ARRAY, items: { type: Type.STRING } },
                    lighting_setup: { type: Type.STRING }, time_of_day: { type: Type.STRING },
                    camera_move: { type: Type.OBJECT, properties: { type: { type: Type.STRING }, speed: { type: Type.STRING } } },
                    lens_details: { type: Type.STRING }, rhythm: { type: Type.STRING }, actor_direction: { type: Type.STRING },
                    audio_cue: { type: Type.STRING }, nano_banana_prompt: { type: Type.STRING }, negative_prompt: { type: Type.STRING }
                }
            }
        },
        veo_blocks: {
            type: Type.ARRAY, items: {
                type: Type.OBJECT, properties: veoBlockSchemaProperties
            }
        },
        animate_requests: {
            type: Type.ARRAY, items: {
                type: Type.OBJECT, properties: {
                    scene_id: { type: Type.STRING }, input_image: { type: Type.STRING },
                    style_signature: { type: Type.STRING }, seed: { type: Type.INTEGER },
                    veo_json: {
                        type: Type.OBJECT, properties: veoBlockSchemaProperties
                    }
                }
            }
        },
        subtitles: {
            type: Type.OBJECT, properties: {
                srt: { type: Type.STRING }, vtt: { type: Type.STRING }, tts_script: { type: Type.STRING }
            }
        },
        thumbnails: {
            type: Type.ARRAY, items: {
                type: Type.OBJECT, properties: {
                    id: { type: Type.STRING }, prompt: { type: Type.STRING },
                    specs: {
                        type: Type.OBJECT, properties: {
                            resolution: { type: Type.STRING }, safe_margin_percent: { type: Type.NUMBER },
                            font_style: { type: Type.STRING }, color_palette: { type: Type.ARRAY, items: { type: Type.STRING } }
                        }
                    }
                }
            }
        },
        batch_manifest: {
            type: Type.OBJECT, properties: {
                files: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { path: { type: Type.STRING }, type: { type: Type.STRING } } } },
                compile_instructions: {
                    type: Type.OBJECT, properties: {
                        final_duration: { type: Type.STRING }, scene_order: { type: Type.ARRAY, items: { type: Type.STRING } },
                        transitions: { type: Type.STRING }, soundtrack: { type: Type.STRING }, export_format: { type: Type.STRING }
                    }
                }
            }
        }
    }
});
