
import React from 'react';
import type { PipelineOutput, Step } from '../types';
import { CodeBlock } from './CodeBlock';

interface StepDisplayProps {
  currentStep: Step;
  data: PipelineOutput;
  onReset: () => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-8">
    <h3 className="text-lg font-semibold text-cyan-300 border-b border-purple-500/20 pb-2 mb-4">{title}</h3>
    {children}
  </div>
);

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
    <div className={`bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 ${className}`}>
        {children}
    </div>
);

export const StepDisplay: React.FC<StepDisplayProps> = ({ currentStep, data, onReset }) => {
  const renderContent = () => {
    switch (currentStep) {
      case 'Concept':
        return (
          <Section title="Creative Concept">
            <Card>
              <p className="text-sm text-gray-400 mb-2">Style Signature</p>
              <p className="font-mono bg-gray-900/50 px-2 py-1 rounded-md inline-block text-cyan-300 mb-4">{data.creative_concept.style_signature}</p>
              <p className="text-sm text-gray-400 mb-2">Tagline</p>
              <h4 className="text-2xl font-bold text-white mb-4">"{data.creative_concept.tagline}"</h4>
              <p className="text-sm text-gray-400 mb-2">Concept</p>
              <p className="text-gray-300 whitespace-pre-wrap">{data.creative_concept.text}</p>
            </Card>
          </Section>
        );
      case 'Posters':
        return (
          <Section title="Poster Variations">
            <div className="grid md:grid-cols-3 gap-6">
              {data.posters.map((poster, i) => (
                <Card key={poster.id}>
                    <img src={`https://picsum.photos/seed/${poster.id}/500/700`} alt={`Poster ${i+1}`} className="w-full h-64 object-cover rounded-md mb-4"/>
                    <h4 className="font-semibold text-white mb-2">Poster {i + 1}</h4>
                    <CodeBlock language="text" code={poster.prompt} />
                </Card>
              ))}
            </div>
          </Section>
        );
      case 'Scenes':
        return (
          <Section title="Scene Breakdown">
             <div className="space-y-4">
              {data.scenes.map((scene) => (
                <Card key={scene.scene_id}>
                    <h4 className="font-semibold text-white">{scene.scene_id}: {scene.scene_title} ({scene.duration_seconds}s)</h4>
                    <p className="text-sm text-gray-400 mt-1">{scene.action}</p>
                    <details className="mt-2 text-xs">
                        <summary className="cursor-pointer text-cyan-400">View Details & Prompts</summary>
                        <div className="mt-2 space-y-2">
                           <CodeBlock language="json" code={JSON.stringify({ setting: scene.setting, camera: scene.camera_move, audio: scene.audio_cue }, null, 2)} />
                           <p className="text-gray-400 pt-2">Nano-Banana Prompt:</p>
                           <CodeBlock language="text" code={scene.nano_banana_prompt} />
                        </div>
                    </details>
                </Card>
              ))}
             </div>
          </Section>
        );
      case 'Animate':
        return (
          <Section title="Animation Plan & Veo-3 Payloads">
            <div className="space-y-4">
              {data.animate_requests.map((req) => (
                 <Card key={req.scene_id}>
                    <h4 className="font-semibold text-white">{req.scene_id}</h4>
                    <p className="text-sm text-gray-400 mt-1">Seed: {req.seed}</p>
                    <details className="mt-2 text-xs">
                        <summary className="cursor-pointer text-cyan-400">View Veo-3 JSON</summary>
                        <CodeBlock language="json" code={JSON.stringify(req.veo_json, null, 2)} />
                    </details>
                 </Card>
              ))}
            </div>
          </Section>
        );
      case 'Export':
        return (
          <Section title="Export Manifest">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                  <h4 className="font-semibold text-white mb-2">Subtitles & Voiceover</h4>
                  <Card className="mb-4">
                    <p className="text-sm text-gray-400 mb-2">TTS Script</p>
                    <CodeBlock language="text" code={data.subtitles.tts_script} />
                  </Card>
                  <h4 className="font-semibold text-white mb-2 mt-6">Thumbnails</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {data.thumbnails.map(thumb => (
                      <div key={thumb.id}>
                          <img src={`https://picsum.photos/seed/${thumb.id}/1280/720`} alt="thumbnail" className="w-full rounded" />
                      </div>
                    ))}
                  </div>
              </div>
              <div>
                  <h4 className="font-semibold text-white mb-2">Batch Manifest</h4>
                  <CodeBlock language="json" code={JSON.stringify(data.batch_manifest, null, 2)} />
              </div>
            </div>
          </Section>
        );
      default:
        return <div>Select a step</div>;
    }
  };

  return (
    <div className="p-6 sm:p-8 h-full flex flex-col">
       <div className="flex-grow overflow-y-auto pr-2">
         {renderContent()}
       </div>
       <div className="mt-8 pt-6 border-t border-gray-700/50 flex justify-end">
         <button onClick={onReset} className="inline-flex items-center justify-center rounded-md bg-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 transition-transform transform hover:scale-105">
           Start Over
         </button>
       </div>
    </div>
  );
};
