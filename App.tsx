
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { Stepper } from './components/Stepper';
import { StepUpload } from './components/StepUpload';
import { StepDisplay } from './components/StepDisplay';
import { Loader } from './components/Loader';
import { generateCreativePipeline } from './services/geminiService';
import type { PipelineInput, PipelineOutput, Step } from './types';
import { STEPS } from './constants';

const ApiKeySelection: React.FC<{ onSelect: () => void; error?: string | null }> = ({ onSelect, error }) => (
  <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col items-center justify-center text-center p-4">
    <div className="max-w-md w-full bg-gray-800 border border-purple-500/30 rounded-lg shadow-2xl p-8">
      <h1 className="text-2xl font-bold text-cyan-400 mb-4">API Key Required</h1>
      <p className="text-gray-400 mb-6">
        This application requires a VEO-enabled API key to generate video pipelines. Please select your API key to continue.
      </p>
      {error && <div className="bg-red-900/50 border border-red-500 text-red-300 p-3 rounded-md mb-4 text-sm">{error}</div>}
      <button
        onClick={onSelect}
        className="w-full inline-flex items-center justify-center rounded-md bg-cyan-500 px-6 py-3 text-sm font-semibold text-gray-900 shadow-sm hover:bg-cyan-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 transition-transform transform hover:scale-105"
      >
        Select API Key
      </button>
      <p className="text-xs text-gray-500 mt-4">
        For more details on billing, see the{' '}
        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-cyan-400">
          billing documentation
        </a>.
      </p>
    </div>
  </div>
);


const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>('Upload');
  const [pipelineInput, setPipelineInput] = useState<PipelineInput | null>(null);
  const [pipelineOutput, setPipelineOutput] = useState<PipelineOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isKeyReady, setIsKeyReady] = useState<boolean>(false);
  const [keyError, setKeyError] = useState<string | null>(null);


  useEffect(() => {
    const checkKey = async () => {
        // @ts-ignore
      if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
        setIsKeyReady(true);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    // @ts-ignore
    if(window.aistudio) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        setIsKeyReady(true);
        setKeyError(null);
    }
  };


  const handleGenerate = useCallback(async (input: PipelineInput) => {
    setIsLoading(true);
    setError(null);
    setKeyError(null);
    setPipelineOutput(null);
    setPipelineInput(input);
    
    try {
      setLoadingMessage('Warming up the creative engine...');
      const result = await generateCreativePipeline(input);
      setPipelineOutput(result);
      setLoadingMessage('Pipeline generated successfully!');
      setTimeout(() => {
        setCurrentStep('Concept');
        setIsLoading(false);
      }, 1000);
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      if (errorMessage.includes('Requested entity was not found')) {
        setKeyError('Your API key might be invalid or not configured for this project. Please select a valid VEO-enabled API key.');
        setIsKeyReady(false);
      } else {
        setError(`Failed to generate creative pipeline. ${errorMessage}`);
      }
      setIsLoading(false);
      setCurrentStep('Upload');
    }
  }, []);

  const handleReset = () => {
    setCurrentStep('Upload');
    setPipelineOutput(null);
    setPipelineInput(null);
    setError(null);
  };

  const currentStepIndex = STEPS.findIndex(s => s.id === currentStep);

  if (!isKeyReady) {
    return <ApiKeySelection onSelect={handleSelectKey} error={keyError} />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col">
      {isLoading && <Loader message={loadingMessage} />}
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col">
        <Stepper steps={STEPS} currentStepIndex={currentStepIndex} onStepClick={(stepId) => {
          if (pipelineOutput) setCurrentStep(stepId as Step);
        }} />

        <div className="bg-gray-800 border border-purple-500/30 rounded-lg shadow-2xl shadow-purple-900/20 mt-8 flex-grow flex flex-col">
          {currentStep === 'Upload' ? (
            <StepUpload onGenerate={handleGenerate} initialInput={pipelineInput} error={error} />
          ) : (
            pipelineOutput && <StepDisplay currentStep={currentStep} data={pipelineOutput} onReset={handleReset}/>
          )}
        </div>
      </main>
      <footer className="text-center py-4 text-xs text-gray-500">
        ProductDirector AI &copy; 2024. All rights reserved.
      </footer>
    </div>
  );
};

export default App;
