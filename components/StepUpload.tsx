
import React, { useState, useCallback } from 'react';
import type { PipelineInput, AspectRatio } from '../types';

interface StepUploadProps {
  onGenerate: (data: PipelineInput) => void;
  initialInput: PipelineInput | null;
  error: string | null;
}

const InputField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
    {children}
  </div>
);

const base64Encode = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
});

export const StepUpload: React.FC<StepUploadProps> = ({ onGenerate, initialInput, error }) => {
  const [images, setImages] = useState<{ file: File; preview: string; name: string }[]>([]);
  const [aspect, setAspect] = useState<AspectRatio>(initialInput?.preferredAspect || '9:16');
  const [duration, setDuration] = useState<number>(initialInput?.targetDurationSeconds || 45);
  const [language, setLanguage] = useState<string>(initialInput?.language || 'en-US');
  const [voice, setVoice] = useState<string>(initialInput?.voiceCharacter || 'energetic male, 25-30');
  const [tone, setTone] = useState<string>(initialInput?.brandTone || 'street-luxury');
  const [styleLock, setStyleLock] = useState<boolean>(initialInput?.styleLock ?? true);

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).map(file => ({
        file,
        preview: URL.createObjectURL(file),
        name: file.name
      }));
      setImages(prev => [...prev, ...filesArray]);
    }
  }, []);

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      alert("Please upload at least one product image.");
      return;
    }

    const imagePayload = await Promise.all(
        images.map(async (img) => ({
            name: img.name,
            base64: await base64Encode(img.file)
        }))
    );
    
    onGenerate({
      productImages: imagePayload,
      preferredAspect: aspect,
      targetDurationSeconds: duration,
      language,
      voiceCharacter: voice,
      brandTone: tone,
      styleLock,
    });
  };
  
  const commonInputClass = "w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition";

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 h-full flex flex-col">
      <h2 className="text-xl font-semibold text-cyan-400 mb-1">Upload & Configure</h2>
      <p className="text-gray-400 mb-6">Start by providing your product image and creative direction.</p>

      {error && <div className="bg-red-900/50 border border-red-500 text-red-300 p-3 rounded-md mb-4 text-sm">{error}</div>}

      <div className="flex-grow overflow-y-auto pr-2 space-y-6">
          <InputField label="Product Image(s)">
            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-500 px-6 py-10 hover:border-cyan-400 transition">
                <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" clipRule="evenodd" />
                    </svg>
                    <div className="mt-4 flex text-sm leading-6 text-gray-400">
                        <label htmlFor="file-upload" className="relative cursor-pointer rounded-md font-semibold text-cyan-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-cyan-500 focus-within:ring-offset-2 focus-within:ring-offset-gray-900 hover:text-cyan-300">
                            <span>Upload files</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple onChange={handleImageChange} accept="image/png, image/jpeg" />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs leading-5 text-gray-500">PNG, JPG up to 10MB</p>
                </div>
            </div>
          </InputField>
           {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {images.map((image, index) => (
                        <div key={index} className="relative group">
                            <img src={image.preview} alt={`preview ${index}`} className="w-full h-24 object-cover rounded-md" />
                            <button onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}
            
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Preferred Aspect Ratio">
                  <select value={aspect} onChange={(e) => setAspect(e.target.value as AspectRatio)} className={commonInputClass}>
                      <option>9:16</option><option>1:1</option><option>16:9</option><option>3:4</option><option>4:3</option>
                  </select>
              </InputField>
              <InputField label="Target Duration (seconds)">
                  <input type="number" min="30" max="600" value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className={commonInputClass} />
              </InputField>
              <InputField label="Language">
                  <input type="text" value={language} onChange={(e) => setLanguage(e.target.value)} className={commonInputClass} />
              </InputField>
              <InputField label="Voice Character">
                  <input type="text" value={voice} onChange={(e) => setVoice(e.target.value)} className={commonInputClass} placeholder="e.g., warm male announcer, 28-35" />
              </InputField>
              <InputField label="Brand Tone">
                  <input type="text" value={tone} onChange={(e) => setTone(e.target.value)} className={commonInputClass} placeholder="e.g., luxury, playful, streetwear" />
              </InputField>
              <InputField label="Visual Style Lock">
                  <div className="flex items-center">
                      <input type="checkbox" checked={styleLock} onChange={(e) => setStyleLock(e.target.checked)} className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-cyan-500 focus:ring-cyan-600" />
                      <span className="ml-2 text-sm text-gray-300">Ensure visual consistency across all assets</span>
                  </div>
              </InputField>
          </div>
      </div>
      <div className="mt-8 pt-6 border-t border-gray-700/50 flex justify-end">
        <button type="submit" className="inline-flex items-center justify-center rounded-md bg-cyan-500 px-6 py-3 text-sm font-semibold text-gray-900 shadow-sm hover:bg-cyan-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 transition-transform transform hover:scale-105">
          Generate Creative Pipeline
        </button>
      </div>
    </form>
  );
};
